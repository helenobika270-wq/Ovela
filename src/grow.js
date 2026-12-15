import {icon} from './components.js';
import {escapeHTML as e} from './model.js';
import {formatBalance} from './portfolio-chart.js';
import {assetLogo} from './asset-search.js';
import {readWatchlist,saveWatchlist} from './asset-records.js';
import {growProducts as products} from './grow-products.js';

const categories=[['treasuries','Treasuries','bank'],['stocks','Stocks','activity'],['funds','Funds & ETFs','layers'],['yield','Earn yield','coins']];
const durations=[['1m',1],['3m',3],['6m',6],['1y',12],['5y',60],['Custom','custom']];
const money=(n,c)=>Number.isFinite(n)?formatBalance(n,c):'Unavailable';
const shortDate=t=>Number.isFinite(t)?new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric'}).format(t):'';
const quoteFor=(map,p)=>map.get(p.priceId||p.id);

export function calculateGrowth({amount,annualRate,months,mode='yield'}){
 const principal=Number(amount),rate=Number(annualRate),period=Number(months);
 if(!Number.isFinite(principal)||principal<=0||!Number.isFinite(rate)||!Number.isFinite(period)||period<1||period>600||rate>100||rate< -100||(mode==='yield'&&rate<0))return null;
 const total=mode==='price'?principal*(1+rate/100):principal*Math.pow(1+rate/100,period/12);
 if(!Number.isFinite(total)||total<0)return null;
 return {principal,total,earnings:total-principal,rate,months:period,mode};
}

function sparkline(points,change=0,className='g-sparkline'){
 if(!Array.isArray(points)||points.length<2)return '';
 const vals=points.filter(n=>Number.isFinite(n)&&n>=0);if(vals.length<2)return '';
 const w=112,h=34,p=2,min=Math.min(...vals),max=Math.max(...vals),span=max-min||Math.max(Math.abs(max)*.0001,.0001);
 const pts=vals.map((v,i)=>[p+i/(vals.length-1)*(w-p*2),h-p-(v-min)/span*(h-p*2)]);
 const d=pts.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+','+y.toFixed(1)).join(' ');
 return `<svg class="${className}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="${change>0?'#287248':change<0?'#AA354D':'#6558D3'}" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
}

export function mountGrow(root,{setup,navigate,storage,initialPlan}={}){
 let category='all',query='',view='overview',selected=null,quotes=new Map(),quoteState='loading',watchOnly=false,sortBy='featured';
 let watch=readWatchlist(storage),amount='1000',rate='5',rateSource=null,calcMode='yield',calcProduct=null,calcReturnView='overview',calcReturnProduct=null,duration='12',customDuration='12',chartDays='30',calcScrub=12,calcCurrency=setup.currency;
 let detailData=null,detailState='idle',searchTimer,searchController,detailController,disposed=false;

 const navigation=()=>`<nav class="h-nav" aria-label="Main navigation">${[['home','home','Home'],['protect','shield','Protect'],['grow','grow','Grow'],['goals','target','Goals']].map(([id,ico,label])=>`<button data-grow-nav="${id}" ${id==='grow'?'aria-current="page"':''}>${icon(ico)}<span>${label}</span></button>`).join('')}</nav>`;
 const productById=id=>products.find(p=>p.id===id||p.priceId===id);

 function calculation(){
  return calculateGrowth({amount,annualRate:rate,months:duration==='custom'?customDuration:duration,mode:calcMode});
 }

 function chart(c,compact=false){
  if(!c)return '';
  const w=compact?132:360,h=compact?54:138,p=compact?3:10,steps=Math.max(12,Math.min(90,c.months));
  const at=t=>c.mode==='price'?c.principal+(c.total-c.principal)*t:c.principal*Math.pow(1+c.rate/100,(c.months*t)/12);
  const values=Array.from({length:steps+1},(_,i)=>at(i/steps)),max=Math.max(...values),min=Math.min(...values),span=max-min||Math.max(max*.0001,.01);
  const pts=values.map((v,i)=>[p+i/steps*(w-p*2),h-p-(v-min)/span*(h-p*2-12)]);
  const path=pts.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+','+y.toFixed(1)).join(' '),area=path+` L${w-p},${h} L${p},${h} Z`;
  if(compact)return `<svg class="g-entry-spark" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${area}" fill="#DDD9FA"/><path d="${path}" fill="none" stroke="#6558D3" stroke-width="2" stroke-linecap="round"/></svg>`;
  const cursor=Math.max(0,Math.min(c.months,Number(calcScrub)||c.months)),cursorT=cursor/c.months,cursorValue=at(cursorT),cx=p+cursorT*(w-p*2),cy=h-p-(cursorValue-min)/span*(h-p*2-12);
  const periodLabel=cursor===1?'1 month':cursor<12?`${cursor} months`:cursor%12===0?`${cursor/12} year${cursor===12?'':'s'}`:`${cursor} months`;
  return `<div class="g-calc-chart" role="group" aria-label="Estimated value over time"><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="grow-calc-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6558D3" stop-opacity=".18"/><stop offset="100%" stop-color="#6558D3" stop-opacity="0"/></linearGradient></defs><path d="${area}" fill="url(#grow-calc-fill)"/><path d="${path}" fill="none" stroke="#6558D3" stroke-width="2.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${h-p}" stroke="#A49BE8" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/><circle class="g-calc-dot" cx="${cx}" cy="${cy}" r="4" fill="#6558D3"/></svg><output class="g-calc-tooltip" aria-live="polite"><strong>${e(money(cursorValue,calcCurrency))}</strong><span>${periodLabel}</span></output><input class="g-calc-scrubber" type="range" min="0" max="${c.months}" step="1" value="${cursor}" aria-label="Inspect estimated value over time"><div class="g-chart-axis"><span>Now</span><span>${c.months<12?`${c.months} months`:`${c.months/12} ${c.months===12?'year':'years'}`}</span></div></div>`;
 }

 function categoryLogos(id){
  const selection=id==='treasuries'?['ondo-us-dollar-yield','ousg']:id==='stocks'?['apple-xstock','nvidia-xstock','tesla-xstock']:id==='funds'?['sp500-xstock','ousg']:['solflare-usdc-earn'];
  const logos=selection.map(id=>products.find(p=>p.id===id)).filter(Boolean).map(p=>{const q=quoteFor(quotes,p),image=q?.image||p.image;return image?`<img src="${e(image)}" alt="" width="28" height="28" referrerpolicy="no-referrer">`:`<span>${e(p.symbol.slice(0,2))}</span>`;});
  return `<span class="g-category-assets" aria-hidden="true">${logos.map((logo,i)=>`<i style="--asset-index:${i}">${logo}</i>`).join('')}</span>`;
 }

 function hero(){return `<section class="g-hero"><div class="g-hero-copy"><h2>Make your money<br>go further.</h2><p>Discover new ways to grow your wealth.</p></div><div class="g-hero-art" aria-hidden="true"><span class="g-hero-orbit orbit-a"></span><span class="g-hero-orbit orbit-b"></span><img src="/public/assets/grow-hero.png" alt="" width="1024" height="1024" loading="eager" decoding="async" fetchpriority="high"></div></section>`;}

 function categoryMarkup(){return `<section class="g-categories-section"><div class="g-section-title"><h2>Explore investments</h2>${category!=='all'?'<button type="button" class="g-clear-category" data-action="clear-category">All categories</button>':''}</div><div class="g-categories">${categories.map(([id,label,ico])=>`<button type="button" data-category="${id}" class="g-category g-cat-${id} ${category===id?'is-active':''}" aria-pressed="${category===id}"><span class="g-category-icon">${icon(ico)}</span>${categoryLogos(id)}<strong>${label}</strong><small>${id==='treasuries'?'Treasury-backed options':id==='stocks'?'Company share exposure':id==='funds'?'Index and fund exposure':'Variable yield'}</small></button>`).join('')}</div></section>`;}

 function card(p){
  const q=quoteFor(quotes,p),hasRate=Boolean(p.publishedRate),marketPrice=Number.isFinite(q?.price),change=q?.change,image=q?.image;
  const metric=hasRate?p.publishedRate+'%':p.categoryId==='yield'?'Variable':marketPrice?money(q.price,setup.currency):quoteState==='loading'?'Loading…':'Unavailable';
  const metricLabel=hasRate?'Published APY':p.categoryId==='yield'?'Yield':'Current price';
  const logo=image||p.image?assetLogo({image:image||p.image,symbol:p.symbol}):`<span class="g-product-logo">${e(p.symbol.slice(0,2))}</span>`;
  return `<article class="g-product-card g-card-${p.categoryId}"><button type="button" class="g-card-main" data-product="${e(p.id)}" aria-label="View ${e(p.name)} details"><span class="g-card-top">${logo}<span class="g-card-identity"><strong>${e(p.name)}</strong><small>${e(p.symbol)} <i>·</i> ${e(p.issuer)}</small></span></span><span class="g-card-data"><span class="g-card-metric"><small>${metricLabel}</small><strong>${e(metric)}</strong>${hasRate?`<span class="g-rate-date">As of ${e(p.publishedAsOf)}</span>`:''}${!hasRate&&p.categoryId==='yield'?'<small>Rate not published in Ovela</small>':''}</span>${!hasRate&&p.categoryId!=='yield'?`${sparkline(q?.sparkline,change)}<span class="g-change ${change>0?'positive':change<0?'negative':''}">${Number.isFinite(change)?`${change>0?'+':''}${change.toFixed(2)}%`:'Price change unavailable'}</span>`:`<span class="g-card-submetric">${hasRate&&marketPrice?`Current price ${e(money(q.price,setup.currency))}`:e(p.type)}</span>`}</span></button><button type="button" class="g-watch ${watch.some(w=>w.id===p.id)?'is-watched':''}" data-watch="${e(p.id)}" aria-label="${watch.some(w=>w.id===p.id)?'Remove '+e(p.name)+' from':'Add '+e(p.name)+' to'} watchlist" aria-pressed="${watch.some(w=>w.id===p.id)}">${icon('bookmark')}</button></article>`;
 }

 function sortProducts(list){if(sortBy==='featured')return list;const value=p=>sortBy==='price'?quoteFor(quotes,p)?.price:sortBy==='yield'?Number(p.publishedRate):quoteFor(quotes,p)?.change;return list.map((p,i)=>({p,i,value:value(p)})).sort((a,b)=>{const av=Number.isFinite(a.value)?a.value:-Infinity,bv=Number.isFinite(b.value)?b.value:-Infinity;return bv-av||a.i-b.i;}).map(x=>x.p);}
 function marketList(){let list=products.filter(p=>(category==='all'||p.categoryId===category)&&(!watchOnly||watch.some(w=>w.id===p.id)));if(query.trim())list=list.filter(p=>`${p.name} ${p.symbol} ${p.issuer} ${p.category}`.toLowerCase().includes(query.toLowerCase().trim()));return sortProducts(list);}

 function opportunities(){
  const list=marketList(),title=watchOnly?'Your watchlist':category==='all'?'Explore opportunities':categories.find(c=>c[0]===category)?.[1]||'Investment opportunities',count=watchOnly?`${list.length} saved`: `${list.length} ${list.length===1?'opportunity':'opportunities'}`;
  return `<section class="g-opportunities"><div class="g-section-title g-opportunities-heading"><h2>${e(title)}</h2><div class="g-opportunities-heading-actions">${watchOnly?`<button type="button" class="text-link" data-action="watchlist">Done</button>`:`<button type="button" class="g-refresh" data-action="refresh" aria-label="Refresh investment data">Refresh</button>`}</div></div><div class="g-list-tools"><span class="g-result-count" aria-live="polite">${e(count)}</span><label class="g-sort"><span>Sort</span><select id="g-sort" aria-label="Sort opportunities"><option value="featured" ${sortBy==='featured'?'selected':''}>Featured</option><option value="price" ${sortBy==='price'?'selected':''}>Price</option><option value="yield" ${sortBy==='yield'?'selected':''}>Published yield</option><option value="change" ${sortBy==='change'?'selected':''}>Daily change</option></select></label>${!watchOnly?`<span class="g-currency-caption">${e(setup.currency)}</span>`:''}</div><label class="g-search"><span class="sr-only">Search investment opportunities</span>${icon('search')}<input id="g-search" type="search" value="${e(query)}" placeholder="Search investments" autocomplete="off"><button type="button" data-clear-search aria-label="Clear search" ${query?'':'hidden'}>${icon('close')}</button></label><p class="g-search-status" aria-live="polite"></p><div class="g-product-list">${quoteState==='loading'&&!quotes.size?`<div class="g-loading" role="status" aria-label="Loading investment opportunities"><span></span><span></span><span></span></div>`:list.length?list.map(card).join(''):`<div class="g-empty"><h3>${watchOnly?'Your watchlist is ready.':'No matching opportunities'}</h3><p>${watchOnly?'Bookmark investments to keep them close.':'Try another name or choose another category.'}</p></div>`}</div>${quoteState==='error'?'<p class="g-data-status" role="status">Prices are temporarily unavailable.</p>':''}<p class="g-attribution">Price data by <a href="https://www.coingecko.com/en/api?utm_source=ovela&utm_medium=referral" target="_blank" rel="noopener noreferrer">CoinGecko</a></p></section>`;
 }

 function calculatorEntry(){const preview=calculateGrowth({amount:1000,annualRate:5,months:12});return `<button class="g-calc-entry" type="button" data-action="open-calculator"><span class="g-calc-entry-copy"><span class="g-calc-entry-title">Plan your growth</span><span class="g-calc-entry-description">See how your money could grow over time.</span><span class="g-calc-entry-value"><strong>${e(money(preview.total,setup.currency))}</strong><small>Estimated total value · ${e(money(1000,setup.currency))} at 5% over 1 year</small></span><span class="g-calc-entry-action">Calculate returns ${icon('arrow')}</span></span>${chart(preview,true)}</button>`;}

 function overview(){return `<div class="g-overview-head"><h1>Grow</h1></div>${hero()}${categoryMarkup()}${opportunities()}${calculatorEntry()}`;}

 function calcResults(c){return `<section class="g-calc-results" aria-live="polite"><div class="g-calc-total"><span>Estimated total value</span><strong>${e(money(c.total,calcCurrency))}</strong><small>${c.mode==='price'?`${c.rate>0?'+':''}${c.rate}% price change scenario`:`${c.rate}% annual return assumption`}</small></div><div class="g-calc-result-row"><div><span>Estimated earnings</span><strong>${e(money(c.earnings,calcCurrency))}</strong></div><div><span>Initial investment</span><strong>${e(money(c.principal,calcCurrency))}</strong></div></div></section>`;}

 function calculatorPage(){
  const c=calculation(),periodLabel=duration==='custom'?`${customDuration} month${customDuration==='1'?'':'s'}`:duration==='60'?'5 years':duration==='12'?'1 year':`${duration} months`;
  const note=rateSource?`Using ${e(rateSource.name)} published APY of ${e(rateSource.publishedRate)}% · ${e(rateSource.publishedAsOf)}. This rate may change.`:calcMode==='price'?'A price-change scenario over the selected period. Not a forecast.':'The annual return is an assumption, not a forecast.';
  return `<section class="g-calculator-page"><button type="button" class="g-back" data-action="back">${icon('back')}<span>Grow</span></button><header class="g-calc-page-heading"><h1>Plan your growth</h1><p>See how your money could grow over time.</p>${calcProduct?`<span>${e(calcProduct.name)} · ${e(calcProduct.symbol)}</span>`:''}</header>${c?calcResults(c):''}${c?chart(c):''}<div class="g-calc-controls"><label class="g-amount-field" for="g-amount"><span>Investment amount</span><div><b>${e(calcCurrency)}</b><input id="g-amount" type="number" min="1" step="any" inputmode="decimal" value="${e(amount)}" aria-label="Investment amount in ${e(calcCurrency)}"></div></label><div class="g-calc-rate-row"><label class="g-rate-field" for="g-rate">${calcMode==='price'?'Price change':'Annual return'}<div class="g-rate-input"><input id="g-rate" type="number" min="${calcMode==='price'?'-100':'0'}" max="100" step="0.1" inputmode="decimal" value="${e(rate)}" aria-describedby="g-rate-note"><span>%</span></div></label><div class="g-duration"><span>${calcMode==='price'?'Scenario period':'Duration'}</span><div role="group" aria-label="${calcMode==='price'?'Price scenario period':'Investment duration'}">${durations.map(([label,m])=>`<button type="button" data-duration="${m}" aria-pressed="${duration===String(m)?'true':'false'}">${label}</button>`).join('')}</div></div></div>${duration==='custom'?`<label class="g-custom-duration" for="g-custom-months">Custom duration (months)<input id="g-custom-months" type="number" min="1" max="600" value="${e(customDuration)}"></label>`:''}<p id="g-rate-note" class="g-rate-note">${note}</p></div><p class="g-returns-note">Returns may vary.</p></section>`;
 }

 function chartMarkup(series,currency){
  const w=360,h=158,p=10,vals=series.map(x=>x.value),min=Math.min(...vals),max=Math.max(...vals),span=max-min||Math.max(Math.abs(max)*.0001,.0001),start=series[0].time,end=series.at(-1).time;
  const pts=series.map(x=>[p+(x.time-start)/(end-start||1)*(w-p*2),h-p-(x.value-min)/span*(h-p*2)]),line=pts.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+','+y.toFixed(1)).join(' '),area=line+` L${w-p},${h} L${p},${h} Z`;
  return `<div class="g-detail-plot" tabindex="0" role="slider" aria-label="Historical asset price chart" aria-valuemin="0" aria-valuemax="${series.length-1}" aria-valuenow="${series.length-1}" aria-valuetext="${e(money(series.at(-1).value,currency))}"><svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="g-detail-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#6558D3" stop-opacity=".16"/><stop offset="100%" stop-color="#6558D3" stop-opacity="0"/></linearGradient></defs><path d="${area}" fill="url(#g-detail-fill)"/><path d="${line}" fill="none" stroke="#6558D3" stroke-width="2.25" vector-effect="non-scaling-stroke" stroke-linecap="round"/><circle class="g-detail-dot" cx="${pts.at(-1)[0]}" cy="${pts.at(-1)[1]}" r="4" fill="#6558D3"/></svg><output class="g-detail-tooltip">${e(money(series.at(-1).value,currency))} · ${e(shortDate(series.at(-1).time))}</output></div><div class="g-history-axis"><span>${e(shortDate(start))}</span><span>${e(shortDate(end))}</span></div>`;
 }

 function infoRow(label,value){return `<div class="g-info-row"><span>${label}</span><strong>${e(value||'Provider-dependent')}</strong></div>`;}

 function detail(){
  const p=selected,q=quoteFor(quotes,p),price=q?.price,change=q?.change,series=detailData?.history||[],hasPrice=Number.isFinite(price),planAction=p.publishedRate?'Use published yield':p.categoryId==='stocks'||p.categoryId==='funds'?'Model a price change':'Plan with your rate';
  const image=q?.image||p.image?assetLogo({image:q?.image||p.image,symbol:p.symbol}):`<span class="g-product-logo">${e(p.symbol.slice(0,2))}</span>`;
  const metrics=`<div class="g-financial-overview">${p.publishedRate?`<div class="g-financial-metric"><span>Current price</span><strong>${hasPrice?e(money(price,setup.currency)):'Unavailable'}</strong><small>${Number.isFinite(change)?`${change>0?'+':''}${change.toFixed(2)}% today`:'Price change unavailable'}</small></div><div class="g-financial-metric g-yield-metric"><span>Published APY</span><strong>${e(p.publishedRate)}%</strong><small>As of ${e(p.publishedAsOf)} · may change</small></div>`:p.categoryId==='yield'?`<div class="g-financial-metric"><span>Current USDC price</span><strong>${hasPrice?e(money(price,setup.currency)):'Unavailable'}</strong><small>${Number.isFinite(change)?`${change>0?'+':''}${change.toFixed(2)}% today`:'Price change unavailable'}</small></div><div class="g-financial-metric g-yield-metric"><span>Yield</span><strong>Variable</strong><small>No verified live rate in Ovela</small></div>`:`<div class="g-financial-metric"><span>Current price</span><strong>${hasPrice?e(money(price,setup.currency)):'Unavailable'}</strong><small class="${change>0?'positive':change<0?'negative':''}">${Number.isFinite(change)?`${change>0?'+':''}${change.toFixed(2)}% today`:'Price change unavailable'}</small></div><div class="g-financial-metric g-detail-market-meta"><span>Market cap</span><strong>${Number.isFinite(q?.marketCap)?e(money(q.marketCap,setup.currency)):'Unavailable'}</strong><small>${Number.isFinite(q?.volume)?`24h volume ${e(money(q.volume,setup.currency))}`:'Volume unavailable'}</small></div>`}</div>`;
  const eligibilityTone=p.eligibilityShort==='Regional restrictions apply'||p.eligibilityShort==='Qualified Purchasers only'?'restricted':'';
  return `<section class="g-detail"><button type="button" class="g-back" data-action="back">${icon('back')}<span>Grow</span></button><header class="g-detail-heading">${image}<div><span>${e(p.symbol)} · ${e(p.issuer)}</span><h1>${e(p.name)}</h1></div><button class="g-watch ${watch.some(w=>w.id===p.id)?'is-watched':''}" type="button" data-watch="${e(p.id)}" aria-label="${watch.some(w=>w.id===p.id)?'Remove':'Add'} ${e(p.name)} ${watch.some(w=>w.id===p.id)?'from':'to'} watchlist" aria-pressed="${watch.some(w=>w.id===p.id)}">${icon('bookmark')}</button></header><section class="g-detail-overview"><p class="g-detail-category">${e(p.category)} <span>·</span> ${e(p.type)}</p>${metrics}<div class="g-history"><div class="g-section-title"><h2>Price history</h2><div class="g-chart-filters">${[['1','1D'],['7','1W'],['30','1M'],['90','3M'],['365','1Y']].map(([n,label])=>`<button type="button" data-chart-days="${n}" aria-pressed="${chartDays===n}">${label}</button>`).join('')}</div></div>${detailState==='loading'?'<div class="g-chart-skeleton" role="status">Loading price history…</div>':series.length>1?chartMarkup(series,setup.currency):'<p class="g-chart-empty">Historical prices are unavailable for this period.</p>'}<p class="g-attribution">Price data by <a href="https://www.coingecko.com/en/api?utm_source=ovela&utm_medium=referral" target="_blank" rel="noopener noreferrer">CoinGecko</a></p></div></section><section class="g-detail-block"><h2>About this investment</h2><p>${e(p.summary)}</p></section><section class="g-detail-block g-product-facts"><h2>Investment information</h2>${infoRow('Type',p.type)}${infoRow('Provider',p.issuer)}${infoRow('Network',p.network)}${infoRow('Minimum',p.minimum)}${p.publishedRate?infoRow('Published yield',`${p.publishedRate}% APY · ${p.publishedAsOf}`):''}${infoRow('Fees',p.fees)}</section><aside class="g-eligibility ${eligibilityTone}"><strong>${e(p.eligibilityShort||'Availability varies')}</strong><p>${e(p.eligibility)}</p></aside><details class="g-accordion"><summary>How returns work</summary><div><p>${e(p.returns)}</p><p>${e(p.works)}</p></div></details><details class="g-accordion"><summary>Investment requirements</summary><div><p>${e(p.eligibility)}</p><p>${e(p.minimum)}</p></div></details><details class="g-accordion"><summary>Withdrawals and redemption</summary><div><p>${e(p.redemption)}</p></div></details><details class="g-accordion"><summary>Understand the risks</summary><div><p>${e(p.risks)}</p></div></details><button type="button" class="button secondary g-detail-calc" data-plan-product="${e(p.id)}">${planAction} ${icon('arrow')}</button><div class="g-detail-sticky"><a class="button primary" href="${e(p.url)}" target="_blank" rel="noopener noreferrer">Explore investment ${icon('arrow')}</a><small>You’ll continue with ${e(p.issuer)}. Availability depends on provider and location.</small></div></section>`;
 }

 function watchlist(){const saved=watch.map(w=>productById(w.id)).filter(Boolean);return `<section class="g-watchlist"><button type="button" class="g-back" data-action="back">${icon('back')}<span>Grow</span></button><div class="g-watchlist-heading"><div><h1>Watchlist</h1><p>Opportunities you’ve saved for later.</p></div><span class="g-watch-count">${saved.length}</span></div>${saved.length?`<div class="g-product-list">${saved.map(card).join('')}</div>`:`<div class="g-empty"><h2>Your watchlist is ready</h2><p>Bookmark an opportunity to keep it here.</p><button type="button" class="text-link" data-action="back">Explore investments ${icon('arrow')}</button></div>`}</section>`;}

 function calculator(){return `<section class="g-calculator-view">${calculatorPage()}</section>`;}

 function draw(){
  if(disposed)return;
  const content=view==='detail'&&selected?detail():view==='watchlist'?watchlist():view==='calculator'?calculator():overview();
  root.innerHTML=`<div class="h-app g-app"><header class="h-header"><a class="brand" href="#home" aria-label="Ovela Home">ovela</a><div class="g-header-actions"><button type="button" class="icon-button" data-focus-search aria-label="Search investments">${icon('search')}</button><button type="button" class="icon-button" data-action="watchlist" aria-label="Your watchlist">${icon('bookmark')}</button></div></header><main class="h-main g-main ${view==='detail'?'is-detail':''} ${view==='calculator'?'is-calculator':''}" id="main" tabindex="-1">${content}</main>${navigation()}</div>`;
  bindChart();
 }

 async function loadQuotes(){
  quoteState='loading';const ids=[...new Set(products.map(p=>p.priceId||p.id))];
  try{const r=await fetch('/api/assets?ids='+encodeURIComponent(ids.join(','))+'&currency='+encodeURIComponent(setup.currency||'USD'));if(!r.ok)throw Error();const data=await r.json();if(disposed)return;for(const q of data.results||[])quotes.set(q.id,q);quoteState=(data.results||[]).length?'ready':'error';}
  catch{if(disposed)return;quoteState='error';}
  if(view==='overview'||view==='watchlist')draw();
 }

 async function loadDetail(){
  detailController?.abort();detailController=new AbortController();const active=detailController;detailState='loading';detailData=null;draw();
  try{const r=await fetch('/api/investment?id='+encodeURIComponent(selected.priceId||selected.id)+'&days='+chartDays+'&currency='+encodeURIComponent(setup.currency||'USD'),{signal:active.signal});if(!r.ok)throw Error();detailData=await r.json();const id=selected.priceId||selected.id,old=quotes.get(id);quotes.set(id,{...old,...detailData,image:detailData.image||old?.image});detailState='ready';}
  catch(err){if(err.name==='AbortError'||disposed)return;detailState='error';detailData=null;}
  if(!disposed&&view==='detail')draw();
 }

 function bindChart(){
  const plot=root.querySelector('.g-detail-plot');if(!plot||!detailData?.history?.length)return;const rows=detailData.history;
  const show=i=>{i=Math.max(0,Math.min(rows.length-1,i));const row=rows[i],min=Math.min(...rows.map(x=>x.value)),max=Math.max(...rows.map(x=>x.value)),span=max-min||Math.max(max*.0001,.0001),x=10+i/(rows.length-1)*340,y=148-(row.value-min)/span*138;plot.setAttribute('aria-valuenow',i);plot.setAttribute('aria-valuetext',money(row.value,setup.currency)+' '+shortDate(row.time));plot.querySelector('.g-detail-dot').setAttribute('cx',x);plot.querySelector('.g-detail-dot').setAttribute('cy',y);plot.querySelector('output').textContent=money(row.value,setup.currency)+' · '+shortDate(row.time);};
  plot.onpointermove=event=>show(Math.round(Math.max(0,Math.min(1,(event.clientX-plot.getBoundingClientRect().left)/plot.clientWidth))*(rows.length-1)));
  plot.onfocus=()=>show(rows.length-1);plot.onkeydown=event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const current=Number(plot.getAttribute('aria-valuenow'))||rows.length-1;show(event.key==='Home'?0:event.key==='End'?rows.length-1:current+(event.key==='ArrowRight'?1:-1));}};
 }

 function renderMarket(focusId){
  if(view!=='overview'&&view!=='watchlist')return;const area=root.querySelector('.g-opportunities');if(!area)return;const active=document.activeElement,id=focusId||(active?.id==='g-search'||active?.id==='g-sort'?active.id:null),selection=active?.selectionStart;area.outerHTML=opportunities();if(id){const next=root.querySelector('#'+CSS.escape(id));next?.focus({preventScroll:true});if(id==='g-search'&&Number.isInteger(selection))next?.setSelectionRange(selection,selection);}
 }

 function focusSearch(){
  if(view!=='overview'){view='overview';watchOnly=false;draw();}
  const input=root.querySelector('#g-search');input?.focus({preventScroll:true});input?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 }

 function resetScrollAfterRender(){requestAnimationFrame(()=>window.scrollTo({left:0,top:0,behavior:'instant'}));}
 function openProduct(id){const product=products.find(p=>p.id===id);if(!product)return;searchController?.abort();selected=product;view='detail';chartDays='30';loadDetail();resetScrollAfterRender();}
 function openCalculator(product=null,plan=null){calcReturnView=view==='detail'?'detail':'overview';calcReturnProduct=selected;calcProduct=product;calcMode=product?.publishedRate?'yield':product&&(product.categoryId==='stocks'||product.categoryId==='funds')?'price':'yield';calcCurrency=plan?.currency||setup.currency;amount=String(plan?.amount??1000);rate=product?.publishedRate||String(plan?.annualRate??5);rateSource=product?.publishedRate?product:null;duration=String(Math.max(1,Math.min(600,Number(plan?.months)||12)));customDuration=duration;calcScrub=Number(duration);view='calculator';draw();resetScrollAfterRender();}
 function changeWatch(id){const p=products.find(x=>x.id===id);if(!p)return;const index=watch.findIndex(w=>w.id===id);if(index>=0)watch.splice(index,1);else{if(watch.length>=100)return;watch.push({id:p.id,name:p.name,symbol:p.symbol,image:quoteFor(quotes,p)?.image||null,source:'grow'});}saveWatchlist(watch,storage);draw();}

 function click(event){
  const navButton=event.target.closest('[data-grow-nav]');if(navButton){navigate(navButton.dataset.growNav);return;}
  const searchButton=event.target.closest('[data-focus-search]');if(searchButton){focusSearch();return;}
  const categoryButton=event.target.closest('[data-category]');if(categoryButton){category=category===categoryButton.dataset.category?'all':categoryButton.dataset.category;watchOnly=false;draw();return;}
  const watchButton=event.target.closest('[data-watch]');if(watchButton){changeWatch(watchButton.dataset.watch);return;}
  const productButton=event.target.closest('[data-product]');if(productButton){openProduct(productButton.dataset.product);return;}
  const planProduct=event.target.closest('[data-plan-product]');if(planProduct){const product=products.find(p=>p.id===planProduct.dataset.planProduct);if(product)openCalculator(product);return;}
  const action=event.target.closest('[data-action]')?.dataset.action;
  if(action==='watchlist'){view=view==='watchlist'?'overview':'watchlist';watchOnly=view==='watchlist';draw();return;}
  if(action==='clear-category'){category='all';sortBy='featured';draw();return;}
  if(action==='open-calculator'){openCalculator();return;}
  if(action==='back'){if(view==='calculator'){if(initialPlan?.goalId){navigate(`goals/${initialPlan.goalId}`);return;}view=calcReturnView;selected=calcReturnProduct;draw();resetScrollAfterRender();if(view==='detail'&&selected)loadDetail();return;}view='overview';watchOnly=false;detailController?.abort();draw();resetScrollAfterRender();return;}
  if(action==='refresh'){loadQuotes();return;}
  if(event.target.closest('[data-clear-search]')){query='';searchController?.abort();draw();return;}
  const durationButton=event.target.closest('[data-duration]');if(durationButton){duration=durationButton.dataset.duration==='custom'?'custom':durationButton.dataset.duration;calcScrub=Number(duration==='custom'?customDuration:duration);renderCalculator();return;}
  const dayButton=event.target.closest('[data-chart-days]');if(dayButton){chartDays=dayButton.dataset.chartDays;loadDetail();return;}
 }

 function renderCalculator(focusId){const viewEl=root.querySelector('.g-calculator-view');if(!viewEl)return;const old=root.activeElement||document.activeElement;const id=focusId||old?.id;const start=old?.selectionStart,end=old?.selectionEnd;viewEl.outerHTML=calculator();if(id){const next=root.querySelector('#'+CSS.escape(id));next?.focus({preventScroll:true});if(Number.isInteger(start)&&typeof next?.setSelectionRange==='function')next.setSelectionRange(start,end);} }

 function change(event){if(event.target.id==='g-sort'){sortBy=event.target.value;renderMarket('g-sort');}}

 function input(event){
  const target=event.target;
  if(target.id==='g-search'){query=target.value;clearTimeout(searchTimer);searchController?.abort();renderMarket();if(query.trim().length>=2){searchController=new AbortController();const active=searchController;searchTimer=setTimeout(async()=>{const status=root.querySelector('.g-search-status');if(status)status.textContent='Searching supported investments…';try{const r=await fetch('/api/assets?q='+encodeURIComponent(query.trim()),{signal:active.signal});if(!r.ok)throw Error();const data=await r.json();if(disposed||active!==searchController)return;const ids=new Set((data.results||[]).map(x=>x.id));const results=products.filter(p=>(category==='all'||p.categoryId===category)&&(!watchOnly||watch.some(w=>w.id===p.id))&&(`${p.name} ${p.symbol} ${p.issuer} ${p.category}`.toLowerCase().includes(query.trim().toLowerCase())||ids.has(p.id)||ids.has(p.priceId)));const list=root.querySelector('.g-product-list');if(list)list.innerHTML=results.length?sortProducts(results).map(card).join(''):`<div class="g-empty"><h3>No matching opportunities</h3><p>Try another company or ticker.</p></div>`;const count=root.querySelector('.g-result-count');if(count)count.textContent=results.length+' '+(results.length===1?'opportunity':'opportunities');const message=root.querySelector('.g-search-status');if(message)message.textContent='';}catch(error){if(error.name!=='AbortError'&&!disposed){const message=root.querySelector('.g-search-status');if(message)message.textContent='Search is temporarily unavailable. Try again.';}}},240);}return;}
  if(view==='calculator'&&target.id==='g-amount'){amount=target.value;renderCalculator('g-amount');return;}
  if(view==='calculator'&&target.id==='g-rate'){rate=target.value;rateSource=null;renderCalculator('g-rate');return;}
  if(view==='calculator'&&target.id==='g-custom-months'){customDuration=target.value;calcScrub=Number(customDuration);renderCalculator('g-custom-months');return;}
  if(target.classList.contains('g-calc-scrubber')){calcScrub=Number(target.value);const c=calculation();if(!c)return;const value=c.mode==='price'?c.principal+(c.total-c.principal)*(calcScrub/c.months):c.principal*Math.pow(1+c.rate/100,calcScrub/12);const min=c.principal,max=c.total,span=max-min||Math.max(max*.0001,.01),cx=10+(calcScrub/c.months)*340,cy=128-(value-min)/span*116;const dot=root.querySelector('.g-calc-dot');dot?.setAttribute('cx',cx);dot?.setAttribute('cy',cy);const output=root.querySelector('.g-calc-tooltip');if(output)output.innerHTML=`<strong>${e(money(value,calcCurrency))}</strong><span>${calcScrub===1?'1 month':calcScrub<12?`${calcScrub} months`:calcScrub%12===0?`${calcScrub/12} year${calcScrub===12?'':'s'}`:`${calcScrub} months`}</span>`;return;}
 }

 root.addEventListener('click',click);root.addEventListener('input',input);root.addEventListener('change',change);draw();loadQuotes();if(initialPlan)openCalculator(null,initialPlan);
 return()=>{disposed=true;clearTimeout(searchTimer);searchController?.abort();detailController?.abort();root.removeEventListener('click',click);root.removeEventListener('input',input);root.removeEventListener('change',change);};
}
