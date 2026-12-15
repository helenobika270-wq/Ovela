import test from 'node:test';
import assert from 'node:assert/strict';
import {GOALS_KEY,createGoal,goalBalance,goalProgress,remainingContributionPeriods,requiredContribution,readGoals,saveGoals,newlyReachedMilestones,parseGoalAmount,formatGoalAmountInput} from '../src/goals-model.js';

function memoryStorage(seed={}){const values=new Map(Object.entries(seed));return {getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,String(v)),values};}
const base={name:'Emergency fund',target:1000,currency:'USD',category:'emergency',frequency:'monthly',targetDate:'2027-06-30'};

test('creates a wallet-independent goal with a starting amount recorded only as an activity',()=>{
 const goal=createGoal({...base,startingAmount:150},{now:new Date('2026-12-14T12:00:00Z')});assert.ok(goal);assert.equal(goalBalance(goal),150);assert.equal(goal.target,1000);assert.equal(goal.status,'active');assert.equal(goal.activities[0].type,'contribution');
});

test('calendar contribution periods preserve end-of-month schedule and frequency',()=>{
 assert.equal(remainingContributionPeriods(new Date(2027,0,31,12),'2027-03-31','monthly'),2);
 assert.equal(remainingContributionPeriods(new Date(2027,0,1,12),'2027-01-15','weekly'),2);
 assert.equal(remainingContributionPeriods(new Date(2027,0,1,12),'2027-02-01','biweekly'),2);
});

test('required contributions use remaining amount and never go negative',()=>{
 const goal=createGoal({...base,startingAmount:400},{now:new Date('2026-12-14T12:00:00Z')});assert.ok(requiredContribution(goal,{fromDate:new Date('2027-01-01T12:00:00Z')})>0);
 const funded={...goal,activities:[...goal.activities,{id:'x',type:'contribution',amount:1000,delta:1000,date:'2026-12-14',note:''}]};assert.equal(goalProgress(funded).remaining,0);assert.equal(requiredContribution(funded),0);
});

test('progress caps the bar at 100% while retaining overfunded actual amount',()=>{
 const goal=createGoal({...base,target:100,startingAmount:0});goal.activities=[{id:'one',type:'contribution',amount:140,delta:140,date:'2026-12-14',note:''}];const result=goalProgress(goal);assert.equal(result.amount,140);assert.equal(result.percent,140);assert.equal(result.visualPercent,100);assert.equal(result.remaining,0);
});

test('activity ledger persists and totals corrections and reductions accurately',()=>{
 const store=memoryStorage(),goal=createGoal({...base,startingAmount:200});goal.activities.push({id:'two',type:'reduction',amount:30,delta:-30,date:'2026-12-14',note:'Used for rent'},{id:'three',type:'correction',amount:10,delta:10,date:'2026-12-14',note:'Correction'});assert.equal(goalBalance(goal),180);assert.equal(saveGoals(store,[goal]),true);assert.equal(store.getItem(GOALS_KEY)!==null,true);assert.equal(goalBalance(readGoals(store)[0]),180);
});

test('milestones fire once when progress crosses a threshold',()=>{
 const goal=createGoal({...base,target:100});assert.deepEqual(newlyReachedMilestones(goal,20,80),[25,50,75]);goal.milestones=[25,50,75];assert.deepEqual(newlyReachedMilestones(goal,80,110),[100]);assert.deepEqual(newlyReachedMilestones({...goal,milestones:[25,50,75,100]},80,120),[]);
});

test('invalid targets, dates, currencies and activity records do not become goals',()=>{
 assert.equal(createGoal({...base,target:0}),null);assert.equal(createGoal({...base,currency:'XYZ'}),null);assert.equal(createGoal({...base,targetDate:'2027-02-31'}),null);
});

test('goal amount input parses valid grouped decimals and formats large values',()=>{
 assert.equal(parseGoalAmount('1,234,567.89'),1234567.89);
 assert.equal(parseGoalAmount('5000'),5000);
 assert.ok(Number.isNaN(parseGoalAmount('12,34')));
 assert.ok(Number.isNaN(parseGoalAmount('1.234')));
 assert.equal(parseGoalAmount(''),NaN);
 assert.equal(parseGoalAmount(formatGoalAmountInput('1234567.8')),1234567.8);
});
