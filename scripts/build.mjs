import { mkdir, copyFile, cp, rm, readFile, writeFile, readdir } from 'node:fs/promises';
await rm('dist', { recursive:true, force:true });
await mkdir('dist', { recursive:true });
for (const file of ['index.html','styles.css','favicon.svg','share.jpg']) await copyFile(file,`dist/${file}`);
await cp('src','dist/src',{recursive:true});
await cp('fonts','dist/fonts',{recursive:true});
// A self-contained entry point also runs directly from disk, without a server.
const sources = await Promise.all(['language','english','localization','family','resident','wishes','challenges','balance','whispers','finale','inspection','consequences','spectacle','story','coast','quiet','bottle','homes','cottages','dwellers','regulars','filmlog','fields','centuries','collection','away','square','river','identity','origin','commissions','delights','monuments','weather','wind','whale','stages','visitors','islets','famous','medieval','hazards','simulation','chronicle','museum','credits','medal','postcard','feel','pageants','daylight','fleet','sea','fx','animals','gifts','constellations','ambient','festive','weatherfx','sound','react','people','peek','surf','daytime','edges','risings','flair','together','antics','pranks','shore','farewell','layers','renderer','timelapse','crossing','album','app'].map(name=>readFile(`src/${name}.js`,'utf8')));
const script = sources.map(source=>source.replace(/^import .*;\n/gm,'').replace(/\bexport /g,'')).join('\n');
// All modules share one scope in start.html, so the same top-level name in two files would break it.
const names=[...script.matchAll(/^(?:async )?(?:const|let|function\*?|class) ([\w$]+)/gm)].map(m=>m[1]),twice=names.filter((n,i)=>names.indexOf(n)!==i);
if(twice.length)throw new Error(`Dubbele naam in de bundel: ${[...new Set(twice)].join(', ')}`);
// Names further down a list (const a=1,b=2) only show up when the whole script is read at once.
try{new Function(script);}catch(error){throw new Error(`De bundel klopt niet: ${error.message}`);}
const css = await readFile('styles.css','utf8');
const pkg=JSON.parse(await readFile('package.json','utf8'));
const built=new Intl.DateTimeFormat('nl-NL',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Amsterdam'}).format(new Date());
const version=pkg.version;
const html = (await readFile('index.html','utf8'))
  .replace('<link rel="stylesheet" href="./styles.css">',()=>`<style>${css}</style>`)
  .replace('<script type="module" src="./src/app.js"></script>',()=>`<script>(()=>{\n${script}\n})();</script>`)
  .replace('>lokale versie<',()=>`>${version}<`)
  .replace('>niet gebouwd<',()=>`>${built}<`);
await writeFile('start.html',html);
await writeFile('dist/start.html',html);
// Every build stamps its module URLs with a version, so a new upload is fetched fresh while unchanged builds stay cached.
const stamp=Date.now().toString(36);
for(const name of (await readdir('dist/src')).filter(n=>n.endsWith('.js'))){const file=`dist/src/${name}`;await writeFile(file,(await readFile(file,'utf8')).replace(/from '\.\/([\w-]+)\.js'/g,(m,n)=>`from './${n}.js?v=${stamp}'`));}
await writeFile('dist/index.html',(await readFile('dist/index.html','utf8')).replace('./src/app.js','./src/app.js?v='+stamp).replace('./styles.css','./styles.css?v='+stamp).replace('>lokale versie<',()=>`>${version}<`).replace('>niet gebouwd<',()=>`>${built}<`));
console.log('Built Do Nothing Island → dist/ (no runtime dependencies)');
