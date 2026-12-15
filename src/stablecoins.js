// Explicit identifiers prevent lookalike tickers from being classified as stablecoins.
export const stablecoins=[
 {id:'usd-coin',symbol:'USDC',name:'USDC',peg:1,issuer:'https://www.circle.com/usdc'},
 {id:'tether',symbol:'USDT',name:'Tether',peg:1,issuer:'https://tether.to/en/transparency/'},
 {id:'dai',symbol:'DAI',name:'Dai',peg:1,issuer:'https://sky.money/'},
 {id:'paypal-usd',symbol:'PYUSD',name:'PayPal USD',peg:1,issuer:'https://www.paypal.com/us/digital-wallet/manage-money/crypto/pyusd'},
 {id:'usds',symbol:'USDS',name:'USDS',peg:1,issuer:'https://sky.money/'}
];
export function pegState(price,peg=1){
 if(!Number.isFinite(price)||price<0||!Number.isFinite(peg)||peg<=0)return {label:'Price unavailable',tone:'unknown',deviation:null};
 const deviation=(price/peg-1)*100,absolute=Math.abs(deviation);
 // Decimal price boundaries must not slip below a threshold through floating-point rounding.
 const level=Math.round(absolute*1e10)/1e10;
 return {deviation,label:level<.5?'Near peg':level<1?'Slight deviation':'Significant deviation',tone:level<.5?'near':level<1?'slight':'significant'};
}
export function stableExposure(portfolio){
 const ids=new Set(stablecoins.map(c=>c.id)),rows=(portfolio?.assets||[]).filter(a=>ids.has(a.coinId));
 const groups=stablecoins.map(coin=>{const entries=rows.filter(a=>a.coinId===coin.id);return {...coin,quantity:entries.every(a=>a.amount!==null&&Number.isFinite(Number(a.amount)))?entries.reduce((s,a)=>s+Number(a.amount),0):null,value:entries.every(a=>Number.isFinite(a.value))?entries.reduce((s,a)=>s+a.value,0):null,held:entries.length>0};});
 // Even a known stablecoin subtotal cannot prove zero exposure if wallet retrieval failed.
 const known=portfolio?.complete===true&&portfolio.status==='ready';
 const total=known?groups.reduce((s,c)=>s+c.value,0):null;
 return {groups,total,percent:known?(portfolio.total>0?total/portfolio.total*100:0):null,known,portfolioTotal:known?portfolio.total:null};
}
export function simulate({currentValue,price,peg=1,drop,portfolioTotal}){
 if(!Number.isFinite(drop)||drop<0||drop>100||!Number.isFinite(price)||price<=0||!Number.isFinite(currentValue)||currentValue<0)return null;
 const targetPrice=peg*(1-drop/100),value=currentValue*targetPrice/price,difference=value-currentValue;
 return {targetPrice,value,difference,portfolioImpact:Number.isFinite(portfolioTotal)&&portfolioTotal>0?difference/portfolioTotal*100:null};
}

export function simulateHypothetical({quantity,peg=1,drop}){
 if(!Number.isFinite(quantity)||quantity<=0||!Number.isFinite(peg)||peg<=0||!Number.isFinite(drop)||drop<0||drop>100)return null;
 const pegValue=quantity*peg,targetPrice=peg*(1-drop/100),value=quantity*targetPrice;
 if(!Number.isFinite(pegValue)||!Number.isFinite(value))return null;
 return {quantity,pegValue,targetPrice,value,loss:pegValue-value};
}
