export const MAX_CABINET_PHOTOS=4;
export const MAX_CABINET_PHOTO_BYTES=400*1024;
export const MAX_CABINET_PHOTO_SIDE=1600;
export const MAX_CABINET_REQUEST_BYTES=2_350_000;
export type CabinetPhotoInput={jpegBase64:string};
export type PrivateCabinetPhoto=CabinetPhotoInput&{width:number;height:number;bytes:number};
