import {icon} from './components.js';
import {escapeHTML as e} from './model.js';
import {currencyOptions} from './asset-onboarding.js';
import {GOAL_CATEGORIES,GOAL_FREQUENCIES,createGoal,goalBalance,goalProgress,requiredContribution,remainingContributionPeriods,formatGoalMoney,formatGoalDate,dateOnly,readGoals,saveGoals,newlyReachedMilestones,parseGoalAmount,formatGoalAmountInput} from './goals-model.js';

const nav=[['home','home','Home'],['protect','shield','Protect'],['grow','grow','Grow'],['goals','target','Goals']];
const freq=id=>GOAL_FREQUENCIES.find(x=>x.id===id)||GOAL_FREQUENCIES[2];
const category=id=>GOAL_CATEGORIES.find(x=>x.id===id)||GOAL_CATEGORIES.at(-1);
const localToday=()=>dateOnly(new Date());
const money=(value,currency)=>formatGoalMoney(value,currency);
const safeDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(String(s||''));
const randomId=()=>globalThis.crypto?.randomUUID?.()||`a-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,9)}`;

export function mountGoals(root,{setup,storage,navigate,route='goals',initialAction=null}){
 let goals=readGoals(storage),view=route==='goals/new'?'create':route.startsWith('goals/edit/')?'edit':route.startsWith('goals/')?'detail':'overview';
 let currentId=route.startsWith('goals/edit/')?route.split('/')[2]:view==='detail'?route.split('/')[1]:'';
 let selectedCategory=initialAction?.goalCategory||'other',createStep=1,createDraft={name:'',target:'',currency:setup.currency||'USD',startingAmount:'0',targetDate:'',frequency:'monthly'},sheet=null,sheetTrigger=null,disposed=false,saving=false,storageError=false,editActivityId='',formError='',toastTimer;
 if(initialAction==='goalCreated'&&currentId)view='success';
 const getGoal=id=>goals.find(g=>g.id===id);
 const persist=()=>{storageError=!saveGoals(storage,goals);return !storageError;};
 const titleName=g=>e(g?.name||'Financial goal');
 const progressInsight=g=>{
  const p=goalProgress(g),today=localToday();
  if(p.remaining<=0)return 'You’ve reached your target amount.';
  if(g.targetDate&&g.targetDate<today)return 'Your target date has passed. Adjust your plan to continue.';
  if(!g.targetDate)return p.amount>0?`${Math.round(p.percent)}% of the way there. Add a target date to plan your pace.`:'Choose a target date to see a contribution plan.';
  const amount=requiredContribution(g);
  if(amount===null)return g.frequency==='manual'?'Add money when it works for you.':'Your target date is today. Add an amount or adjust your date.';
  return 'Your contribution plan is ready. Record progress as you set money aside.';
 };

 function monthsUntil(date){if(!date||!safeDate(date))return 12;const now=new Date(),end=new Date(`${date}T12:00:00`);let n=(end.getFullYear()-now.getFullYear())*12+end.getMonth()-now.getMonth();if(end.getDate()<now.getDate())n--;return Math.max(1,Math.min(600,n||1));}
 function groupTotals(items){const map=new Map();for(const g of items){const t=map.get(g.currency)||{currency:g.currency,saved:0,target:0,count:0};t.saved+=goalBalance(g);t.target+=g.target;t.count++;map.set(g.currency,t);}return [...map.values()];}
 function progressBar(goal,{small=false}={}){const p=goalProgress(goal),labels=[25,50,75,100];return `<div class="goal-progress ${small?'is-small':''}" role="progressbar" aria-label="${e(goal.name)} progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p.visualPercent)}" aria-valuetext="${Math.round(p.percent)}% of ${money(p.target,goal.currency)}"><div class="goal-progress-track"><span style="width:${p.visualPercent}%"></span>${labels.map(n=>`<i class="${p.percent>=n?'is-reached':''}" style="left:${n}%" aria-hidden="true"></i>`).join('')}</div>${small?'':`<div class="goal-progress-labels">${labels.map(n=>`<span class="${p.percent>=n?'is-reached':''}">${n}%</span>`).join('')}</div>`}</div>`;}
 function goalCard(g){const c=category(g.category),p=goalProgress(g);return `<button class="goal-card tone-${c.tone} ${g.status==='paused'?'is-paused':''}" type="button" data-goal-open="${e(g.id)}" aria-label="Open ${titleName(g)} goal"><span class="goal-card-head"><span class="goal-category-icon">${icon(c.icon)}</span><span class="goal-card-identity"><strong class="goal-card-name">${titleName(g)}</strong><span class="goal-card-category">${e(c.name)}${g.status==='paused'?' · Paused':''}</span></span><strong class="goal-card-amount">${e(money(p.amount,g.currency))}</strong></span><span class="goal-card-target-line"><span>${e(money(p.target,g.currency))} target</span><b>${Math.round(p.percent)}%</b></span>${progressBar(g,{small:true})}<span class="goal-card-bottom">${g.targetDate?e(formatGoalDate(g.targetDate,{month:'short',day:'numeric',year:'numeric'})):'No target date'}</span></button>`;}

 function emptyHero(){return `<section class="goal-empty-hero"><div class="goal-empty-copy"><h2>Make your ambitions a reality.</h2><p>Set financial goals and build a clear path towards achieving them.</p><button type="button" class="goal-hero-cta" data-goal-action="create">Create a goal ${icon('arrow')}</button></div><div class="goal-hero-art" aria-hidden="true"><span class="goal-art-orbit"></span><img class="goal-coins" src="/public/assets/grow-hero.png" width="512" height="512" alt="" loading="eager" decoding="async" fetchpriority="high"><img class="goal-star" src="/public/prototypes/welcome/assets/star.png" width="180" height="180" alt="" loading="eager" decoding="async"></div></section>`;}

 function exploreGoals(){return `<section class="goal-explore"><div class="goal-section-heading"><div><h2>Explore goals</h2>${goals.some(g=>['active','paused'].includes(g.status))?'':`<span>Start with what matters to you.</span>`}</div></div><div class="goal-explore-grid">${GOAL_CATEGORIES.map(c=>`<button class="goal-explore-card tone-${c.tone}" type="button" data-start-category="${e(c.id)}"><span class="goal-explore-art">${icon(c.icon)}</span><span><strong>${e(c.name)}</strong><small>${e(c.description)}</small></span>${icon('arrow')}</button>`).join('')}</div></section>`;}

 function summary(items){
  const groups=groupTotals(items);
  const one=groups.length===1?groups[0]:null;
  const percent=one&&one.target?Math.min(100,Math.max(0,one.saved/one.target*100)):0;
  return `<section class="goal-summary"><div class="goal-summary-head"><div class="goal-summary-primary"><span class="goal-summary-label">Total amount set aside</span>${one?`<strong class="goal-summary-value">${e(money(one.saved,one.currency))}</strong><span class="goal-summary-target">of ${e(money(one.target,one.currency))} target</span>`:`<strong class="goal-summary-value">${groups.length} currencies</strong>`}</div><div class="goal-summary-art" aria-hidden="true"><img src="/public/assets/grow-hero.png" alt="" width="170" height="170" loading="eager" decoding="async"></div></div>${one?`<div class="goal-summary-progress-head"><span>Overall progress</span><strong>${Math.round(percent)}%</strong></div><div class="goal-summary-progress" role="progressbar" aria-label="Overall goals progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(percent)}"><span style="width:${percent}%"></span></div>`:`<div class="goal-currency-groups">${groups.map(g=>`<div><span>${e(g.currency)} set aside</span><strong>${e(money(g.saved,g.currency))}</strong><small>of ${e(money(g.target,g.currency))} target</small></div>`).join('')}</div>`}</section>`;
 }

 function overview(){
  const active=goals.filter(g=>g.status==='active'),paused=goals.filter(g=>g.status==='paused'),completed=goals.filter(g=>g.status==='completed').sort((a,b)=>String(b.completedAt||'').localeCompare(String(a.completedAt||''))),archived=goals.filter(g=>g.status==='archived');
  const planning=goals.filter(g=>['active','paused'].includes(g.status));
  const primary=active.length?active[0]:null,required=primary?requiredContribution(primary):null;
  return `<section class="goal-page-heading"><h1>Goals</h1>${planning.length?`<button class="goal-new-button" type="button" data-goal-action="create">${icon('plus')}New goal</button>`:''}</section>${planning.length?summary(planning):emptyHero()}${!planning.length?exploreGoals():''}${active.length?`<section class="goal-section goal-active-section"><div class="goal-section-heading"><div><h2>Your goals</h2><span>${active.length} active ${active.length===1?'goal':'goals'}</span></div>${planning.length?'':`<button class="text-link" type="button" data-goal-action="create">+ New goal</button>`}</div><div class="goal-list">${active.map(goalCard).join('')}</div></section>`:''}${primary&&required!==null&&required>0?`<button class="goal-contribution-plan" type="button" data-goal-open="${e(primary.id)}"><span class="goal-plan-icon">${icon('activity')}</span><span class="goal-plan-copy"><small>Your contribution plan</small><strong>${e(money(required,primary.currency))} <em>/ ${freq(primary.frequency).short}</em></strong><span>${titleName(primary)} · View plan ${icon('arrow')}</span></span></button>`:''}${planning.length?exploreGoals():''}${paused.length?`<details class="goal-history-section"><summary><span>Paused goals</span><span>${paused.length}</span></summary><div class="goal-list">${paused.map(goalCard).join('')}</div></details>`:''}${completed.length?`<details class="goal-history-section"><summary><span>Completed goals</span><span>${completed.length}</span></summary><div class="goal-list">${completed.map(goalCard).join('')}</div></details>`:''}${archived.length?`<details class="goal-history-section is-archived"><summary><span>Archived goals</span><span>${archived.length}</span></summary><div class="goal-list">${archived.map(goalCard).join('')}</div></details>`:''}${storageError?'<p class="goal-storage-note" role="status">Changes could not be saved in this browser.</p>':''}`;
 }

 function detail(){
  const g=getGoal(currentId);if(!g)return `<section class="goal-not-found"><button class="goal-back" type="button" data-goal-action="back">${icon('back')}Goals</button><h1>Goal not found</h1><p>This goal may have been removed.</p><button class="button primary" data-goal-action="back">Back to goals</button></section>`;
  const c=category(g.category),p=goalProgress(g),today=localToday(),periods=g.targetDate?remainingContributionPeriods(new Date(),g.targetDate,g.frequency):null,req=requiredContribution(g),past=g.targetDate&&g.targetDate<today;
  const activities=[...g.activities].sort((a,b)=>b.date.localeCompare(a.date)||String(b.id).localeCompare(String(a.id)));
  const insight=progressInsight(g);
  return `<section class="goal-detail"><div class="goal-detail-top"><button class="goal-back" type="button" data-goal-action="back">${icon('back')}<span>Goals</span></button><button class="icon-button goal-more" type="button" data-goal-action="more" aria-label="More goal options">•••</button></div><div class="goal-detail-title"><span class="goal-detail-category tone-${c.tone}">${icon(c.icon)}${e(c.name)}</span><h1>${titleName(g)}</h1>${g.status!=='active'?`<span class="goal-status-tag is-${e(g.status)}">${e(g.status==='paused'?'Paused':g.status==='completed'?'Completed':'Archived')}</span>`:''}</div><section class="goal-progress-card tone-${c.tone}"><div class="goal-detail-finance"><span>Amount set aside</span><strong class="goal-detail-amount">${e(money(p.amount,g.currency))}</strong><span>of ${e(money(p.target,g.currency))} target</span></div><div class="goal-detail-progress-head"><span>Overall progress</span><strong>${Math.round(p.percent)}%</strong></div><div class="goal-detail-rail" role="progressbar" aria-label="${e(g.name)} progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(p.visualPercent)}" aria-valuetext="${Math.round(p.percent)}% achieved"><span style="width:${p.visualPercent}%"></span></div><div class="goal-remaining"><span>Amount remaining</span><strong>${e(money(p.remaining,g.currency))}</strong></div></section>${g.status!=='archived'?`<button class="button primary goal-record-action" type="button" data-goal-action="update" ${p.remaining<=0?'disabled':''}>${icon('plus')}Record contribution</button>`:''}<aside class="goal-insight">${icon(p.remaining<=0?'check':'target')}<p>${e(insight)}</p></aside><section class="goal-section goal-plan-section"><div class="goal-section-heading"><div><h2>Your contribution plan</h2></div><button class="text-link" type="button" data-goal-action="edit">Edit plan</button></div><div class="goal-plan-grid"><div class="goal-plan-required"><span>${e(g.frequency==='weekly'?'Required weekly contribution':g.frequency==='biweekly'?'Required contribution every 2 weeks':g.frequency==='quarterly'?'Required quarterly contribution':g.frequency==='yearly'?'Required yearly contribution':g.frequency==='manual'?'Contribution pace':'Required monthly contribution')}</span><strong>${req===null?'—':e(money(req,g.currency))}${req!==null&&req>0?` <small>/ ${e(freq(g.frequency).short)}</small>`:''}</strong><small>${g.frequency==='manual'?'Add money when it works for you':periods===null?'Add a target date to see the amount':periods===0&&p.remaining>0?'Adjust the target date to continue':`${periods} contribution${periods===1?'':'s'} remaining`}</small></div><div><span>Target date</span><strong>${g.targetDate?e(formatGoalDate(g.targetDate)):'No deadline'}</strong><small>${g.targetDate?past?'Date passed':e(timeRemaining(g.targetDate)):'Set one whenever you’re ready'}</small></div><div><span>Frequency</span><strong>${e(freq(g.frequency).label)}</strong><small>0% return assumption</small></div></div></section><section class="goal-section goal-activity-section"><div class="goal-section-heading"><div><h2>Activity</h2><span>${activities.length} ${activities.length===1?'entry':'entries'}</span></div></div>${activities.length?`<ul class="goal-activity-list">${activities.map(a=>activityRow(a,g)).join('')}</ul>`:`<div class="goal-activity-empty"><span class="goal-activity-empty-icon">${icon('activity')}</span><p>Your journey starts here.</p><span>Your recorded contributions will appear here.</span></div>`}</section><section class="goal-grow-card"><div class="goal-grow-visual" aria-hidden="true">${icon('grow')}<span></span></div><div><h2>Explore ways to grow</h2><p>Discover opportunities and see how potential returns could support your financial goals.</p></div><div class="goal-grow-actions"><button class="button secondary" type="button" data-goal-action="grow">Explore investments ${icon('arrow')}</button><button class="text-link" type="button" data-goal-action="plan-growth">Plan your growth ${icon('arrow')}</button></div></section></section>`;
 }

 function timeRemaining(target){
  if(!safeDate(target))return '';
  const now=new Date(),end=new Date(`${target}T12:00:00`),days=Math.ceil((end-new Date(now.getFullYear(),now.getMonth(),now.getDate(),12))/(86400000));
  if(days<=0)return 'Target date is today';if(days<30)return `${days} days remaining`;
  let months=(end.getFullYear()-now.getFullYear())*12+end.getMonth()-now.getMonth();if(end.getDate()<now.getDate())months--;
  return months<=0?`${days} days remaining`:`${months} month${months===1?'':'s'} remaining`;
 }

 function activityRow(a,g){
  const negative=a.delta<0,label=a.type==='contribution'?'Contribution':a.type==='reduction'?'Reduction':'Correction';
  const signed=(negative?'−':a.type==='correction'&&a.delta>0?'+':'+')+money(Math.abs(a.delta),g.currency);
  return `<li class="goal-activity-row"><span class="goal-activity-sign ${negative?'is-negative':''}">${icon(a.type==='reduction'?'activity':'plus')}</span><div class="goal-activity-copy"><strong>${label}</strong><span>${e(formatGoalDate(a.date,{month:'short',day:'numeric',year:'numeric'}))}${a.note?` · ${e(a.note)}`:''}</span></div><strong class="goal-activity-value ${negative?'is-negative':''}">${e(signed)}</strong><div class="goal-activity-actions"><button class="goal-activity-action" type="button" data-goal-action="edit-activity" data-activity="${e(a.id)}" aria-label="Edit ${label.toLowerCase()}">Edit</button><button class="goal-activity-action" type="button" data-goal-action="remove-activity" data-activity="${e(a.id)}" aria-label="Remove ${label.toLowerCase()}">Remove</button></div></li>`;
 }

 function formPage(){
  const editing=view==='edit',g=editing?getGoal(currentId):null;
  if(editing&&!g)return '<section class="goal-not-found"><h1>Goal not found</h1><button class="button primary" data-goal-action="back">Back to goals</button></section>';
  if(editing){
   const currency=g.currency,value=g.target,targetDate=g.targetDate,frequency=g.frequency;selectedCategory=g.category;
   const symbol=currencyOptions.find(x=>x[0]===currency)?.[1]||currency;
   return `<section class="goal-form-page"><div class="goal-detail-top"><button class="goal-back" type="button" data-goal-action="back">${icon('back')}<span>Goal</span></button><span class="goal-form-step">EDIT PLAN</span></div><header class="goal-form-heading"><h1>Edit your goal</h1><p>Adjust your target or timeline at any time.</p></header><form class="goal-form" id="goal-form" novalidate><label class="goal-field"><span>Goal name</span><input id="goal-name" name="name" type="text" maxlength="60" required value="${e(g.name)}"></label><fieldset class="goal-category-field"><legend>Category</legend><div class="goal-category-grid">${GOAL_CATEGORIES.map(c=>`<button class="goal-category-choice tone-${c.tone} ${c.id===selectedCategory?'is-selected':''}" type="button" data-goal-category="${e(c.id)}" aria-pressed="${c.id===selectedCategory}"><span class="goal-category-choice-art">${icon(c.icon)}</span><span>${e(c.name)}</span></button>`).join('')}</div></fieldset><div class="goal-field-row"><label class="goal-field goal-currency-field"><span>Currency</span><select id="goal-currency" name="currency" disabled><option>${e(currency)}</option></select></label><label class="goal-field goal-target-field"><span>Target amount</span><div class="goal-amount-input"><span>${e(symbol)}</span><input id="goal-target" name="target" type="text" inputmode="decimal" autocomplete="off" required value="${e(formatGoalAmountInput(value))}"></div></label></div><p class="goal-field-hint">Currency stays ${e(currency)} so recorded amounts remain consistent.</p><div class="goal-field-row"><label class="goal-field"><span>Target date</span><input id="goal-date" name="targetDate" type="date" min="${localToday()}" value="${e(targetDate)}"></label><label class="goal-field"><span>Contribution frequency</span><select id="goal-frequency" name="frequency">${GOAL_FREQUENCIES.map(f=>`<option value="${f.id}" ${frequency===f.id?'selected':''}>${e(f.label)}</option>`).join('')}</select></label></div><div class="goal-plan-preview" id="goal-plan-preview">${formPlanPreview(currency,value,goalBalance(g),targetDate,frequency)}</div><div class="goal-form-footer"><button class="button primary" type="submit">Save changes</button></div></form></section>`;
  }
  const c=category(selectedCategory),currency=createDraft.currency||setup.currency||'USD',symbol=currencyOptions.find(x=>x[0]===currency)?.[1]||currency;
  const step=createStep;
  const progress=`<div class="goal-wizard-progress" role="progressbar" aria-label="Goal setup progress" aria-valuemin="1" aria-valuemax="3" aria-valuenow="${step}">${[1,2,3].map(n=>`<i class="${n<=step?'is-active':''}" aria-hidden="true"></i>`).join('')}</div>`;
  const top=`<div class="goal-detail-top"><button class="goal-back" type="button" data-goal-action="wizard-back">${icon('back')}<span>${step===1?'Goals':'Back'}</span></button><span class="goal-form-step">${step} OF 3</span></div>${progress}`;
  let body='';
  if(step===1)body=`<header class="goal-form-heading"><h1>What are you working towards?</h1><p>Choose a goal and make it yours.</p></header><fieldset class="goal-category-field"><legend>Choose a category</legend><div class="goal-create-category-grid">${GOAL_CATEGORIES.map(x=>`<button class="goal-create-category tone-${x.tone} ${x.id===selectedCategory?'is-selected':''}" type="button" data-goal-category="${e(x.id)}" aria-pressed="${x.id===selectedCategory}"><span class="goal-create-category-art">${icon(x.icon)}</span><strong>${e(x.name)}</strong></button>`).join('')}</div></fieldset><label class="goal-field goal-name-input"><span>Give it a name</span><input id="goal-name" maxlength="60" value="${e(createDraft.name||c.suggested)}" placeholder="${e(c.suggested)}" autocomplete="off"></label>`;
  if(step===2)body=`<header class="goal-form-heading"><h1>How much do you need?</h1><p>Choose a target that feels right for you.</p></header><label class="goal-field"><span>Target amount</span><div class="goal-big-amount"><span>${e(symbol)}</span><input id="goal-target" type="text" inputmode="decimal" autocomplete="off" value="${e(formatGoalAmountInput(createDraft.target))}" placeholder="0.00" aria-label="Target amount"></div></label><button class="goal-currency-button" type="button" data-goal-action="currency"><span><small>Goal currency</small><strong>${e(currencyOptions.find(x=>x[0]===currency)?.[2]||currency)} · ${e(currency)}</strong></span>${icon('arrow')}</button><label class="goal-field"><span>Already set aside <small>Optional</small></span><div class="goal-amount-input"><span>${e(symbol)}</span><input id="goal-starting" type="text" inputmode="decimal" autocomplete="off" value="${e(formatGoalAmountInput(createDraft.startingAmount))}" placeholder="0.00"></div></label><p class="goal-step-note">This records money you’ve already set aside. It won’t move or change your portfolio.</p>`;
  if(step===3)body=`<header class="goal-form-heading"><h1>Make a plan</h1><p>Choose a pace that works for your life.</p></header><fieldset class="goal-plan-choice"><legend>When would you like to reach it?</legend><div class="goal-duration-grid">${[['3 months',3],['6 months',6],['1 year',12],['2 years',24],['5 years',60]].map(([label,months])=>`<button type="button" data-deadline-months="${months}" aria-pressed="${createDraft.targetDate===dateInMonths(months)}">${label}</button>`).join('')}</div><label class="goal-date-choice"><span>Choose a date</span><input id="goal-date" type="date" min="${localToday()}" value="${e(createDraft.targetDate)}"></label><button class="goal-no-deadline" type="button" data-no-deadline aria-pressed="${!createDraft.targetDate}">No deadline</button></fieldset><fieldset class="goal-plan-choice"><legend>How often would you like to set money aside?</legend><div class="goal-frequency-grid">${[['weekly','Weekly'],['monthly','Monthly'],['quarterly','Quarterly'],['manual','When I can']].map(([id,label])=>`<button type="button" data-frequency="${id}" aria-pressed="${createDraft.frequency===id}">${label}</button>`).join('')}</div></fieldset><div class="goal-plan-preview is-featured" id="goal-plan-preview" aria-live="polite">${formPlanPreview(currency,parseGoalAmount(createDraft.target),parseGoalAmount(createDraft.startingAmount),createDraft.targetDate,createDraft.frequency)}</div><div class="goal-review-row"><span>${e(createDraft.name||c.suggested)}</span><strong>${e(money(parseGoalAmount(createDraft.target)||0,currency))}</strong></div><p class="goal-step-note">Your plan assumes no investment returns. Contributions are tracking records only.</p>`;
  return `<section class="goal-form-page goal-wizard">${top}<form class="goal-form goal-wizard-form" id="goal-form" novalidate>${body}<p class="goal-form-error" role="alert">${e(formError)}</p><div class="goal-form-footer"><button class="button primary" type="button" data-goal-action="wizard-next">${step===3?'Create goal':'Continue'} ${icon('arrow')}</button></div></form></section>`;
 }

 function dateInMonths(months){const d=new Date();const day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+Number(months));d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return dateOnly(d);}

 function successPage(){const g=getGoal(currentId);if(!g)return overview();const c=category(g.category),p=goalProgress(g),req=requiredContribution(g);return `<section class="goal-success-page"><span class="goal-success-art">${icon('check')}</span><h1>Your goal starts here.</h1><p>Every step brings you closer to what matters.</p><div class="goal-success-card"><span class="goal-success-icon">${icon(c.icon)}</span><div><strong>${e(g.name)}</strong><span>${e(money(p.target,g.currency))} target${g.targetDate?` · ${e(formatGoalDate(g.targetDate,{month:'short',day:'numeric',year:'numeric'}))}`:''}</span></div></div>${req!==null&&req>0?`<div class="goal-success-plan"><span>Your contribution plan</span><strong>${e(money(req,g.currency))} / ${e(freq(g.frequency).short)}</strong></div>`:''}<button type="button" class="button primary" data-goal-action="success-view">View my goal ${icon('arrow')}</button><button type="button" class="goal-success-secondary" data-goal-action="success-home">Back to Goals</button></section>`;}

 function formPlanPreview(currency,target,starting,date,frequency){
  if(!Number.isFinite(target)||target<=0)return `<span>${icon('target')}Choose a target amount to build your plan.</span>`;
  const remaining=Math.max(0,target-(Number(starting)||0));
  if(remaining<=0)return `<span>${icon('check')}You’ve already set aside enough to reach this target.</span>`;
  if(frequency==='manual')return `<span>${icon('activity')}Set aside ${e(money(remaining,currency))} when it works for you.</span>`;
  if(!date)return `<span>${icon('activity')}Add a target date to see how much to set aside each time.</span>`;
  const temporary={target,currency,targetDate:date,frequency,activities:[{delta:Number(starting)||0}]},req=requiredContribution(temporary),periods=remainingContributionPeriods(new Date(),date,frequency);
  if(date<localToday())return `<span>${icon('activity')}Choose a future target date to plan contributions.</span>`;
  if(req===null)return `<span>${icon('activity')}Adjust the target date to include a future contribution.</span>`;
  return `<span>${icon('activity')}Set aside <strong>${e(money(req,currency))}</strong> ${frequency==='weekly'?'each week':frequency==='biweekly'?'every 2 weeks':frequency==='quarterly'?'every 3 months':frequency==='yearly'?'each year':'each month'} for ${periods} contribution${periods===1?'':'s'}.</span>`;
 }

 function navigation(){return `<nav class="h-nav" aria-label="Main navigation">${nav.map(([id,i,label])=>`<button type="button" data-goal-nav="${id}" ${id==='goals'?'aria-current="page"':''}>${icon(i)}<span>${label}</span></button>`).join('')}</nav>`;}
 function draw(){
  if(disposed)return;
  const content=view==='create'||view==='edit'?formPage():view==='success'?successPage():view==='detail'?detail():overview();
  root.innerHTML=`<div class="h-app goal-app ${view==='create'?'is-creating':''}"><header class="h-header"><a class="brand" href="#home" aria-label="Ovela Home">ovela</a><span class="goal-header-context">${view==='create'?'Create a goal':''}</span></header><main class="h-main goal-main" id="main" tabindex="-1"><div id="goal-toast" class="goal-toast" role="status" aria-live="polite"></div>${content}${storageError?'<p class="goal-storage-note" role="status">Changes could not be saved in this browser.</p>':''}</main>${view==='create'?'':navigation()}</div>`;
  if(view==='create'||view==='edit')updatePlanPreview();
 }
 function setViewForRoute(next){route=next;view=next==='goals/new'?'create':next.startsWith('goals/edit/')?'edit':next.startsWith('goals/')?'detail':'overview';currentId=next.startsWith('goals/edit/')?next.split('/')[2]:view==='detail'?next.split('/')[1]:'';draw();window.scrollTo({top:0,behavior:'instant'});}

 function updatePlanPreview(){
  const form=root.querySelector('#goal-form'),preview=root.querySelector('#goal-plan-preview');if(!form||!preview)return;
  const currency=form.querySelector('#goal-currency')?.value||getGoal(currentId)?.currency||setup.currency||'USD';
  preview.innerHTML=formPlanPreview(currency,parseGoalAmount(form.querySelector('#goal-target')?.value??createDraft.target),parseGoalAmount(form.querySelector('#goal-starting')?.value??createDraft.startingAmount)||0,form.querySelector('#goal-date')?.value??createDraft.targetDate,form.querySelector('#goal-frequency')?.value||createDraft.frequency||'monthly');
 }

 function showToast(message){const output=root.querySelector('#goal-toast');if(!output)return;output.textContent=message;output.classList.add('is-visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>output.classList.remove('is-visible'),2600);}
 function renderAndNotify(){draw();}

 function showSheet(title,content,{className=''}={}){
  closeSheet(false);sheetTrigger=document.activeElement;const d=document.createElement('dialog');d.className=`dialog goal-sheet ${className}`;d.setAttribute('aria-labelledby','goal-sheet-title');d.innerHTML=`<button class="goal-sheet-close" type="button" data-goal-action="close-sheet" aria-label="Close">${icon('close')}</button><div class="goal-sheet-handle" aria-hidden="true"></div><h2 id="goal-sheet-title">${e(title)}</h2><div class="goal-sheet-content">${content}</div>`;document.body.append(d);sheet=d;document.documentElement.classList.add('sheet-open');d.addEventListener('click',handleClick);d.addEventListener('submit',handleSubmit);d.addEventListener('input',handleInput);d.addEventListener('change',handleChange);d.addEventListener('close',()=>{if(sheet===d){sheet=null;d.remove();document.documentElement.classList.toggle('sheet-open',Boolean(document.querySelector('dialog[open]')));if(sheetTrigger?.isConnected)sheetTrigger.focus({preventScroll:true});}});d.addEventListener('click',event=>{if(event.target===d){const box=d.getBoundingClientRect();if(event.clientY<box.top||event.clientY>box.bottom||event.clientX<box.left||event.clientX>box.right)d.close();}});d.showModal();return d;
 }
 function closeSheet(restoreFocus=true){const d=sheet;if(!d)return;sheet=null;if(d.open)d.close();d.remove();document.documentElement.classList.toggle('sheet-open',Boolean(document.querySelector('dialog[open]')));if(restoreFocus&&sheetTrigger?.isConnected)sheetTrigger.focus({preventScroll:true});}
 function optionsSheet(){
  const g=getGoal(currentId);if(!g)return;
  const resume=g.status==='paused',complete=g.status==='completed';
  showSheet('Manage goal',`<div class="goal-options-list"><button type="button" data-goal-action="edit">${icon('activity')}<span>Edit goal<small>Change the target, date or frequency</small></span>${icon('arrow')}</button><button type="button" data-goal-action="toggle-pause">${icon(resume?'grow':'activity')}<span>${resume?'Resume goal':'Pause goal'}<small>${resume?'Continue your plan':'Hide it from active goals'}</small></span>${icon('arrow')}</button><button type="button" data-goal-action="mark-complete">${icon('check')}<span>${complete?'Continue tracking':'Mark as complete'}<small>${complete?'Move it back to active goals':'Keep this goal in completed goals'}</small></span>${icon('arrow')}</button><button type="button" data-goal-action="archive">${icon('layers')}<span>Archive goal<small>Move it out of your active list</small></span>${icon('arrow')}</button><button class="is-destructive" type="button" data-goal-action="delete">${icon('close')}<span>Delete goal<small>Remove this goal and its activity history</small></span>${icon('arrow')}</button></div>`);
 }

 function confirmAction(title,copy,action,label,activityId=''){showSheet(title,`<p class="goal-confirm-copy">${e(copy)}</p><div class="goal-sheet-actions"><button class="button secondary" type="button" data-goal-action="close-sheet">Keep goal</button><button class="button primary goal-danger-button" type="button" data-confirm-goal="${action}" data-goal-id="${e(currentId)}" data-activity-id="${e(activityId)}">${e(label)}</button></div>`);}

 function updateSheet(){
  const g=getGoal(currentId);if(!g)return;
  const today=localToday(),balance=goalBalance(g);
  showSheet('Update progress',`<p class="goal-sheet-intro">Record money you’ve already set aside. This won’t transfer funds or change your portfolio.</p><form class="goal-sheet-form" id="goal-progress-form" data-goal-id="${e(g.id)}"><fieldset class="goal-type-select"><legend>What would you like to record?</legend><div>${[['contribution','Contribution'],['reduction','Reduction'],['correction','Correct total']].map(([id,label])=>`<button type="button" data-progress-type="${id}" aria-pressed="${id==='contribution'}">${label}</button>`).join('')}</div></fieldset><label class="goal-field"><span id="goal-progress-amount-label">Contribution amount</span><div class="goal-amount-input"><span>${e(currencyOptions.find(x=>x[0]===g.currency)?.[1]||g.currency)}</span><input id="goal-progress-amount" type="number" inputmode="decimal" min="0.01" step="0.01" required placeholder="0.00"></div></label><p class="goal-field-hint" id="goal-progress-hint">Amount set aside now: ${e(money(balance,g.currency))}</p><label class="goal-field"><span>Date</span><input type="date" name="date" value="${today}" max="${today}" required></label><label class="goal-field"><span>Note <small>Optional</small></span><input type="text" name="note" maxlength="120" placeholder="Add a short note"></label><p class="goal-form-error" id="goal-sheet-error" role="alert"></p><div class="goal-sheet-actions"><button class="button primary" type="submit">Record contribution</button></div></form>`);
 }

 function activityEditSheet(activity){
  const g=getGoal(currentId);if(!g)return;
  editActivityId=activity.id;const kind=activity.type,label=kind==='contribution'?'Contribution amount':kind==='reduction'?'Reduction amount':'Correction amount';
  showSheet('Edit activity',`<form class="goal-sheet-form" id="goal-activity-edit-form" data-goal-id="${e(g.id)}" data-activity-id="${e(activity.id)}"><label class="goal-field"><span>${label}</span><div class="goal-amount-input"><span>${e(currencyOptions.find(x=>x[0]===g.currency)?.[1]||g.currency)}</span><input name="amount" type="number" inputmode="decimal" min="0.01" step="0.01" value="${Math.abs(activity.delta)}" required></div></label><label class="goal-field"><span>Date</span><input name="date" type="date" value="${e(activity.date)}" max="${localToday()}" required></label><label class="goal-field"><span>Note <small>Optional</small></span><input name="note" maxlength="120" value="${e(activity.note||'')}"></label><p class="goal-sheet-intro">Editing this entry recalculates your amount set aside.</p><p class="goal-form-error" id="goal-sheet-error" role="alert"></p><div class="goal-sheet-actions"><button class="button secondary" type="button" data-goal-action="close-sheet">Cancel</button><button class="button primary" type="submit">Save changes</button></div></form>`);
 }

 function showCompletion(g){
  const p=goalProgress(g),c=category(g.category);
  showSheet('You made it.',`<div class="goal-completion"><img src="/public/prototypes/welcome/assets/star.png" width="180" height="180" alt="" class="goal-completion-star"><span class="goal-overline">${e(c.name.toUpperCase())}</span><p>You’ve reached your financial goal.</p><strong>${e(g.name)}</strong><div><span>Target amount</span><b>${e(money(p.target,g.currency))}</b></div><div><span>Final amount recorded</span><b>${e(money(p.amount,g.currency))}</b></div><div><span>Date reached</span><b>${e(formatGoalDate(localToday()))}</b></div><div class="goal-sheet-actions"><button class="button secondary" type="button" data-goal-action="close-sheet">Keep tracking</button><button class="button primary" type="button" data-goal-action="mark-complete">Mark as complete</button></div></div>`,{className:'is-completion'});
 }

 function createOrEdit(form){
  if(saving)return;saving=true;
  const editing=view==='edit',existing=editing?getGoal(currentId):null,name=(form.querySelector('#goal-name')?.value||createDraft.name||category(selectedCategory).suggested).trim(),target=parseGoalAmount(form.querySelector('#goal-target')?.value??createDraft.target),currency=form.querySelector('#goal-currency')?.value||createDraft.currency||existing?.currency||setup.currency||'USD',starting=editing?0:parseGoalAmount(form.querySelector('#goal-starting')?.value??createDraft.startingAmount??0),targetDate=form.querySelector('#goal-date')?.value??createDraft.targetDate??'',frequency=form.querySelector('#goal-frequency')?.value||createDraft.frequency||'monthly';
  let error='';
  if(!name)error='Give your goal a name.';
  else if(!Number.isFinite(target)||target<=0||target>1e12)error='Enter a target amount greater than zero.';
  else if(!Number.isFinite(starting)||starting<0||starting>target*100)error='Enter a valid amount already set aside.';
  else if(targetDate&&!safeDate(targetDate))error='Choose a valid target date.';
  else if(targetDate<localToday())error='Choose today or a future date.';
  else if(!editing&&goals.filter(g=>g.status!=='archived').length>=80)error='You’ve reached the limit of 80 goals.';
  if(error){saving=false;const targetError=root.querySelector('.goal-form-error');if(targetError)targetError.textContent=error;return;}
  if(editing&&existing){existing.name=name;existing.target=target;existing.targetDate=targetDate;existing.frequency=frequency;existing.category=selectedCategory;existing.updatedAt=new Date().toISOString();}
  else{
   const goal=createGoal({name,target,currency,category:selectedCategory,startingAmount:starting,targetDate,frequency});
   if(!goal){saving=false;const targetError=root.querySelector('.goal-form-error');if(targetError)targetError.textContent='Check the goal details and try again.';return;}
    goals.push(goal);persist();saving=false;navigate(`goals/${goal.id}`,'goalCreated',true);return;
  }
  persist();saving=false;navigate(`goals/${existing.id}`,null,true);
 }

 function addProgress(form){
  if(saving)return;saving=true;
  const g=getGoal(form.dataset.goalId);if(!g){saving=false;return;}
  const kind=form.querySelector('[data-progress-type][aria-pressed="true"]')?.dataset.progressType||'contribution',field=form.querySelector('#goal-progress-amount'),date=form.querySelector('[name=date]')?.value||'',note=form.querySelector('[name=note]')?.value.trim().slice(0,120)||'',value=Number(field?.value),current=goalBalance(g);
  let delta=kind==='correction'?value-current:kind==='reduction'?-value:value,error='';
  if(!Number.isFinite(value)||value<0||kind!=='correction'&&value===0)error='Enter an amount greater than zero.';
  else if(kind==='correction'&&value===current)error='The total is already at that amount.';
  else if(kind==='reduction'&&value>current)error='A reduction can’t be greater than the amount set aside.';
  else if(!safeDate(date)||date>localToday())error='Choose a valid date today or earlier.';
  if(error){saving=false;const el=form.querySelector('#goal-sheet-error');if(el)el.textContent=error;return;}
  const previous=current;
  g.activities.push({id:randomId(),type:kind,amount:Math.abs(delta),delta,date,note});g.updatedAt=new Date().toISOString();
  const milestones=newlyReachedMilestones(g,previous,goalBalance(g));g.milestones=[...new Set([...g.milestones,...milestones])];
  const completion=milestones.includes(100)&&!g.completionCelebratedAt;
  if(completion)g.completionCelebratedAt=new Date().toISOString();
  persist();saving=false;closeSheet(false);draw();
  if(completion){showCompletion(g);return;}
  const milestone=[...milestones].reverse().find(n=>n<100);if(milestone)showToast(milestone===50?'You’ve reached the halfway point.':`You’re ${milestone}% of the way there.`);else showToast(kind==='reduction'?'Progress updated.':'Contribution recorded.');
 }

 function editActivity(form){
  if(saving)return;saving=true;const g=getGoal(form.dataset.goalId),a=g?.activities.find(x=>x.id===form.dataset.activityId);if(!g||!a){saving=false;return;}
  const amount=Number(form.querySelector('[name=amount]')?.value),date=form.querySelector('[name=date]')?.value||'',note=form.querySelector('[name=note]')?.value.trim().slice(0,120)||'';
  let error='';if(!Number.isFinite(amount)||amount<=0)error='Enter an amount greater than zero.';else if(!safeDate(date)||date>localToday())error='Choose a valid date today or earlier.';
  if(error){saving=false;const el=form.querySelector('#goal-sheet-error');if(el)el.textContent=error;return;}
  const old=goalBalance(g);a.amount=amount;a.delta=Math.sign(a.delta)*amount;a.date=date;a.note=note;g.updatedAt=new Date().toISOString();
  const achieved=newlyReachedMilestones(g,old,goalBalance(g));g.milestones=[...new Set([...g.milestones,...achieved])];const completion=achieved.includes(100)&&!g.completionCelebratedAt;if(completion)g.completionCelebratedAt=new Date().toISOString();
  persist();saving=false;closeSheet(false);draw();if(completion)showCompletion(g);else showToast('Activity updated.');
 }

 function removeActivity(id){
  const g=getGoal(currentId),a=g?.activities.find(x=>x.id===id);if(!g||!a)return;
  confirmAction('Remove this entry?',`This ${a.type} will be removed and your goal progress recalculated.`, 'remove-activity','Remove entry',id);
 }

 function applyManagement(action,id=currentId,activityId=''){
  const g=getGoal(id);if(!g)return;
  if(action==='toggle-pause'){g.status=g.status==='paused'?'active':'paused';g.updatedAt=new Date().toISOString();persist();closeSheet(false);draw();showToast(g.status==='paused'?'Goal paused.':'Goal resumed.');return;}
  if(action==='mark-complete'){g.status=g.status==='completed'?'active':'completed';g.completedAt=g.status==='completed'?new Date().toISOString():'';g.updatedAt=new Date().toISOString();persist();closeSheet(false);draw();showToast(g.status==='completed'?'Goal marked complete.':'Goal is active again.');return;}
  if(action==='archive'){g.status='archived';g.archivedAt=new Date().toISOString();g.updatedAt=g.archivedAt;persist();closeSheet(false);navigate('goals',null,true);showToast('Goal archived.');return;}
  if(action==='delete'){goals=goals.filter(x=>x.id!==id);persist();closeSheet(false);navigate('goals',null,true);return;}
  if(action==='remove-activity'){
   if(activityId){g.activities=g.activities.filter(a=>a.id!==activityId);g.updatedAt=new Date().toISOString();persist();closeSheet(false);draw();showToast('Entry removed.');}
  }
 }

 function handleClick(event){
  const navButton=event.target.closest('[data-goal-nav]');if(navButton){navigate(navButton.dataset.goalNav);return;}
  const open=event.target.closest('[data-goal-open]');if(open){navigate(`goals/${open.dataset.goalOpen}`);return;}
  const startCategory=event.target.closest('[data-start-category]');if(startCategory){selectedCategory=startCategory.dataset.startCategory;createDraft={...createDraft,name:category(selectedCategory).suggested};createStep=1;navigate('goals/new',{goalCategory:selectedCategory});return;}
  const categoryButton=event.target.closest('[data-goal-category]');if(categoryButton){const previous=category(selectedCategory);selectedCategory=categoryButton.dataset.goalCategory;if(view!=='edit'&&(createDraft.name===previous.suggested||!createDraft.name))createDraft.name=category(selectedCategory).suggested;root.querySelectorAll('[data-goal-category]').forEach(b=>{const chosen=b.dataset.goalCategory===selectedCategory;b.classList.toggle('is-selected',chosen);b.setAttribute('aria-pressed',String(chosen));});const nameField=root.querySelector('#goal-name');if(nameField&&view!=='edit')nameField.value=createDraft.name;updatePlanPreview();return;}
  const typeButton=event.target.closest('[data-progress-type]');if(typeButton){const form=typeButton.closest('form');form.querySelectorAll('[data-progress-type]').forEach(b=>b.setAttribute('aria-pressed',String(b===typeButton)));const kind=typeButton.dataset.progressType;form.querySelector('#goal-progress-amount-label').textContent=kind==='correction'?'New amount set aside':kind==='reduction'?'Reduction amount':'Contribution amount';form.querySelector('.goal-sheet-actions .button.primary').textContent=kind==='correction'?'Save corrected amount':kind==='reduction'?'Record reduction':'Record contribution';form.querySelector('#goal-progress-amount').min=kind==='correction'?'0':'0.01';form.querySelector('#goal-progress-amount').value='';return;}
  const act=event.target.closest('[data-goal-action]')?.dataset.goalAction;
  if(act==='create'){saving=false;selectedCategory='other';createStep=1;createDraft={name:'',target:'',currency:setup.currency||'USD',startingAmount:'0',targetDate:'',frequency:'monthly'};formError='';navigate('goals/new',{goalCategory:'other'});return;}
  if(act==='wizard-back'){if(createStep>1){createStep--;formError='';draw();return;}navigate('goals');return;}
  if(act==='wizard-next'){const form=root.querySelector('#goal-form');if(!form)return;captureDraft(form);formError='';if(createStep===1&&!createDraft.name.trim())formError='Give your goal a name to continue.';else if(createStep===2&&(!Number.isFinite(parseGoalAmount(createDraft.target))||parseGoalAmount(createDraft.target)<=0))formError='Enter a target amount greater than zero.';else if(createStep===2&&parseGoalAmount(createDraft.startingAmount)<0)formError='Enter a valid amount already set aside.';else if(createStep===2&&parseGoalAmount(createDraft.startingAmount)>parseGoalAmount(createDraft.target)*100)formError='That starting amount is too large for this target.';else if(createStep===3){if(createDraft.targetDate&&(!safeDate(createDraft.targetDate)||createDraft.targetDate<localToday()))formError='Choose today or a future date.';else{createOrEdit(form);return;}}if(!formError){createStep=Math.min(3,createStep+1);draw();}else{const error=root.querySelector('.goal-form-error');if(error)error.textContent=formError;}return;}
  if(act==='currency'){showSheet('Choose currency',`<div class="goal-currency-options">${currencyOptions.map(([code,sym,name])=>`<button type="button" data-goal-currency="${e(code)}" aria-pressed="${createDraft.currency===code}"><span>${e(sym)}</span><strong>${e(name)}</strong><small>${e(code)}</small>${icon('check')}</button>`).join('')}</div>`);return;}
  if(act==='success-view'){navigate(`goals/${currentId}`,null,true);return;}
  if(act==='success-home'){navigate('goals',null,true);return;}
  if(act==='back'){if(view==='detail'){navigate('goals');return;}navigate('goals');return;}
  if(act==='more'){optionsSheet();return;}
  if(act==='update'){updateSheet();return;}
  if(act==='edit'){closeSheet(false);navigate(`goals/edit/${currentId}`);return;}
  if(act==='edit-activity'){const g=getGoal(currentId),a=g?.activities.find(x=>x.id===event.target.closest('[data-activity]')?.dataset.activity);if(a)activityEditSheet(a);return;}
  if(act==='remove-activity'){const aId=event.target.closest('[data-activity]')?.dataset.activity;removeActivity(aId);return;}
  if(act==='toggle-pause'||act==='mark-complete'){applyManagement(act);return;}
  if(act==='archive'){closeSheet(false);confirmAction('Archive this goal?','You can find it in Archived goals and restore it later.','archive','Archive goal');return;}
  if(act==='delete'){closeSheet(false);confirmAction('Delete this goal?','This removes the goal and its activity history. Your wallet and portfolio data won’t be changed.','delete','Delete goal');return;}
  if(act==='close-sheet'){closeSheet();return;}
  if(act==='grow'){closeSheet(false);navigate('grow');return;}
  if(act==='plan-growth'){
   const g=getGoal(currentId);if(!g)return;const p=goalProgress(g),months=monthsUntil(g.targetDate);navigate('grow',{goalPlan:{amount:p.amount>0?p.amount:p.remaining,months,annualRate:0,currency:g.currency,goalId:g.id}});return;
  }
  const currencyOption=event.target.closest('[data-goal-currency]');if(currencyOption){createDraft.currency=currencyOption.dataset.goalCurrency;closeSheet(false);draw();return;}
  const duration=event.target.closest('[data-deadline-months]');if(duration){createDraft.targetDate=dateInMonths(Number(duration.dataset.deadlineMonths));root.querySelectorAll('[data-deadline-months]').forEach(b=>b.setAttribute('aria-pressed',String(b===duration)));root.querySelector('[data-no-deadline]')?.setAttribute('aria-pressed','false');const date=root.querySelector('#goal-date');if(date)date.value=createDraft.targetDate;updatePlanPreview();return;}
  const noDeadline=event.target.closest('[data-no-deadline]');if(noDeadline){createDraft.targetDate='';root.querySelectorAll('[data-deadline-months]').forEach(b=>b.setAttribute('aria-pressed','false'));noDeadline.setAttribute('aria-pressed','true');const date=root.querySelector('#goal-date');if(date)date.value='';updatePlanPreview();return;}
  const frequencyOption=event.target.closest('[data-frequency]');if(frequencyOption){createDraft.frequency=frequencyOption.dataset.frequency;root.querySelectorAll('[data-frequency]').forEach(b=>b.setAttribute('aria-pressed',String(b===frequencyOption)));updatePlanPreview();return;}
  const confirm=event.target.closest('[data-confirm-goal]');if(confirm){applyManagement(confirm.dataset.confirmGoal,confirm.dataset.goalId,confirm.dataset.activityId);}
 }

 function handleSubmit(event){
  if(event.target.id==='goal-form'){event.preventDefault();if(view==='create'){captureDraft(event.target);if(createStep<3){formError='Complete this step to continue.';draw();}else createOrEdit(event.target);}else createOrEdit(event.target);return;}
  if(event.target.id==='goal-progress-form'){event.preventDefault();addProgress(event.target);return;}
  if(event.target.id==='goal-activity-edit-form'){event.preventDefault();editActivity(event.target);}
 }
 function captureDraft(form){for(const [key,id] of [['name','goal-name'],['target','goal-target'],['currency','goal-currency'],['startingAmount','goal-starting'],['targetDate','goal-date'],['frequency','goal-frequency']]){const field=form.querySelector('#'+id);if(field)createDraft[key]=field.value;}if(!createDraft.name)createDraft.name=category(selectedCategory).suggested;}
 function handleInput(event){if(event.target.closest('#goal-form')){captureDraft(event.target.closest('#goal-form'));updatePlanPreview();}}
 function handleChange(event){if(event.target.closest('#goal-form')){if(['goal-target','goal-starting'].includes(event.target.id))event.target.value=formatGoalAmountInput(event.target.value);captureDraft(event.target.closest('#goal-form'));updatePlanPreview();}}

 root.addEventListener('click',handleClick);root.addEventListener('submit',handleSubmit);root.addEventListener('input',handleInput);root.addEventListener('change',handleChange);
 draw();
 if(view==='detail'&&!getGoal(currentId))setViewForRoute('goals');
 return()=>{disposed=true;clearTimeout(toastTimer);closeSheet(false);root.removeEventListener('click',handleClick);root.removeEventListener('submit',handleSubmit);root.removeEventListener('input',handleInput);root.removeEventListener('change',handleChange);};
}
