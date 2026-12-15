import { getWallets } from './vendor/wallet-standard-app.js';
export const supportedWallets=[
 {id:'phantom',name:'Phantom',install:'https://phantom.com/download',browse:'https://phantom.com/ul/browse/'},
 {id:'solflare',name:'Solflare',install:'https://www.solflare.com/download/',browse:'https://solflare.com/ul/v1/browse/'},
 {id:'backpack',name:'Backpack',install:'https://backpack.app/download',browse:'https://backpack.app/ul/v1/browse/'}
];
const solanaAccount=accounts=>accounts?.find(a=>a.chains?.includes('solana:mainnet'))?.address;
export function providerFor(id){
 const name=supportedWallets.find(w=>w.id===id)?.name;
 const w=getWallets().get().find(w=>(w.name===name||w.name===name+' Wallet')&&w.chains?.includes('solana:mainnet')&&typeof w.features?.['standard:connect']?.connect==='function');
 if(w)return {
  async connect(){const result=await w.features['standard:connect'].connect();return solanaAccount(result.accounts);},
  currentAddress:()=>solanaAccount(w.accounts),
  subscribe(fn){return w.features['standard:events']?.on('change',changes=>{if('accounts' in changes)fn(solanaAccount(changes.accounts));})||(()=>{});}
 };
 const host=globalThis.window;
 const p=id==='phantom'?host?.phantom?.solana:id==='solflare'?host?.solflare:host?.backpack?.solana||host?.backpack;
 const marker=id==='phantom'?'isPhantom':id==='solflare'?'isSolflare':'isBackpack';
 if(p?.[marker]&&typeof p.connect==='function')return {
  async connect(){const result=await p.connect();return result?.publicKey?.toString()||p.publicKey?.toString();},
  currentAddress:()=>p.isConnected===false?undefined:p.publicKey?.toString(),
  subscribe(fn){const change=key=>fn(key?.toString()),disconnect=()=>fn(undefined);p.on?.('accountChanged',change);p.on?.('disconnect',disconnect);return ()=>{p.removeListener?.('accountChanged',change);p.removeListener?.('disconnect',disconnect);};}
 };
 return null;
}
export function observeWallets(callback){const r=getWallets();const off=[r.on('register',callback),r.on('unregister',callback)];return ()=>off.forEach(f=>f());}
export function mobileBrowseLink(id,href){
 const wallet=supportedWallets.find(w=>w.id===id);if(!wallet)return null;
 const u=new URL(href);if(u.protocol!=='https:'||u.hostname==='localhost'||u.hostname.endsWith('.localhost')||u.hostname==='[::1]'||/^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(u.hostname))return null;
 u.search='';if(!/^#assets\/connect\/(home|protect(?:\/(?:usd-coin|tether|dai|paypal-usd|usds))?)$/.test(u.hash))u.hash='onboarding/connect';
 return wallet.browse+encodeURIComponent(u.href)+'?ref='+encodeURIComponent(u.origin);
}
export function connectionFailure(error){
 if(error?.code===4001||/reject|denied|cancelled|canceled/i.test(error?.message||''))return {state:'rejected',message:'Connection declined. Your wallet is unchanged. Choose a wallet to try again.'};
 if(error?.code==='TIMEOUT')return {state:'failed',message:'Wallet approval timed out. Close any pending wallet prompt, then try again.'};
 return {state:'failed',message:'Couldn’t connect to your wallet. Unlock it and try again.'};
}
