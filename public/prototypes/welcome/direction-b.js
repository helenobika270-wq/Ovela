document.addEventListener('keydown',()=>{document.documentElement.dataset.input='keyboard';});
document.addEventListener('pointerdown',()=>{document.documentElement.dataset.input='pointer';});
try{const local=window.localStorage,session=window.sessionStorage;let setup=local.getItem('ovela.asset-setup.v1');if(!setup){setup=session.getItem('ovela.asset-setup.v1');if(setup)local.setItem('ovela.asset-setup.v1',setup);}if(JSON.parse(setup||'null')?.onboardingComplete===true){const last=local.getItem('ovela.last-route.v1');location.replace('/#'+(['home','protect','grow'].includes(last)?last:'home'));}}
catch{}
document.querySelector('#get-started').addEventListener('click',()=>{location.href='/#onboarding/assets';});
