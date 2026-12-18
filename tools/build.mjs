/** Assemble la version web autonome dans un environnement Node.js sans dépendances. */
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { Script } from 'node:vm';
const at = path => new URL('../'+path,import.meta.url);
const source = path => readFileSync(at(path),'utf8').replace(/\r\n?/g,'\n');
const types = {webp:'image/webp',ttf:'font/ttf'};
let count=0;
let page=source('src/index.html').replace(/@@([.\w-]+)@@/g,(_,name)=>{
  const type=types[name.split('.').at(-1)];
  count++;
  if(!type)return source('src/'+name);
  return 'data:'+type+';base64,'+readFileSync(at('assets/'+name)).toString('base64');
});
page+='\n<!-- '+source('assets/Nunito-OFL.txt').replaceAll('--','—')+' -->\n';
if(!count||page.includes('@@')||!page.includes('id="arena"'))throw Error('Document de jeu incomplet');
new Script(page.match(/<script>([\s\S]*?)<\/script>/)[1],{filename:'yunz.js'});
mkdirSync(at('dist/'),{recursive:true});
writeFileSync(at('dist/index.html'),page);
console.log('Yunz 0.18.0 · '+count+' ressources · '+Buffer.byteLength(page)+' octets');
