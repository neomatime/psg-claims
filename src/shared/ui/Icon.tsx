import type {ReactElement,SVGProps} from "react";

export type IconName="arrow-left"|"chat"|"check"|"chevron-right"|"close"|"document"|"info"|"minus"|"search"|"send"|"shield"|"star"|"warning";

const paths:Record<IconName,ReactElement>={
  "arrow-left":<><path d="m15 18-6-6 6-6"/><path d="M9 12h10"/></>,
  chat:<><path d="M5 5h14v10H9l-4 4z"/><path d="M9 9h6M9 12h4"/></>,
  check:<path d="m5 12 4 4L19 6"/>,
  "chevron-right":<path d="m9 18 6-6-6-6"/>,
  close:<path d="M6 6l12 12M18 6 6 18"/>,
  document:<><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h5M9 12h6M9 16h6"/></>,
  info:<><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/></>,
  minus:<path d="M6 12h12"/>,
  search:<><circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/></>,
  send:<path d="m3 11 18-8-8 18-2-8-8-2Zm8 2 5-5"/>,
  shield:<><path d="M12 3 5 6v5c0 4.6 2.9 8.1 7 10 4.1-1.9 7-5.4 7-10V6z"/><path d="m9 12 2 2 4-4"/></>,
  star:<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/>,
  warning:<><path d="M12 3 2.8 20h18.4z"/><path d="M12 9v5M12 17h.01"/></>,
};

export function Icon({name,title,className="",...props}:SVGProps<SVGSVGElement>&{name:IconName;title?:string}){
  return <svg className={`icon ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden={title?undefined:true} role={title?"img":undefined} {...props}>{title&&<title>{title}</title>}{paths[name]}</svg>;
}
