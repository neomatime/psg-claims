export type CurrentCoordinates={latitude:number;longitude:number;accuracy:number};

export class DeviceLocationError extends Error{
  constructor(public code:"unsupported"|"denied"|"unavailable"|"timeout",message:string){super(message);this.name="DeviceLocationError"}
}

export function requestCurrentCoordinates(timeout=10000){
  return new Promise<CurrentCoordinates>((resolve,reject)=>{
    if(!navigator.geolocation){reject(new DeviceLocationError("unsupported","Location access is not supported on this device."));return}
    navigator.geolocation.getCurrentPosition(position=>resolve({latitude:position.coords.latitude,longitude:position.coords.longitude,accuracy:position.coords.accuracy}),error=>{
      if(error.code===error.PERMISSION_DENIED)reject(new DeviceLocationError("denied","Location access is unavailable. Search for the incident location instead."));
      else if(error.code===error.TIMEOUT)reject(new DeviceLocationError("timeout","We couldn’t get your location in time. Try again or search instead."));
      else reject(new DeviceLocationError("unavailable","Your current location is unavailable. Search for the incident location instead."));
    },{enableHighAccuracy:false,timeout,maximumAge:60000});
  });
}
