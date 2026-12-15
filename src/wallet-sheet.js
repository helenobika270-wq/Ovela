import { supportedWallets,mobileBrowseLink } from './wallet-providers.js';
import { escapeHTML as e } from './model.js';
import { icon } from './components.js';
export function openUnavailableWallet(id,{chooseAnother,trigger}){
 const wallet=supportedWallets.find(w=>w.id===id);if(!wallet)return ()=>{};
 const mobile=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const browse=mobileBrowseLink(id,location.href);const open=mobile&&browse;
 const dialog=document.createElement('dialog');dialog.className='dialog wallet-sheet';dialog.setAttribute('aria-labelledby','wallet-sheet-title');dialog.setAttribute('aria-describedby','wallet-sheet-copy');
 dialog.innerHTML=`<button class="sheet-close icon-button" aria-label="Close wallet options">${icon('close')}</button><img class="wallet-sheet-logo" src="/public/assets/wallets/${id}.svg" alt="${wallet.name}" width="56" height="56"><h2 id="wallet-sheet-title">${open?'Open':'Get'} ${wallet.name}</h2><p id="wallet-sheet-copy">${open?`Open Ovela in ${wallet.name} to connect your wallet. You’ll approve access to your public address there.`:`${wallet.name} isn’t available in this browser. ${mobile?'Install the wallet app to continue.':'Install or enable its extension, then return to Ovela.'}`}</p>${mobile&&!browse?'<p class="wallet-local-note">This local preview needs a public HTTPS link before it can open on your phone.</p>':''}<a class="button primary" href="${e(open?browse:wallet.install)}" ${open?'':'target="_blank" rel="noopener noreferrer"'}>${open?'Open':'Get'} ${wallet.name}</a><button class="button text" data-wallet-other>Choose another method</button>`;
 document.body.append(dialog);document.documentElement.classList.add('sheet-open');dialog.showModal();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,keyboard=document.documentElement.dataset.input==='keyboard';
 const transform=getComputedStyle(dialog).transform==='none'?'':getComputedStyle(dialog).transform;
 let closing=false;
 async function close(after){if(closing)return;closing=true;if(!keyboard){await dialog.animate(reduced?[{opacity:1},{opacity:0}]:[{opacity:1,transform:transform+' translateY(0)'},{opacity:0,transform:transform+' translateY(16px)'}],{duration:200,easing:'cubic-bezier(.32,.72,0,1)'}).finished.catch(()=>{});}dialog.close();cleanup();after?.();}
 function cleanup(){dialog.remove();document.documentElement.classList.toggle('sheet-open',Boolean(document.querySelector('dialog[open]')));if(trigger?.isConnected)trigger.focus({preventScroll:true});}
 if(!keyboard)dialog.animate(reduced?[{opacity:0},{opacity:1}]:[{opacity:0,transform:transform+' translateY(16px)'},{opacity:1,transform:transform+' translateY(0)'}],{duration:220,easing:'cubic-bezier(.32,.72,0,1)'});
 dialog.querySelector('.sheet-close').onclick=()=>close();dialog.querySelector('[data-wallet-other]').onclick=()=>close(chooseAnother);
 dialog.addEventListener('cancel',ev=>{ev.preventDefault();close();});dialog.addEventListener('click',ev=>{if(ev.target===dialog){const r=dialog.getBoundingClientRect();if(ev.clientY<r.top||ev.clientX<r.left||ev.clientX>r.right||ev.clientY>r.bottom)close();}});
 return cleanup;
}

export function openWalletState(id,{phase,address='',message='',cancel,retry,chooseAnother,continueFlow,trigger}){
 const wallet=supportedWallets.find(w=>w.id===id);
 const pending=phase==='connecting',connected=phase==='connected';
 const title=pending?`Connect to ${wallet.name}`:connected?'Wallet connected':phase==='rejected'?'Connection declined':'Couldn’t connect';
 const copy=pending?'Approve the connection request in your wallet to continue':connected?wallet.name:message;
 const dialog=document.createElement('dialog');dialog.className='dialog wallet-sheet';dialog.dataset.phase=phase;dialog.setAttribute('aria-labelledby','wallet-state-title');dialog.setAttribute('aria-describedby','wallet-state-copy');
 dialog.innerHTML=`<img class="wallet-sheet-logo" src="/public/assets/wallets/${id}.svg" alt="${wallet.name}" width="56" height="56"><h2 id="wallet-state-title">${title}</h2><p id="wallet-state-copy" ${connected?'':'role="'+(pending?'status':'alert')+'"'}>${e(copy)}</p>${connected?`<p class="wallet-connected-address" title="${e(address)}" aria-label="Wallet address ${e(address)}">${e(address.slice(0,6))}…${e(address.slice(-4))}</p>`:''}${pending?'<div class="wallet-approval-loading" role="status"><span class="wallet-spinner" aria-hidden="true"></span><span>Waiting for approval</span></div><button class="button secondary" data-wallet-cancel>Cancel connection</button>':`<button class="button primary" data-wallet-primary>${connected?'Continue':'Try again'}</button>${connected?'':'<button class="button text" data-wallet-another>Choose another wallet</button>'}`}`;
 document.body.append(dialog);document.documentElement.classList.add('sheet-open');dialog.showModal();
 let removed=false;
 const cleanup=()=>{if(removed)return;removed=true;dialog.close();dialog.remove();document.documentElement.classList.toggle('sheet-open',Boolean(document.querySelector('dialog[open]')));if(trigger?.isConnected)trigger.focus({preventScroll:true});};
 const dismiss=()=>{cleanup();if(pending)cancel();else if(!connected)chooseAnother();else continueFlow();};
 dialog.addEventListener('cancel',event=>{event.preventDefault();if(!connected)dismiss();});
 dialog.querySelector('[data-wallet-cancel]')?.addEventListener('click',dismiss);
 dialog.querySelector('[data-wallet-primary]')?.addEventListener('click',()=>{cleanup();connected?continueFlow():retry();});
 dialog.querySelector('[data-wallet-another]')?.addEventListener('click',()=>{cleanup();chooseAnother();});
 return cleanup;
}
