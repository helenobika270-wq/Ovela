import {mountManualEntry} from './manual-entry.js';
import {readSetup,SETUP_KEY,validAddress,validAmount,assets} from './asset-onboarding.js';
import {escapeHTML as e} from './model.js';
import {icon} from './components.js';
const currencies=[['USD','$','US Dollar'],['EUR','€','Euro'],['GBP','£','British Pound'],['ZAR','R','South African Rand'],['NGN','₦','Nigerian Naira'],['CAD','C$','Canadian Dollar'],['AUD','A$','Australian Dollar'],['JPY','¥','Japanese Yen'],['CHF','Fr','Swiss Franc'],['INR','₹','Indian Rupee']];
const regions={USD:'United States',EUR:'Euro area',GBP:'United Kingdom',ZAR:'South Africa',NGN:'Nigeria',CAD:'Canada',AUD:'Australia',JPY:'Japan',CHF:'Switzerland',INR:'India'};
let memory;
export function mountTrackingOnboarding(root,{storage,navigate,onComplete}){
 let stopManual=()=>{};let setup=readSetup(storage),disposed=false,busy=false,error='',notice='',saved=false;
 const screen=location.hash.slice(1).split('/')[1];
 try{storage?.getItem(SETUP_KEY);}catch{if(memory)setup=memory;}
 if(!storage&&memory)setup=memory;
 saved=screen==='track-address'&&validAddress(setup.address||'');
 let address=setup.address,asset='SOL',amount='',query='',currency=setup.currency||'USD';
 try{const stored=JSON.parse(storage?.getItem(SETUP_KEY)||'null');if(stored?.currency&&currencies.some(c=>c[0]===stored.currency))currency=stored.currency;}catch{}
 const persist=()=>{memory=setup;try{storage.setItem(SETUP_KEY,JSON.stringify(setup));return true;}catch{return false;}};
 const next=()=>navigate('onboarding/display-currency');
 const heading=screen==='track-address'?'Track a wallet address.':screen==='manual-assets'?'Add assets manually.':'Make it familiar.';
 const description=screen==='track-address'?'Keep a public Solana wallet in view.':screen==='manual-assets'?'Track assets you hold on other platforms.':'Choose the currency you’d like to view your wealth in.';
 const feedback=()=>`<p class="ob-error" role="alert" id="tracking-error">${e(error)}</p><p class="ob-notice" role="status">${e(notice)}</p>`;
 const button=(label,action,kind='primary')=>`<button type="button" class="button ${kind}" data-track="${action}">${label}</button>`;
 function draw(focus=false){stopManual();
 let body='',footer='';
 if(screen==='track-address'){
 body=`<form id="track-address-form" novalidate><div class="field"><label for="tracking-address">Public wallet address</label><textarea id="tracking-address" name="tracking-address" rows="3" placeholder="Enter a Solana wallet address" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="tracking-hint tracking-error" ${error?'aria-invalid="true"':''}>${e(address)}</textarea><p class="ob-helper" id="tracking-hint">Read-only tracking. Never enter a recovery phrase or private key.</p></div>${feedback()}<button class="button primary" type="submit" ${busy?'disabled':''}>${busy?'Checking address…':'Save address'}</button></form>`;
 footer=saved?button('Continue','next'):button('Choose another method','back','text');
 }else if(screen==='manual-assets'){
 body=`<div id="onboarding-manual-entry"></div>${setup.holdings.length?'<ul class="ob-holdings" aria-label="Saved assets">'+setup.holdings.map((h,i)=>'<li><span><strong>'+e(h.name||h.asset)+'</strong><small>'+e(h.amount)+' '+e(h.symbol||h.asset)+'</small></span><button class="icon-button" type="button" data-track="remove" data-index="'+i+'" aria-label="Remove '+e(h.symbol||h.asset)+' holding">'+icon('close')+'</button></li>').join('')+'</ul>':''}`;

 footer=setup.holdings.length?button('Continue','next'):button('Choose another method','back','text');
 }else{
 body=`<label class="ob-search">${icon('globe')}<span class="sr-only">Search currencies</span><input type="search" id="display-search" placeholder="Search currencies" value="${e(query)}" autocomplete="off"></label><fieldset class="ob-currencies"><legend class="sr-only">Display currency</legend>${currencies.map(([code,symbol,name])=>`<label class="ob-currency" data-search="${e((code+' '+name+' '+symbol+' '+regions[code]).toLowerCase())}"><span class="ob-currency-symbol" aria-hidden="true">${symbol}</span><span><strong>${name}</strong><small>${code} · ${regions[code]}</small></span><input type="radio" name="wealth-currency" value="${code}" ${currency===code?'checked':''}><span class="ob-radio" aria-hidden="true">${icon('check')}</span></label>`).join('')}</fieldset><p class="ob-no-results" hidden>No currencies found. Try a name or currency code.</p><p class="ob-helper">A display preference only. No money is converted or moved.</p>${feedback()}`;
 footer=button(saved?'Saved':'Continue','finish');
 }
 root.innerHTML=`<div class="ob-page ob-functional ob-${screen}"><header class="ob-refined-header"><button type="button" class="icon-button" data-track="back" aria-label="Go back">${icon('back')}</button></header><main class="ob-main" id="main" tabindex="-1"><div class="ob-progress" aria-label="${screen==='display-currency'?'Step 2 of 2':'Step 1 of 2'}"><span></span><span class="${screen==='display-currency'?'active':''}"></span></div><div class="ob-content"><h1>${heading}</h1><p class="ob-description">${description}</p>${body}</div><div class="ob-footer">${footer}</div></main></div>`;
 if(screen==='manual-assets')stopManual=mountManualEntry(root.querySelector('#onboarding-manual-entry'),{setup,onSave:()=>{persist();draw();}});
 if(screen==='display-currency')filter();
 if(focus)root.querySelector(error?'[aria-invalid="true"]':'#main')?.focus({preventScroll:true});
 }
 function filter(){let count=0;for(const row of root.querySelectorAll('.ob-currency')){row.hidden=!row.dataset.search.includes(query.toLowerCase().trim());if(!row.hidden)count++;}root.querySelector('.ob-no-results').hidden=count>0;}
 const onInput=event=>{const el=event.target;if(el.name==='tracking-address'){address=el.value;saved=false;notice='';root.querySelector('[role="status"]').textContent='';root.querySelector('.ob-footer').innerHTML=button('Choose another method','back','text');}if(el.name==='manual-amount')amount=el.value;if(el.name==='manual-asset'){asset=el.value;root.querySelector('#manual-symbol').textContent=asset;}if(el.id==='display-search'){query=el.value;filter();}if(el.name==='wealth-currency'){currency=el.value;saved=false;notice='';root.querySelector('[data-track="finish"]').textContent='Continue';root.querySelector('[role="status"]').textContent='';}};
 const onClick=event=>{const el=event.target.closest('[data-track]');if(!el)return;const action=el.dataset.track;
 if(action==='back')navigate('onboarding/assets');
 if(action==='next'&&(screen==='manual-assets'?setup.holdings.length:saved))next();
 if(action==='remove'){setup.holdings.splice(Number(el.dataset.index),1);persist();draw();}
 if(action==='finish'){setup.currency=currency;setup.onboardingComplete=true;persist();onComplete({...setup});navigate('home');}
 };
 const onSubmit=async event=>{if(event.target.matches('.a-manual-form'))return;event.preventDefault();if(busy)return;error='';notice='';
 if(screen==='track-address'){
 address=address.trim();busy=true;draw();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));if(disposed)return;busy=false;
 if(!validAddress(address)){error='Enter a valid Solana public address. Check the address and try again.';saved=false;draw(true);return;}
 setup.address=address;const stored=persist();saved=true;notice='Address saved. Available holdings will appear on Home.'+(stored?'':' Browser storage is unavailable; keep this page open.');draw();root.querySelector('[data-track="next"]')?.focus({preventScroll:true});
 }else if(screen==='manual-assets'){
 if(!validAmount(amount.trim())){error='Enter a quantity greater than zero, with up to 9 decimal places.';draw(true);return;}
 if(setup.holdings.length>=100){error='You can save up to 100 holdings.';draw();return;}
 setup.holdings.push({asset,amount:amount.trim()});const stored=persist();amount='';notice=stored?'Asset saved.':'Asset saved for this visit. Browser storage is unavailable.';draw();root.querySelector('#manual-amount')?.focus({preventScroll:true});
 }
 };
 root.addEventListener('input',onInput);root.addEventListener('change',onInput);root.addEventListener('click',onClick);root.addEventListener('submit',onSubmit);draw(true);
 return ()=>{disposed=true;stopManual();root.removeEventListener('input',onInput);root.removeEventListener('change',onInput);root.removeEventListener('click',onClick);root.removeEventListener('submit',onSubmit);};
}
