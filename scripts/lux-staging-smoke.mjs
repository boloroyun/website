// One-time isolated MongoDB connectivity test. No business records or email.
import {randomUUID} from 'node:crypto';
import {pathToFileURL} from 'node:url';

const dbName='lux_staging';
const collectionName='__lux_staging_smoke';
const allowedOptions=new Set(['retryWrites','w','appName','authSource','tls','ssl']);
export function validateStagingUri(uri,expectedHost){
  if(typeof uri!=='string'||!uri.trim()||typeof expectedHost!=='string'||!expectedHost.trim())throw new Error('Missing staging secret or verified staging host');
  let url;
  try{url=new URL(uri);}catch{throw new Error('Invalid staging URI');}
  if(url.protocol!=='mongodb+srv:'||url.hostname!==expectedHost.trim().toLowerCase()||!url.hostname.endsWith('.mongodb.net')||url.port||url.pathname!=='/'+dbName||!url.username||!url.password||url.hash)throw new Error('URI must target the verified Atlas host and exact lux_staging database');
  for(const [key,value] of url.searchParams){
    if(!allowedOptions.has(key))throw new Error('Unexpected connection option');
    if((key==='tls'||key==='ssl')&&value!=='true')throw new Error('TLS cannot be disabled');
    if(key==='authSource'&&value!=='admin')throw new Error('Unexpected authentication database');
  }
  for(const key of allowedOptions)if(url.searchParams.getAll(key).length>1)throw new Error('Duplicate connection option');
  return uri;
}

const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function connectAfterAllowlisting(MongoClient,uri){
  const until=Date.now()+8*60*1000;
  while(Date.now()<until){
    // Bound this one-off connection probe so the owner can add the temporary IP
    // from the previous step without waiting on each inaccessible connection.
    const client=new MongoClient(uri,{serverSelectionTimeoutMS:5000});
    try{
      await client.connect();
      await client.db(dbName).command({ping:1});
      console.log('PASS: authenticated staging connection');
      return client;
    }catch(error){
      await client.close().catch(()=>{});
      if(error?.code===18||error?.code===13)throw new Error('Staging authentication or authorization failed');
      console.log('Waiting for staging IP access (or reachable Atlas DNS/network).');
      await delay(12000);
    }
  }
  throw new Error('Staging connection not established before time limit');
}

export async function checkSyntheticStorage(client){
  const collection=client.db(dbName).collection(collectionName);
  const id='lux-smoke-'+randomUUID(), txId='lux-tx-'+randomUUID();
  let inserted=false;
  try{
    await collection.insertOne({_id:id,kind:'synthetic-staging-check'});
    inserted=true;
    const item=await collection.findOne({_id:id});
    if(item?.kind!=='synthetic-staging-check')throw new Error('Synthetic read verification failed');
    console.log('PASS: synthetic write and read');
    const session=client.startSession();
    try{
      session.startTransaction();
      await collection.insertOne({_id:txId,kind:'synthetic-transaction-check'},{session});
      const txItem=await collection.findOne({_id:txId},{session});
      if(txItem?.kind!=='synthetic-transaction-check')throw new Error('Synthetic transaction read failed');
      await session.abortTransaction();
    }finally{
      if(session.inTransaction())await session.abortTransaction().catch(()=>{});
      await session.endSession();
    }
    if(await collection.findOne({_id:txId}))throw new Error('Synthetic transaction rollback verification failed');
    console.log('PASS: staging transaction rollback');
  }finally{
    if(inserted){
      const result=await collection.deleteOne({_id:id,kind:'synthetic-staging-check'});
      if(result.deletedCount!==1)throw new Error('Synthetic cleanup not verified');
      console.log('PASS: removed only the synthetic record created by this run');
    }
  }
}

async function main(){
  let client;
  try{
    const uri=validateStagingUri(process.env.LUX_STAGING_MONGO_URI,process.env.LUX_STAGING_EXPECTED_HOST);
    const {MongoClient}=await import('mongodb');
    client=await connectAfterAllowlisting(MongoClient,uri);
    await checkSyntheticStorage(client);
    console.log('PASS: Lux Staging MongoDB smoke test. No production data or email used.');
  }catch(error){
    // Do not print arbitrary driver errors, stack traces, hostnames or secrets.
    const safe=new Set(['Missing staging secret or verified staging host','Invalid staging URI','URI must target the verified Atlas host and exact lux_staging database','Unexpected connection option','TLS cannot be disabled','Unexpected authentication database','Duplicate connection option','Staging authentication or authorization failed','Staging connection not established before time limit','Synthetic read verification failed','Synthetic transaction read failed','Synthetic transaction rollback verification failed','Synthetic cleanup not verified']);
    console.error('FAIL: '+(safe.has(error?.message)?error.message:'Staging smoke test operation failed; inspect permissions, Atlas network availability and transaction support.'));
    process.exitCode=1;
  }finally{
    if(client)await client.close().catch(()=>{process.exitCode=1;console.error('FAIL: staging connection close failed');});
  }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
