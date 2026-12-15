import { mountOnboarding, SETUP_KEY } from './asset-onboarding.js';
import { initialState, loadState, saveState, validateName, STORAGE_KEY } from './model.js';
import { welcome, onboarding, shell, dialogContent } from './views.js';
import { illustrations } from './components.js';
const app = document.querySelector('#app');
let storage;
try { storage = window.sessionStorage; } catch { storage = null; }
let { state, available:storageAvailable } = loadState(storage);
let keyboard = false;
let returnToReview = false;
let dialogTrigger;
let disposeOnboarding;
document.addEventListener('keydown', () => { keyboard=true; document.documentElement.dataset.input='keyboard'; });
document.addEventListener('pointerdown', () => { keyboard=false; document.documentElement.dataset.input='pointer'; });
const route = () => location.hash.slice(1) || 'welcome';
function persist() { storageAvailable = saveState(storage,state); }
function go(destination) {
  if(route()===destination) render(); else location.hash=destination;
}
function render(error='', focus=true) {
  disposeOnboarding?.();disposeOnboarding=null;
  const r=route();
  if(r==='onboarding'||r.startsWith('onboarding/')){document.title='Set up your assets — Ovela';disposeOnboarding=mountOnboarding(app,{state,storage,navigate:go,finish:currency=>{state.currency=currency;state.completed=true;persist();go('home');}});window.scrollTo(0,0);return;}
  document.title=`${r==='welcome'?'Wealth, with clarity.':r==='onboarding'?'Make yourself at home':r[0].toUpperCase()+r.slice(1)} — Ovela`;
  app.innerHTML=r==='welcome'?welcome(state):r==='onboarding'?onboarding(state,error,storageAvailable):shell(state,r);
  if(focus) {
    const target=error?document.querySelector('#name'):document.querySelector('#main');
    target?.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  if(!keyboard && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const content=document.querySelector('.step-body');
    content?.animate([{opacity:.35,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:200,easing:'cubic-bezier(0.23, 1, 0.32, 1)'});
  }
}
function captureName() {
  const input=document.querySelector('#name');
  if(input) state.name=input.value;
}
function openDialog(kind, trigger) {
  dialogTrigger=trigger;
  const dialog=document.createElement('dialog');
  dialog.className='dialog'; dialog.setAttribute('aria-labelledby','dialog-title');
  dialog.innerHTML=`<button class="sheet-close icon-button" data-action="close-dialog" aria-label="Close sheet">×</button>${dialogContent(kind)}`;
  dialog.addEventListener('close',()=>{document.documentElement.classList.remove('sheet-open');dialog.remove(); if(dialogTrigger?.isConnected) dialogTrigger.focus();});
  dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientY<r.top||event.clientX<r.left||event.clientX>r.right||event.clientY>r.bottom)dialog.close();}});
  document.documentElement.classList.add('sheet-open');
  app.append(dialog); dialog.showModal();
}
app.addEventListener('click',event=>{
  const target=event.target.closest('[data-action]');
  if(!target)return;
  const action=target.dataset.action;
  if(action.startsWith('art-')){
    const name=action.slice(4);
    if(!['track','protect','grow'].includes(name))return;
    const art=document.querySelector('.welcome-illustration');
    art.src=illustrations[name];
    art.alt={track:'Frosted lavender sphere and orbiting satellites',protect:'Frosted lavender shield surrounding a sphere',grow:'Three dimensional frosted lavender coins'}[name];
    document.querySelectorAll('.art-selector button').forEach(b=>b.setAttribute('aria-pressed',String(b===target)));
    if(!keyboard)art.animate([{opacity:.5},{opacity:1}],{duration:180,easing:'ease-out'});
  }
  if(action==='start')go(state.completed?'home':'onboarding');
  if(action==='explore')go('home');
  if(action==='save-exit'){captureName();persist();go('welcome');}
  if(action==='back') { captureName(); if(returnToReview){state.step=3;returnToReview=false;} else if(state.step>0)state.step--;else {persist();go('welcome');return;} persist();render(); }
  if(action==='personalize'){state.step=state.name?2:0;returnToReview=false;persist();go('onboarding');}
  if(action.startsWith('edit-')){state.step=Number(action.slice(-1));returnToReview=true;persist();render();}
  if(action==='about'||action==='reset')openDialog(action,target);
  if(action==='close-dialog')document.querySelector('dialog')?.close();
  if(action==='confirm-reset'){try{storage?.removeItem(STORAGE_KEY);storage?.removeItem(SETUP_KEY);}catch{}state=initialState();returnToReview=false;document.querySelector('dialog')?.close();go('welcome');}
});
app.addEventListener('change',event=>{
  const {name,value}=event.target;
  if(['priority','currency','tone'].includes(name)){state[name]=value;persist();
    if(name==='tone'){const face=document.querySelector('.identity-preview .avatar');face.className=`avatar ${value} large`;}
  }
});
app.addEventListener('input',event=>{
  if(event.target.name==='name'){
    state.name=event.target.value;persist();
    event.target.removeAttribute('aria-invalid');
    document.querySelector('#name-error').textContent='';
  }
});
app.addEventListener('submit',event=>{
  if(event.target.id!=='onboarding-form')return;
  event.preventDefault();captureName();
  if(state.step===0){const error=validateName(state.name);if(error){render(error);return;}state.name=state.name.trim();}
  if(state.step===3){const error=validateName(state.name);if(error){state.step=0;render(error);return;}state.completed=true;persist();go('home');return;}
  state.step=returnToReview?3:state.step+1;returnToReview=false;persist();render();
});
window.addEventListener('hashchange',()=>render());
render('',false);
