export const LAST_ROUTE_KEY='ovela.last-route.v1';
const primaryRoutes=new Set(['home','protect','grow','goals']);

export function persistentStorage(win=globalThis.window){
 let session=null,local=null;
 try{session=win?.sessionStorage||null;}catch{}
 try{local=win?.localStorage||null;}catch{}
 if(local){
  if(session&&session!==local){
   try{for(let i=0;i<session.length;i++){const key=session.key(i);if(key?.startsWith('ovela.')&&local.getItem(key)===null){const value=session.getItem(key);if(value!==null)local.setItem(key,value);}}}catch{}
  }
  return local;
 }
 return session;
}

export function restoredRoute(storage){
 try{const route=storage?.getItem(LAST_ROUTE_KEY);return primaryRoutes.has(route)?route:'home';}catch{return 'home';}
}

export function resolveEntryRoute(hash,completed,storage){
 const route=String(hash||'').replace(/^#\/?/,'');
 if(!route)return completed?restoredRoute(storage):null;
 if(completed&&route.startsWith('onboarding/'))return restoredRoute(storage);
 return route;
}

export function isSupportedRoute(route){
 const value=String(route||'').replace(/^#\/?/,'');
 return primaryRoutes.has(value)||value==='goals/new'||/^goals\/[a-zA-Z0-9_-]{1,80}$/.test(value)||/^goals\/edit\/[a-zA-Z0-9_-]{1,80}$/.test(value);
}

export function rememberRoute(storage,route){
 let base=String(route||'').replace(/^#\/?/,'');
 if(base.startsWith('protect/'))base='protect';
 if(base.startsWith('goals/'))base='goals';
 if(base.startsWith('assets/connect/'))base=base.slice('assets/connect/'.length).split('/')[0];
 if(!primaryRoutes.has(base))return false;
 try{storage?.setItem(LAST_ROUTE_KEY,base);return Boolean(storage);}catch{return false;}
}
