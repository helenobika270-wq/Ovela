import {escapeHTML as e} from './model.js';
export const usdPrice=value=>Number.isFinite(value)?new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:4,maximumFractionDigits:6}).format(value):'Unavailable';
export function stableChart(points,peg=1){
 if(!Array.isArray(points)||points.length<2)return '<p class="p-chart-message">Price history is unavailable for this period.</p>';
 const values=points.map(p=>p.value),low=Math.min(peg-.001,...values),high=Math.max(peg+.001,...values),range=high-low;
 const x=t=>10+(t-points[0].time)/(points.at(-1).time-points[0].time)*320,y=v=>142-(v-low)/range*120;
 const path=points.map((p,i)=>(i?'L':'M')+x(p.time).toFixed(2)+','+y(p.value).toFixed(2)).join(' '),pegY=y(peg);
 return `<div class="p-chart" tabindex="0" role="slider" aria-label="Stablecoin USD price history. Use arrow keys to inspect prices" aria-valuemin="0" aria-valuemax="${points.length-1}" aria-valuenow="${points.length-1}" aria-valuetext="${e(usdPrice(points.at(-1).value))}"><svg viewBox="0 0 340 165" preserveAspectRatio="none" aria-hidden="true"><line x1="10" x2="330" y1="${pegY}" y2="${pegY}" stroke="#737386" stroke-dasharray="4 4"/><path d="${path}" fill="none" stroke="#6558D3" stroke-width="2" vector-effect="non-scaling-stroke"/><circle r="4" fill="#6558D3" visibility="hidden"/></svg><output hidden></output></div><div class="p-chart-labels"><span>${e(usdPrice(low))} – ${e(usdPrice(high))}</span><span>Dashed line: $1 peg</span></div>`;
}
export function bindStableChart(root,points,peg=1){
 const el=root.querySelector('.p-chart');if(!el||points.length<2)return;
 const low=Math.min(peg-.001,...points.map(p=>p.value)),high=Math.max(peg+.001,...points.map(p=>p.value));let index=points.length-1;
 const show=i=>{index=Math.max(0,Math.min(points.length-1,i));const p=points[index],text=new Date(p.time).toLocaleString(undefined,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})+' · '+usdPrice(p.value);el.setAttribute('aria-valuenow',index);el.setAttribute('aria-valuetext',text);const out=el.querySelector('output');out.hidden=false;out.textContent=text;const dot=el.querySelector('circle');dot.setAttribute('visibility','visible');dot.setAttribute('cx',10+(p.time-points[0].time)/(points.at(-1).time-points[0].time)*320);dot.setAttribute('cy',142-(p.value-low)/(high-low)*120);};
 el.onpointermove=event=>{const r=el.getBoundingClientRect(),time=points[0].time+Math.max(0,Math.min(1,(event.clientX-r.left)/r.width))*(points.at(-1).time-points[0].time);show(points.reduce((best,p,i)=>Math.abs(p.time-time)<Math.abs(points[best].time-time)?i:best,0));};el.onpointerdown=el.onpointermove;el.onfocus=()=>show(index);el.onkeydown=event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();show(event.key==='Home'?0:event.key==='End'?points.length-1:index+(event.key==='ArrowRight'?1:-1));}};
 el.onpointerleave=()=>{if(document.activeElement!==el){el.querySelector('output').hidden=true;el.querySelector('circle').setAttribute('visibility','hidden');}};
}
