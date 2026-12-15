import {validHolding} from './asset-records.js';
import { openUnavailableWallet, openWalletState } from './wallet-sheet.js';
import { prepareWalletHoldings, clearWalletHoldings } from './wallet-holdings.js';
import { supportedWallets, providerFor, observeWallets, connectionFailure } from './wallet-providers.js';
import { escapeHTML as e } from './model.js';
import { icon } from './components.js';
export const SETUP_KEY='ovela.asset-setup.v1';
let transientSetup;
export function writeSetup(setup,storage){transientSetup=setup;try{storage?.setItem(SETUP_KEY,JSON.stringify(setup));return Boolean(storage);}catch{return false;}}
export const currencyOptions=[['USD','$','US Dollar'],['EUR','€','Euro'],['GBP','£','British Pound'],['NGN','₦','Nigerian Naira'],['ZAR','R','South African Rand'],['CAD','C$','Canadian Dollar'],['AUD','A$','Australian Dollar'],['JPY','¥','Japanese Yen'],['CHF','Fr','Swiss Franc'],['INR','₹','Indian Rupee']];
export const assets=[['SOL','Solana'],['USDC','USD Coin'],['USDT','Tether'],['BTC','Bitcoin'],['ETH','Ethereum']];
export function validAddress(address){
 if(!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address))return false;
 const alphabet='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';let n=0n;
 for(const c of address)n=n*58n+BigInt(alphabet.indexOf(c));
 let bytes=0;while(n>0n){bytes++;n>>=8n;}return bytes+(address.match(/^1*/)[0].length)===32;
}
export function validAmount(value){return /^(?:0|[1-9]\d{0,14})(?:\.\d{1,9})?$/.test(value)&&Number(value)>0;}
export function readSetup(storage){try{const s=JSON.parse(storage.getItem(SETUP_KEY));return {journey:['connect','address','manual','new'].includes(s?.journey)?s.journey:null,onboardingComplete:s?.onboardingComplete===true,screen:['assets','connect','address','manual','currency'].includes(s?.screen)?s.screen:'assets',address:typeof s?.address==='string'?s.address:'',holdings:Array.isArray(s?.holdings)?s.holdings.filter(validHolding).slice(0,100):[],wallet:typeof s?.wallet==='string'?s.wallet:'',currency:currencyOptions.some(c=>c[0]===s?.currency)?s.currency:'USD'};}catch{return transientSetup || {screen:'assets',address:'',holdings:[],wallet:'',currency:'USD'};}}
export function mountOnboarding(root,{state,storage,finish,navigate}){
 let setup=readSetup(storage),disposed=false,busy=false,request,connectingWallet='';
 let connectionState='idle',attempt=0,approvalTimer,unsubscribeAccount=()=>{},closeWalletSheet=()=>{};
 let screen=location.hash.split('/')[1]||setup.screen;
 if(!['assets','connect'].includes(screen))screen='assets';
 setup.screen=screen;let error='',notice='',addressDraft=setup.address,amountDraft='',assetDraft='SOL',storageFailed=false;
 try{storage.getItem(SETUP_KEY);}catch{storageFailed=true;}
 const persist=()=>{transientSetup=setup;try{storage.setItem(SETUP_KEY,JSON.stringify(setup));return true;}catch{storageFailed=true;return false;}};
 const go=s=>{if(['connect','address','manual','new'].includes(s)){setup.journey=s;setup.onboardingComplete=false;}const route={assets:'assets',connect:'connect',address:'track-address',manual:'manual-assets',currency:'display-currency',new:'display-currency'}[s];if(!route)return;setup.screen=s;persist();navigate('onboarding/'+route);};
 const action=(text,id,kind='primary')=>`<button type="button" class="button ${kind}" data-on="${id}">${text}${kind==='primary'?icon('arrow'):''}</button>`;
 const status=()=>`<p class="ob-error" id="setup-error" role="alert">${e(error)}</p>${notice?`<p class="ob-notice" role="status">${e(notice)}</p>`:''}`;
 const options=[['connect','wallet','Connect wallet','Connect your existing crypto wallet.'],['address','globe','Track wallet address','Monitor a public wallet address.'],['manual','plus','Add manually','Track assets held on other platforms.'],['new','grow','I’m new to crypto','Explore investment opportunities without a wallet.']];
 const chevron='<svg class="icon ob-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';
 const hero=`<div class="ob-asset-hero" role="img" aria-label="Illustrative portfolio balance of 24,680 dollars, Phantom and Solflare wallets, and USD, EUR, GBP and ZAR currencies"><div class="ob-hero-circles" aria-hidden="true"><i></i><i></i><i></i></div><div class="ob-hero-portfolio"><span>Total portfolio value</span><strong>$24,680<span>.00</span></strong></div><div class="ob-hero-wallet"><span>Your wallets</span><div><img src="/public/assets/wallets/phantom.svg" alt="" width="30" height="30"><img src="/public/assets/wallets/solflare.svg" alt="" width="30" height="30"></div></div><div class="ob-hero-currency"><span>View in your currency</span><div><b title="USD">$</b><b title="EUR">€</b><b title="GBP">£</b><b title="ZAR">R</b></div></div><img class="ob-hero-star" src="/public/prototypes/welcome/assets/star.png" alt="" width="1024" height="1024"></div>`;
 function draw(focus=true){
 const headings={assets:['Bring your wealth together.','Choose how you’d like to track your assets.'],connect:['Connect your wallet.','Choose your wallet to start tracking your assets.'],address:['Track a wallet.','Add a public Solana address to your watchlist.'],manual:['Add your holdings.','Track assets you hold on other platforms.'],currency:['Make it familiar.','Choose the currency you’d like to view your wealth in.']};
 let content='',footer='';
 if(screen==='assets'){
 content=`<div class="ob-options">${options.map(([id,i,title,copy])=>`<button class="ob-option" data-on="${id}"><span class="ob-option-icon">${icon(i)}</span><span><strong>${title}</strong><small>${copy}</small></span>${chevron}</button>`).join('')}</div>${setup.holdings.length||setup.address||setup.wallet?`<p class="ob-saved">${icon('check')} Your asset setup is saved in this tab.</p>`:''}`;
 footer='';
 }else if(screen==='connect'){
 content=`<h2 class="ob-wallet-label">Supported wallets</h2><div class="ob-wallet-list">${supportedWallets.map(w=>`<button class="ob-option ob-wallet" data-on="wallet-${w.id}" ${busy?'disabled':''}><img class="ob-wallet-logo" src="/public/assets/wallets/${w.id}.svg" alt="" width="44" height="44"><span><strong>${w.name}</strong><small>${busy&&connectingWallet===w.name?'Connecting…':'Solana wallet'}</small></span>${chevron}</button>`).join('')}</div><div class="ob-wallet-assurance">${icon('shield')}<p>Your money stays in your wallet. Ovela only tracks your holdings.</p></div>${status()}`;
 footer=action('Choose another method','assets','text');
 }else if(screen==='address'){
 content=`<form id="address-form" novalidate><div class="field"><label for="wallet-address">Public wallet address</label><input id="wallet-address" name="address" value="${e(addressDraft)}" placeholder="Enter a Solana address" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="44" aria-describedby="address-hint setup-error" ${error&&!validAddress(addressDraft.trim())?'aria-invalid="true"':''}><p id="address-hint" class="ob-helper">Read-only tracking. Never enter a recovery phrase or private key.</p></div>${status()}<button class="button primary" type="submit" ${busy?'disabled':''}>${busy?'Checking address…':'Track address'}${busy?'':icon('arrow')}</button></form>${error&&validAddress(addressDraft.trim())?action('Save address for later','save-address','secondary'):''}`;
 footer=action('Choose another method','assets','text');
 }else if(screen==='manual'){
 content=`<form id="manual-form" novalidate><div class="field"><label for="asset">Asset</label><select id="asset" name="asset">${assets.map(([code,name])=>`<option value="${code}" ${assetDraft===code?'selected':''}>${code} — ${name}</option>`).join('')}</select></div><div class="field ob-amount"><label for="amount">Amount you hold</label><div class="ob-amount-input"><input id="amount" name="amount" value="${e(amountDraft)}" inputmode="decimal" placeholder="0.00" autocomplete="off" aria-describedby="amount-hint setup-error" ${error?'aria-invalid="true"':''}><span id="amount-symbol">${assetDraft}</span></div><p id="amount-hint" class="ob-helper">Enter the asset quantity, not its cash value.</p></div>${status()}<button class="button primary" type="submit">Save holding ${icon('plus')}</button></form>${setup.holdings.length?`<ul class="ob-holdings">${setup.holdings.map((h,i)=>`<li><span><strong>${e(h.asset)}</strong><small>${e(h.amount)}</small></span><button class="icon-button" data-on="remove" data-index="${i}" aria-label="Remove ${e(h.asset)} holding">${icon('close')}</button></li>`).join('')}</ul><p class="ob-helper">Saved in this tab. Available prices appear on Home.</p>`:''}`;
 footer=action(setup.holdings.length?'Continue':'Choose another method',setup.holdings.length?'currency':'assets',setup.holdings.length?'primary':'text');
 }else{
 content=`<label class="ob-search">${icon('globe')}<span class="sr-only">Search currencies</span><input id="currency-search" type="search" placeholder="Search currencies" autocomplete="off"></label><fieldset class="ob-currencies"><legend class="sr-only">Display currency</legend>${currencyOptions.map(([code,symbol,name])=>`<label class="ob-currency" data-search="${e(`${code} ${name} ${symbol}`.toLowerCase())}"><span class="ob-currency-symbol">${symbol}</span><span><strong>${name}</strong><small>${code}</small></span><input type="radio" name="display-currency" value="${code}" ${setup.currency===code?'checked':''}><span class="ob-radio" aria-hidden="true">${icon('check')}</span></label>`).join('')}</fieldset><p class="ob-no-results" hidden>No currencies found. Try a name or currency code.</p><p class="ob-helper">This changes your display preference. It doesn’t convert or move money.</p>`;
 footer=action('Continue','finish');
 }
 const refined=screen==='assets'||screen==='connect';
 root.innerHTML=`<div data-wallet-state="${screen==='connect'?connectionState:''}" class="ob-page ${refined?'ob-'+screen:''}">${refined?`<header class="ob-refined-header"><button class="icon-button" data-on="back" aria-label="Go back">${icon('back')}</button>${screen==='assets'?'<button class="text-link" data-on="currency">Skip</button>':''}</header>`:`<header class="ob-header"><a class="brand" href="/public/prototypes/welcome/direction-b.html" aria-label="Ovela welcome">ovela</a><button class="icon-button" data-on="exit" aria-label="Save and exit">${icon('close')}</button></header>`}<main id="main" class="ob-main" tabindex="-1">${refined?'':`<div class="ob-step"><button class="icon-button" data-on="back" aria-label="Go back">${icon('back')}</button><span>${screen==='currency'?'2':'1'} of 2</span></div>`}<div class="ob-progress" aria-hidden="true"><span></span><span class="${screen==='currency'?'active':''}"></span></div><div class="ob-content">${screen==='assets'?hero:''}<h1>${headings[screen][0]}</h1><p class="ob-description">${headings[screen][1]}</p>${content}</div><div class="ob-footer">${footer}${storageFailed?'<p role="status" class="ob-helper">Browser storage is unavailable. Keep this page open; changes may not persist.</p>':''}</div></main></div>`;
 if(focus){root.querySelector(error?'[aria-invalid="true"]':'#main')?.focus({preventScroll:true});}
 }
 async function connect(id){
 const name=supportedWallets.find(w=>w.id===id)?.name;
 const trigger=root.querySelector('[data-on="wallet-'+id+'"]');
 closeWalletSheet();unsubscribeAccount();clearTimeout(approvalTimer);const current=++attempt;
 error='';notice='';setup.wallet='';clearWalletHoldings(storage);persist();
 const provider=providerFor(id);
 if(!provider){connectionState='unavailable';draw(false);closeWalletSheet=openUnavailableWallet(id,{trigger:root.querySelector('[data-on="wallet-'+id+'"]'),chooseAnother:()=>go('assets')});return;}
 connectingWallet=name;connectionState='connecting';busy=true;draw(false);
 const cancel=()=>{attempt++;clearTimeout(approvalTimer);busy=false;connectionState='idle';error='';notice='';draw(false);};
 const showState=(phase,message='')=>{closeWalletSheet();closeWalletSheet=openWalletState(id,{phase,address:setup.wallet,message,cancel,retry:()=>connect(id),chooseAnother:()=>{error='';draw(false);},continueFlow:()=>go('currency'),trigger:root.querySelector('[data-on="wallet-'+id+'"]')});};
 showState('connecting');
 const saveConnected=address=>{setup.wallet=address;persist();const record=prepareWalletHoldings({address,walletId:id},storage);window.dispatchEvent(new CustomEvent('ovela:wallet-connected',{detail:record}));connectionState='connected';notice='';error='';};
 try{
 const timeout=new Promise((_,reject)=>{approvalTimer=setTimeout(()=>reject(Object.assign(Error('Timed out'),{code:'TIMEOUT'})),120000);});
 const address=await Promise.race([provider.connect(),timeout]);
 if(disposed||current!==attempt)return;
 if(!validAddress(address||''))throw Error('Invalid Solana account');
 saveConnected(address);showState('connected');
 unsubscribeAccount=provider.subscribe?.(address=>{if(disposed||current!==attempt)return;if(validAddress(address||'')){saveConnected(address);showState('connected');}else{setup.wallet='';persist();clearWalletHoldings(storage);connectionState='idle';notice='';error='';showState('failed','Wallet disconnected. Reconnect to continue.');}draw(false);})||(()=>{});
 }catch(err){if(disposed||current!==attempt)return;const failure=connectionFailure(err);connectionState=failure.state;error='';showState(failure.state,failure.message);}
 finally{if(current===attempt){clearTimeout(approvalTimer);if(!disposed){busy=false;draw(false);}}}
 }
 const click=event=>{const el=event.target.closest('[data-on]');if(!el)return;const id=el.dataset.on;
 if(el.getAttribute('aria-disabled')==='true')return;
 if(['assets','connect','address','manual','currency','new'].includes(id))go(id);
 if(id==='exit'||(id==='back'&&screen==='assets')){location.href=readSetup(storage).onboardingComplete?'/#home':'/welcome.html';return;}
 else if(id==='back')go('assets');
 if(id==='cancel-wallet'){attempt++;clearTimeout(approvalTimer);busy=false;connectionState='idle';error='Connection cancelled in Ovela. Close any pending wallet prompt before retrying.';draw(false);}
 if(id.startsWith('wallet-')&&!busy&&supportedWallets.some(w=>w.id===id.slice(7)))connect(id.slice(7));
 if(id==='save-address'){setup.address=addressDraft.trim();persist();go('currency');}
 if(id==='remove'){setup.holdings.splice(Number(el.dataset.index),1);persist();draw(false);}
 if(id==='finish'){persist();finish(setup.currency);}
 };
 const input=event=>{const el=event.target;if(el.name==='address')addressDraft=el.value;if(el.name==='amount')amountDraft=el.value;if(el.name==='asset'){assetDraft=el.value;root.querySelector('#amount-symbol').textContent=el.value;}
 if(el.name==='display-currency'){setup.currency=el.value;persist();}
 if(el.id==='currency-search'){let count=0;for(const row of root.querySelectorAll('.ob-currency')){row.hidden=!row.dataset.search.includes(el.value.toLowerCase().trim());if(!row.hidden)count++;}root.querySelector('.ob-no-results').hidden=count>0;}
 };
 const submit=async event=>{event.preventDefault();if(busy)return;
 if(event.target.id==='manual-form'){
 if(!validAmount(amountDraft.trim())){error='Enter an amount greater than zero, with up to 9 decimal places.';draw();return;}
 setup.holdings.push({asset:assetDraft,amount:amountDraft.trim()});persist();error='';amountDraft='';draw(false);root.querySelector('.ob-holdings')?.scrollIntoView({block:'nearest'});
 }
 if(event.target.id==='address-form'){
 addressDraft=addressDraft.trim();if(!validAddress(addressDraft)){error='Enter a valid Solana public address (32–44 characters).';draw();return;}
 busy=true;error='';draw(false);request=new AbortController();const timeout=setTimeout(()=>request.abort(),10000);
 try{const response=await fetch('/api/holdings?address='+encodeURIComponent(addressDraft),{signal:request.signal});if(!response.ok)throw Error('unavailable');/* A future integration must implement and validate a holdings response before reporting live tracking. */throw Error('unavailable');}
 catch{if(disposed)return;error='Live tracking is unavailable in this preview. Retry, or save this address for later.';}
 finally{clearTimeout(timeout);if(!disposed){busy=false;draw(false);}}
 }
 };
 const stopObserving=screen==='connect'?observeWallets(()=>{if(!disposed&&!busy)draw(false);}):()=>{};
 root.addEventListener('click',click);root.addEventListener('input',input);root.addEventListener('change',input);root.addEventListener('submit',submit);draw();
 return ()=>{disposed=true;attempt++;clearTimeout(approvalTimer);unsubscribeAccount();closeWalletSheet();stopObserving();request?.abort();root.removeEventListener('click',click);root.removeEventListener('input',input);root.removeEventListener('change',input);root.removeEventListener('submit',submit);};
}
