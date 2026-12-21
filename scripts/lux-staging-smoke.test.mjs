import assert from 'node:assert/strict';
import {test} from 'node:test';
import {validateStagingUri,checkSyntheticStorage} from './lux-staging-smoke.mjs';
const host='cluster0.example.mongodb.net';
const valid='mongodb+srv://fake:fake@'+host+'/lux_staging?retryWrites=true&w=majority&appName=Cluster0';
test('requires exact staging host, database, credentials and safe TLS options',()=>{
  assert.equal(validateStagingUri(valid,host),valid);
  for(const value of [valid.replace('lux_staging','production'),valid.replace(host,'prod.example.mongodb.net'),valid.replace('mongodb+srv','mongodb'),valid.replace('fake:fake@',''),valid+'&tls=false',valid+'&tlsAllowInvalidCertificates=true',valid+'&authSource=production',valid+'&w=1',valid.replace('/lux_staging','/')]){
    assert.throws(()=>validateStagingUri(value,host));
  }
  assert.throws(()=>validateStagingUri(valid,''));
});
function fakeClient(failRead=false){
  const persisted=new Map(), pending=new Map();
  const calls=[];
  const session={active:false,startTransaction(){this.active=true;},inTransaction(){return this.active;},async abortTransaction(){pending.clear();this.active=false;},async endSession(){}};
  const coll={async insertOne(doc,opts){(opts?.session?pending:persisted).set(doc._id,doc);calls.push(['insert',doc]);},async findOne(q,opts){if(failRead)return null;return (opts?.session?pending:persisted).get(q._id)??null;},async deleteOne(query){calls.push(['delete',query]);const doc=persisted.get(query._id);if(doc?.kind!==query.kind)return {deletedCount:0};persisted.delete(query._id);return {deletedCount:1};}};
  return {persisted,pending,calls,client:{db(name){assert.equal(name,'lux_staging');return {collection(name){assert.equal(name,'__lux_staging_smoke');return coll;}}},startSession(){return session;}}};
}
test('writes only synthetic data, rolls transaction back and cleans only its own record',async()=>{
  const fake=fakeClient();fake.persisted.set('unrelated',{kind:'existing'});
  await checkSyntheticStorage(fake.client);
  assert.equal(fake.pending.size,0);
  assert.deepEqual([...fake.persisted.keys()],['unrelated']);
  const query=fake.calls.filter(c=>c[0]==='delete')[0][1];
  assert.equal(query._id,fake.calls[0][1]._id);
  assert.equal(query.kind,'synthetic-staging-check');
});
test('failed read still cleans the unique synthetic test record',async()=>{
  const fake=fakeClient(true);await assert.rejects(checkSyntheticStorage(fake.client));
  assert.equal(fake.persisted.size,0);
});