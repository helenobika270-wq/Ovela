import fs from 'node:fs/promises';
import path from 'node:path';
// Deploy only the existing static application. No environment files or review documents.
const output=path.resolve('dist');
await fs.rm(output,{recursive:true,force:true});
await fs.mkdir(output,{recursive:true});
await fs.copyFile('index.html',path.join(output,'index.html'));
await fs.copyFile('welcome.html',path.join(output,'welcome.html'));
const excluded=new Set(['public/prototypes/welcome/compare.html','public/prototypes/welcome/comparison.css','public/prototypes/welcome/picker.css','public/prototypes/welcome/picker.html','public/prototypes/welcome/picker.js','public/prototypes/welcome/server.mjs']);
async function copy(directory){for(const entry of await fs.readdir(directory,{withFileTypes:true})){const source=path.join(directory,entry.name);if(excluded.has(source.split(path.sep).join('/')))continue;if(entry.isDirectory())await copy(source);else if(/\.(js|css|svg|png|ttf|woff2)$/.test(entry.name)){const destination=path.join(output,source);await fs.mkdir(path.dirname(destination),{recursive:true});await fs.copyFile(source,destination);}}}
await copy('src');await copy('public');

