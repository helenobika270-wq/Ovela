import {currencyOptions} from './asset-onboarding.js';

export const GOALS_KEY='ovela.goals.v1';
export const GOAL_CATEGORIES=[
 {id:'emergency',name:'Emergency fund',icon:'shield',tone:'lavender',suggested:'Emergency fund',description:'Build a little more peace of mind.'},
 {id:'home',name:'Buy a home',icon:'home',tone:'blue',suggested:'My new home',description:'Plan for a place of your own.'},
 {id:'travel',name:'Travel',icon:'globe',tone:'sand',suggested:'Dream vacation',description:'Make room for your next trip.'},
 {id:'education',name:'Education',icon:'layers',tone:'lavender',suggested:'Education fund',description:'Invest in what comes next.'},
 {id:'vehicle',name:'Buy a car',icon:'activity',tone:'blue',suggested:'My new car',description:'Set a target for the road ahead.'},
 {id:'wealth',name:'Build wealth',icon:'grow',tone:'lavender',suggested:'Build wealth',description:'Work towards long-term plans.'},
 {id:'retirement',name:'Retirement',icon:'target',tone:'sand',suggested:'Retirement fund',description:'Prepare for the future you want.'},
 {id:'other',name:'Custom goal',icon:'plus',tone:'neutral',suggested:'My goal',description:'Create a goal that is yours.'}
];
export const GOAL_FREQUENCIES=[
 {id:'weekly',label:'Weekly',short:'week'},
 {id:'biweekly',label:'Every 2 weeks',short:'2 weeks'},
 {id:'monthly',label:'Monthly',short:'month'},
 {id:'quarterly',label:'Every 3 months',short:'3 months'},
 {id:'yearly',label:'Yearly',short:'year'},
 {id:'manual',label:'When I can',short:'time you set aside money'}
];

const validStatuses=new Set(['active','paused','completed','archived']);
const validTypes=new Set(['contribution','reduction','correction']);
const validFrequencies=new Set(GOAL_FREQUENCIES.map(x=>x.id));
const id=()=>globalThis.crypto?.randomUUID?.()||`g-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`;
const finiteAmount=n=>Number.isFinite(Number(n))&&Number(n)>=0?Number(n):0;
export function parseGoalAmount(value){
 const text=String(value??'').trim();
 if(!text||!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,2})?$|^\.\d{1,2}$/.test(text))return NaN;
 const amount=Number(text.replaceAll(',',''));
 return Number.isFinite(amount)?amount:NaN;
}
export function formatGoalAmountInput(value){
 const amount=parseGoalAmount(value);
 if(!Number.isFinite(amount))return String(value??'');
 return new Intl.NumberFormat(undefined,{useGrouping:true,minimumFractionDigits:0,maximumFractionDigits:2}).format(amount);
}
const validDate=s=>{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(`${s}T12:00:00`);return !Number.isNaN(d.getTime())&&d.getFullYear()===Number(s.slice(0,4))&&d.getMonth()+1===Number(s.slice(5,7))&&d.getDate()===Number(s.slice(8,10));};

export function goalBalance(goal){
 return (goal?.activities||[]).reduce((sum,item)=>sum+Number(item.delta||0),0);
}

export function normalizeGoal(raw){
 if(!raw||typeof raw!=='object'||typeof raw.name!=='string')return null;
 const legacyTarget=finiteAmount(raw.target??raw.amount);
 if(legacyTarget<=0)return null;
 const activities=Array.isArray(raw.activities)?raw.activities.filter(a=>a&&validTypes.has(a.type)&&Number.isFinite(Number(a.delta))&&Number(a.delta)!==0&&validDate(a.date)).slice(-500).map(a=>({id:typeof a.id==='string'?a.id:id(),type:a.type,delta:Number(a.delta),amount:Math.abs(Number(a.delta)),date:a.date,note:typeof a.note==='string'?a.note.slice(0,120):''})):[];
 const status=validStatuses.has(raw.status)?raw.status:'active';
 const saved=goalBalance({activities});
 return {
  id:typeof raw.id==='string'&&raw.id.length<80?raw.id:id(),
  name:raw.name.trim().slice(0,60)||'Untitled goal',
  category:GOAL_CATEGORIES.some(x=>x.id===raw.category)?raw.category:'other',
  target:legacyTarget,
  currency:currencyOptions.some(x=>x[0]===raw.currency)?raw.currency:'USD',
  targetDate:validDate(raw.targetDate)?raw.targetDate:'',
  frequency:validFrequencies.has(raw.frequency)?raw.frequency:'monthly',
  activities,
  status,
  createdAt:Number.isFinite(Date.parse(raw.createdAt))?new Date(raw.createdAt).toISOString():new Date().toISOString(),
  updatedAt:Number.isFinite(Date.parse(raw.updatedAt))?new Date(raw.updatedAt).toISOString():new Date().toISOString(),
  milestones:Array.isArray(raw.milestones)?[25,50,75,100].filter(n=>raw.milestones.includes(n)):[25,50,75,100].filter(n=>legacyTarget>0&&saved/legacyTarget*100>=n),
  completionCelebratedAt:typeof raw.completionCelebratedAt==='string'?raw.completionCelebratedAt:'',
  completedAt:typeof raw.completedAt==='string'?raw.completedAt:'',
  archivedAt:typeof raw.archivedAt==='string'?raw.archivedAt:''
 };
}

export function readGoals(storage){
 try{const value=JSON.parse(storage?.getItem(GOALS_KEY)||'[]');return Array.isArray(value)?value.map(normalizeGoal).filter(Boolean).slice(0,80):[];}catch{return [];}
}

export function saveGoals(storage,goals){
 try{storage?.setItem(GOALS_KEY,JSON.stringify(goals.map(normalizeGoal).filter(Boolean).slice(0,80)));return Boolean(storage);}catch{return false;}
}

export function createGoal(input,{now=new Date()}={}){
 const name=String(input?.name||'').trim().slice(0,60),target=Number(input?.target),currency=String(input?.currency||'USD'),category=String(input?.category||'other');
 if(!name||!Number.isFinite(target)||target<=0||target>1e12||!currencyOptions.some(x=>x[0]===currency)||!GOAL_CATEGORIES.some(x=>x.id===category))return null;
 const amount=Number(input?.startingAmount||0);
 if(!Number.isFinite(amount)||amount<0||amount>target*100)return null;
 const targetDate=input?.targetDate||'';
 if(targetDate&&!validDate(targetDate))return null;
 const frequency=validFrequencies.has(input?.frequency)?input.frequency:'monthly';
 const createdAt=now.toISOString(),today=createdAt.slice(0,10);
 const activities=amount>0?[{id:id(),type:'contribution',delta:amount,amount,date:today,note:'Starting amount'}]:[];
 const goal={id:id(),name,category,target,currency,targetDate,frequency,activities,status:'active',createdAt,updatedAt:createdAt,milestones:[25,50,75,100].filter(n=>target>0&&amount/target*100>=n),completionCelebratedAt:'',completedAt:'',archivedAt:''};
 return normalizeGoal(goal);
}

export function goalProgress(goal){
 const amount=goalBalance(goal),target=finiteAmount(goal?.target);
 if(target<=0)return {amount,target,remaining:0,percent:0,visualPercent:0};
 const remaining=Math.max(0,target-amount),percent=amount/target*100;
 return {amount,target,remaining,percent,visualPercent:Math.min(100,Math.max(0,percent))};
}

function addCalendarStep(date,frequency,anchorDay=date.getDate()){
 const next=new Date(date.getTime());
 if(frequency==='weekly')next.setDate(next.getDate()+7);
 else if(frequency==='biweekly')next.setDate(next.getDate()+14);
 else if(frequency==='monthly'||frequency==='quarterly'||frequency==='yearly'){
  const months=frequency==='monthly'?1:frequency==='quarterly'?3:12;
  next.setDate(1);next.setMonth(next.getMonth()+months);
  const maxDay=new Date(next.getFullYear(),next.getMonth()+1,0).getDate();next.setDate(Math.min(anchorDay,maxDay));
 }
 return next;
}

export function remainingContributionPeriods(fromDate,targetDate,frequency){
 if(!validDate(targetDate)||!validFrequencies.has(frequency)||frequency==='manual')return null;
 const start=new Date(fromDate);if(Number.isNaN(start.getTime()))return null;
 start.setHours(12,0,0,0);
 const end=new Date(`${targetDate}T12:00:00`);
 if(end<=start)return 0;
 let cursor=new Date(start),periods=0;const anchorDay=start.getDate();
 for(let i=0;i<1200;i++){
  cursor=addCalendarStep(cursor,frequency,anchorDay);
  if(cursor>end)break;
  periods++;
 }
 return periods;
}

export function requiredContribution(goal,{fromDate=new Date()}={}){
 const {remaining}=goalProgress(goal);
 if(remaining<=0)return 0;
 const periods=remainingContributionPeriods(fromDate,goal?.targetDate,goal?.frequency);
 return periods===null||periods===0?null:remaining/periods;
}

export function formatGoalMoney(value,currency='USD',{maximumFractionDigits=2}={}){
 if(!Number.isFinite(Number(value)))return '—';
 try{return new Intl.NumberFormat(undefined,{style:'currency',currency,maximumFractionDigits,minimumFractionDigits:Math.min(maximumFractionDigits,2)}).format(Number(value));}catch{return `${currency} ${Number(value).toFixed(maximumFractionDigits)}`;}
}

export function newlyReachedMilestones(goal,previousAmount,nextAmount){
 const target=Number(goal?.target);if(!Number.isFinite(target)||target<=0)return [];
 const prior=Number(previousAmount)||0,next=Number(nextAmount)||0,seen=new Set(goal?.milestones||[]);
 return [25,50,75,100].filter(mark=>!seen.has(mark)&&prior/target*100<mark&&next/target*100>=mark);
}

export function dateOnly(value){
 const date=value instanceof Date?value:new Date(value);
 if(Number.isNaN(date.getTime()))return '';
 const local=new Date(date.getTime());return `${local.getFullYear()}-${String(local.getMonth()+1).padStart(2,'0')}-${String(local.getDate()).padStart(2,'0')}`;
}

export function formatGoalDate(value,options={month:'short',day:'numeric',year:'numeric'}){
 if(!validDate(value))return '';
 return new Intl.DateTimeFormat(undefined,options).format(new Date(`${value}T12:00:00`));
}
