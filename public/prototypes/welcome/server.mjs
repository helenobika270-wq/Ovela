import assetsHandler from '../../../api/assets.js';
import protectHandler from '../../../api/protect.js';
import portfolioHandler from '../../../api/portfolio.js';
import investmentHandler from '../../../api/investment.js';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.ttf':'font/ttf','.png':'image/png'};
http.createServer(async(req,res)=>{try{
const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(pathname==='/api/assets')return await assetsHandler(req,res);if(pathname==='/api/protect')return await protectHandler(req,res);if(pathname==='/api/portfolio')return await portfolioHandler(req,res);if(pathname==='/api/investment')return await investmentHandler(req,res);if((pathname.startsWith('/public/prototypes/')&&pathname.endsWith('.html'))||pathname==='/Ovela.html'){res.writeHead(307,{Location:'/welcome.html'}).end();return;}const file=pathname==='/'?'index.html':pathname.slice(1);
if(!(file==='index.html'||file==='welcome.html'||/^(src|public)\//.test(file))||!types[path.extname(file)]){res.writeHead(404).end();return;}
const target=path.resolve(root,file);if(!target.startsWith(root+path.sep)){res.writeHead(403).end();return;}
const body=await readFile(target);res.writeHead(200,{'Content-Type':types[path.extname(file)],'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Content-Security-Policy':"default-src 'self'; base-uri 'none'; object-src 'none'; frame-src 'self'; frame-ancestors 'self'; form-action 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://coin-images.coingecko.com https://assets.coingecko.com; font-src 'self'; connect-src 'self'"});res.end(body);
}catch{res.writeHead(404).end();}}).listen(Number(process.env.PORT)||4282,'127.0.0.1',()=>console.log('Ovela comparison: http://localhost:4282/public/prototypes/welcome/compare.html'));
