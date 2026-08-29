export type {IncidentTimePrecision} from "../../../../entities/claim/incident-location.types";

const pad=(value:number)=>String(value).padStart(2,"0");

export function toDateOnly(value:Date){return `${value.getFullYear()}-${pad(value.getMonth()+1)}-${pad(value.getDate())}`}

export function parseDateOnly(value:string){
  const match=/^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if(!match)return null;
  const year=Number(match[1]);const month=Number(match[2]);const day=Number(match[3]);
  const date=new Date(year,month-1,day);
  return date.getFullYear()===year&&date.getMonth()===month-1&&date.getDate()===day?date:null;
}

export function formatDateOnly(value:string,locale="en-ZA"){
  const date=parseDateOnly(value);
  return date?new Intl.DateTimeFormat(locale,{day:"numeric",month:"long",year:"numeric"}).format(date):"";
}

export function todayDateOnly(now=new Date()){return toDateOnly(now)}

export function yesterdayDateOnly(now=new Date()){const value=new Date(now.getFullYear(),now.getMonth(),now.getDate()-1);return toDateOnly(value)}

export function isAllowedIncidentDate(value:string,{now=new Date(),minimumDate}:{now?:Date;minimumDate?:string}={}){
  if(!parseDateOnly(value))return false;
  if(value>todayDateOnly(now))return false;
  return !minimumDate||value>=minimumDate;
}

export function isFutureIncidentTime(time:string,date:string,now=new Date()){
  if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||date!==todayDateOnly(now))return false;
  const [hours,minutes]=time.split(":").map(Number);
  return hours*60+minutes>now.getHours()*60+now.getMinutes();
}

export function nearestFiveMinuteTime(now=new Date()){
  const minutes=Math.floor(now.getMinutes()/5)*5;
  return `${pad(now.getHours())}:${pad(minutes)}`;
}

export function monthGrid(month:Date){
  const first=new Date(month.getFullYear(),month.getMonth(),1);
  const offset=(first.getDay()+6)%7;
  const start=new Date(month.getFullYear(),month.getMonth(),1-offset);
  return Array.from({length:42},(_,index)=>new Date(start.getFullYear(),start.getMonth(),start.getDate()+index));
}
