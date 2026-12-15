import {openAssetManager} from './asset-manager.js';
import {mountProtect} from './protect.js';
import {mountGrow} from './grow.js';
import {mountGoals} from './goals.js';
import {stablecoins} from './stablecoins.js';
import { mountHome } from './home.js';
import { mountTrackingOnboarding } from './tracking-onboarding.js';
import { mountOnboarding, readSetup } from './asset-onboarding.js';
import { loadState, escapeHTML } from './model.js';
import {persistentStorage,resolveEntryRoute,restoredRoute,rememberRoute,isSupportedRoute} from './app-persistence.js';
const app=document.querySelector('#app');
const storage=persistentStorage(window);
const {state}=loadState(storage);
let disposeOnboarding;
let completedSetup;let pendingHomeAction;
const approvedRoutes=new Set(['onboarding/assets','onboarding/connect','onboarding/track-address','onboarding/manual-assets','onboarding/display-currency','home','protect','grow',...stablecoins.map(c=>'protect/'+c.id),...['home','protect',...stablecoins.map(c=>'protect/'+c.id)].map(r=>'assets/connect/'+r)]);
document.addEventListener('keydown',()=>{document.documentElement.dataset.input='keyboard';});
document.addEventListener('pointerdown',()=>{document.documentElement.dataset.input='pointer';});
function navigate(route,action,replace=false){pendingHomeAction=action;if(!approvedRoutes.has(route)&&!isSupportedRoute(route))return;rememberRoute(storage,route);if(location.hash.slice(1)===route)render();else if(replace){history.replaceState(null,'','#'+route);render();}else location.hash=route;}
function render(){
 disposeOnboarding?.();disposeOnboarding=null;
 let route=resolveEntryRoute(location.hash,readSetup(storage).onboardingComplete,storage);
 if(!route){location.replace('/welcome.html');return;}
 if(route==='onboarding')route='onboarding/assets';
 if(!approvedRoutes.has(route)&&!isSupportedRoute(route)){
  if(route.startsWith('onboarding/'))route=readSetup(storage).onboardingComplete?restoredRoute(storage):'onboarding/assets';
  else if(readSetup(storage).onboardingComplete)route=restoredRoute(storage);
  else{location.replace('/welcome.html');return;}
 }
 if(location.hash.slice(1)!==route)history.replaceState(null,'','#'+route);
 if(['home','protect','grow'].includes(route)||route.startsWith('protect/'))rememberRoute(storage,route);
 if(route.startsWith('assets/connect/')){const origin=route.slice('assets/connect/'.length),setup=completedSetup||readSetup(storage);setup.onboardingComplete=true;completedSetup=setup;try{storage?.setItem('ovela.asset-setup.v1',JSON.stringify(setup));}catch{}const stopPage=origin==='home'?mountHome(app,{setup,storage,navigate}):mountProtect(app,{setup,storage,navigate,coinId:origin.split('/')[1]||null});const stopManager=openAssetManager({setup,storage,navigate,origin,start:'connect'});disposeOnboarding=()=>{stopManager();stopPage();};document.title='Connect wallet — Ovela';return;}
 if(route==='protect'||route.startsWith('protect/')){const setup=completedSetup||readSetup(storage);if(!setup.onboardingComplete){history.replaceState(null,'','#onboarding/assets');render();return;}document.title='Protect — Ovela';disposeOnboarding=mountProtect(app,{setup,storage,navigate,coinId:route.split('/')[1]||null});window.scrollTo(0,0);return;}
 if(route==='grow'){const setup=completedSetup||readSetup(storage);if(!setup.onboardingComplete){history.replaceState(null,'','#onboarding/assets');render();return;}document.title='Grow — Ovela';disposeOnboarding=mountGrow(app,{setup,storage,navigate,initialPlan:pendingHomeAction?.goalPlan});pendingHomeAction=null;window.scrollTo(0,0);return;}
 if(route==='goals'||route.startsWith('goals/')){const setup=completedSetup||readSetup(storage);if(!setup.onboardingComplete){history.replaceState(null,'','#onboarding/assets');render();return;}document.title=route==='goals'?'Goals — Ovela':route==='goals/new'?'Create a goal — Ovela':'Goal details — Ovela';disposeOnboarding=mountGoals(app,{setup,storage,navigate,route,initialAction:pendingHomeAction});pendingHomeAction=null;window.scrollTo(0,0);return;}
 if(route==='home'){
  const setup=completedSetup||readSetup(storage);
  if(!setup.onboardingComplete){history.replaceState(null,'','#onboarding/assets');render();return;}
  document.title='Home — Ovela';
  disposeOnboarding=mountHome(app,{setup,storage,navigate,initialAction:pendingHomeAction});pendingHomeAction=null;window.scrollTo(0,0);return;
 }
 if(readSetup(storage).onboardingComplete){history.replaceState(null,'','#'+restoredRoute(storage));render();return;}
 document.title='Set up your assets — Ovela';
 disposeOnboarding=['onboarding/assets','onboarding/connect'].includes(route)?mountOnboarding(app,{state,storage,navigate,finish:()=>{}}):mountTrackingOnboarding(app,{storage,navigate,onComplete:setup=>{completedSetup=setup;}});
 window.scrollTo(0,0);
}
window.addEventListener('hashchange',render);
render();
