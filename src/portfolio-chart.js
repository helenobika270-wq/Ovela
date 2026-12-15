import {escapeHTML as e} from './model.js';
// Integration boundary: only a complete valuation in the selected currency is shown.
// No persisted demo values, estimates, inferred exchange rates or history are used.
export function portfolioView(setup,data){
 const empty=!setup.wallet&&!setup.address&&!setup.holdings.length&&!data;
 const valid=data?.status==='ready'&&data.currency===setup.currency&&data.complete===true&&Number.isFinite(data.total)&&data.total>=0&&Number.isFinite(data.asOf)&&data.asOf>0&&data.asOf<=Date.now()+60000;
 const history=valid&&Array.isArray(data.history)?data.history.filter(p=>Number.isFinite(p.time)&&p.time>=0&&Number.isFinite(p.value)&&p.value>=0&&p.time<=data.asOf).sort((a,b)=>a.time-b.time).filter((p,i,a)=>!i||p.time!==a[i-1].time):[];
 return {empty:empty||(valid&&data.empty===true&&data.total===0),status:valid?'ready':empty?'empty':data?.status==='loading'?'loading':'unavailable',total:valid?data.total:empty?0:null,history,asOf:valid?data.asOf:null};
}
export const formatBalance=(value,currency)=>new Intl.NumberFormat(undefined,{style:'currency',currency,minimumFractionDigits:2,maximumFractionDigits:2}).format(value);
export function chartPoints(view,period){const durations={'1D':1,'1W':7,'1M':30,'3M':90,'1Y':365};const cutoff=period==='All'?-Infinity:(view.asOf||Date.now())-durations[period]*86400000;return view.history.filter(p=>p.time>=cutoff);}
export function chartMarkup(view,period,currency,hidden){
 if(hidden)return '<div class="h-chart-empty">Balance hidden</div>';
 const points=chartPoints(view,period),zeroReference=view.empty&&points.length<2;
 if(!zeroReference&&points.length<2)return `<div class="h-chart-empty">${view.status==='loading'?'Updating your portfolio…':'Your performance will appear as data becomes available.'}</div>`;
 const width=340,height=100,pad=8;let coordinates;
 if(zeroReference)coordinates=[[pad,70],[width-pad,70]];
 else {const low=Math.min(...points.map(p=>p.value)),high=Math.max(...points.map(p=>p.value)),range=high-low||1,start=points[0].time,end=points.at(-1).time;coordinates=points.map(p=>[pad+(p.time-start)/(end-start)*(width-pad*2),high===low?50:height-pad-(p.value-low)/range*(height-pad*2)]);}
 const line=coordinates.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+','+y.toFixed(2)).join(' ');
 const area=line+` L${coordinates.at(-1)[0]},${height} L${coordinates[0][0]},${height} Z`;
 return `<div class="h-live-chart" ${points.length>1?'tabindex="0" role="slider" aria-label="Portfolio history; use arrow keys to inspect values" aria-valuemin="0" aria-valuemax="'+(points.length-1)+'" aria-valuenow="'+(points.length-1)+'" aria-valuetext="'+e(formatBalance(points.at(-1).value,currency))+'"':'role="img" aria-label="Flat zero portfolio reference; no assets added"'}><svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="portfolio-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6558D3" stop-opacity=".18"/><stop offset="100%" stop-color="#6558D3" stop-opacity="0"/></linearGradient></defs><path d="${area}" fill="url(#portfolio-fill)"/><path d="${line}" fill="none" stroke="#6558D3" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linecap="round"/><circle class="h-chart-dot" r="4" fill="#6558D3" visibility="hidden"/></svg><output class="h-chart-tooltip" hidden></output></div>${zeroReference?'<p class="h-chart-caption">No assets in this portfolio yet</p>':''}`;
}
export function bindChart(root,view,period,currency){const el=root.querySelector('.h-live-chart[tabindex]'),points=chartPoints(view,period);if(!el||points.length<2)return;
 let index=points.length-1;const show=i=>{index=Math.max(0,Math.min(points.length-1,i));const p=points[index],label=new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(p.time)+' · '+formatBalance(p.value,currency);el.setAttribute('aria-valuenow',index);el.setAttribute('aria-valuetext',label);const out=el.querySelector('output');out.hidden=false;out.textContent=label;const low=Math.min(...points.map(p=>p.value)),high=Math.max(...points.map(p=>p.value));const x=8+(p.time-points[0].time)/(points.at(-1).time-points[0].time)*324,y=high===low?50:92-(p.value-low)/(high-low)*84;const dot=el.querySelector('circle');dot.setAttribute('cx',x);dot.setAttribute('cy',y);dot.setAttribute('visibility','visible');};
 el.onpointermove=ev=>{const rect=el.getBoundingClientRect(),time=points[0].time+Math.max(0,Math.min(1,(ev.clientX-rect.left)/rect.width))*(points.at(-1).time-points[0].time);show(points.reduce((best,p,i)=>Math.abs(p.time-time)<Math.abs(points[best].time-time)?i:best,0));};el.onpointerdown=el.onpointermove;el.onfocus=()=>show(index);el.onkeydown=ev=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(ev.key)){ev.preventDefault();show(ev.key==='Home'?0:ev.key==='End'?points.length-1:index+(ev.key==='ArrowRight'?1:-1));}};el.onpointerleave=()=>{if(document.activeElement!==el){el.querySelector('output').hidden=true;el.querySelector('circle').setAttribute('visibility','hidden');}};
}
