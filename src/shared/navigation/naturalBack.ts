type Role="client"|"advisor";

export function resolveNaturalBackPath(pathname:string,role?:Role){
  if(pathname.startsWith("/client/"))return resolveClientBackPath(pathname);
  if(pathname.startsWith("/advisor/"))return resolveAdvisorBackPath(pathname);
  return role==="advisor"?"/advisor/home":"/client/home";
}

function resolveClientBackPath(pathname:string){
  if(["/client/profile","/client/details","/client/policies","/client/claims","/client/messages","/client/help"].includes(pathname))return "/client/home";
  if(pathname==="/client/privacy"||pathname==="/client/terms")return "/client/profile";
  if(pathname==="/client/claims/drafts")return "/client/home";
  if(/^\/client\/policies\/[^/]+$/.test(pathname))return "/client/policies";
  if(/^\/client\/messages\/[^/]+$/.test(pathname))return "/client/messages";
  const claim=pathname.match(/^\/client\/claims\/([^/]+)(?:\/(.*))?$/);
  if(claim){
    const base=`/client/claims/${claim[1]}`;
    const child=claim[2];
    if(!child)return "/client/claims";
    if(child==="documents/uploaded"||child==="documents/upload")return `${base}/documents`;
    if(child==="review/outcome"||child==="review/submitted")return `${base}/review`;
    if(child==="review/new"||child==="review"||child==="external-complaints")return `${base}/dispute`;
    return base;
  }
  return "/client/home";
}

function resolveAdvisorBackPath(pathname:string){
  if(["/advisor/profile","/advisor/clients","/advisor/claims","/advisor/messages","/advisor/help"].includes(pathname))return "/advisor/home";
  if(pathname==="/advisor/privacy"||pathname==="/advisor/terms")return "/advisor/profile";
  if(/^\/advisor\/messages\/[^/]+$/.test(pathname))return "/advisor/messages";
  if(/^\/advisor\/clients\/[^/]+$/.test(pathname))return "/advisor/clients";
  const claim=pathname.match(/^\/advisor\/claims\/([^/]+)(?:\/(.*))?$/);
  if(claim){
    const base=`/advisor/claims/${claim[1]}`;
    return claim[2]?base:"/advisor/claims";
  }
  return "/advisor/home";
}
