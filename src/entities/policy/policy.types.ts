import type {PolicyDocument} from "../prototype";
export type Policy = {id:string;number:string;description:string;clientId:string;insuredItem:string;status:"active";premium:string;cover:string;excess:string;documents:PolicyDocument[]};
