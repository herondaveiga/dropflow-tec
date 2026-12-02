// Conferência somente de leitura, com seis requisições simultâneas e comparação do conteúdo publicado.
// Executar depois de confirmar no Coolify o commit implantado; não dispara publicação.
import { readFile } from 'node:fs/promises';
import { registry } from './municipality-registry.mjs';
const origin = 'https://dropflow.tec.br';
const sitemap = await readFile(new URL('../website/sitemap.xml',import.meta.url),'utf8');
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match=>new URL(match[1]).pathname);
const sampleCodes = [...new Set([...new Map(registry.map(r=>[r.uf,r.codigo_ibge])).values(), '5101837','3550308','4218202'])];
const paths = [...pages,'/sitemap.xml','/robots.txt','/styles.css','/design.css','/motion.js','/municipios.css','/municipios.js','/municipios-core.js',
  '/analytics.js','/analytics.css','/referencias/municipios/dados/municipios.json','/referencias/municipios/dados/municipios.csv',
  ...sampleCodes.flatMap(code=>['json','csv'].map(ext=>`/referencias/municipios/dados/${code}.${ext}`))];
let next=0, checked=0, recovered=0;
const failures=[];
const clean=text=>text.replaceAll('\r\n','\n');
async function verify(path) {
  const local = new URL('../website'+path+(path.endsWith('/')?'index.html':''),import.meta.url);
  const expected=clean(await readFile(local,'utf8'));
  let failure;
  for(let attempt=0;attempt<2;attempt++) {
    try {
      const response=await fetch(origin+path,{redirect:'manual',signal:AbortSignal.timeout(25000)});
      if(response.status!==200) { await response.body?.cancel(); throw new Error('HTTP '+response.status); }
      if(path.endsWith('.js') && !/javascript/.test(response.headers.get('content-type')??'')) throw new Error('MIME JavaScript incorreto');
      if(clean(Buffer.from(await response.arrayBuffer()).toString('utf8'))!==expected) throw new Error('Conteúdo diferente do arquivo local');
      if(attempt) recovered++;
      return;
    } catch(error) { failure=error.message; }
  }
  failures.push({path,error:failure});
}
await Promise.all(Array.from({length:6},async()=>{
  while(next<paths.length) {
    const path=paths[next++]; await verify(path); checked++;
    if(checked%200===0) console.log(`${checked}/${paths.length} recursos conferidos; ${failures.length} divergências persistentes.`);
  }
}));
const routes=[['http://dropflow.tec.br/referencias/municipios/?conferencia=1',301,origin+'/referencias/municipios/?conferencia=1'],
  ['https://www.dropflow.tec.br/referencias/municipios/?conferencia=1',301,origin+'/referencias/municipios/?conferencia=1'],
  [origin+'/referencias/municipios/9999999/',404,null]];
const technicalOrigin=process.env.DROPFLOW_TECHNICAL_ORIGIN;
if(technicalOrigin) {
  const url=new URL(technicalOrigin);
  if(url.protocol!=='https:' || url.origin!==technicalOrigin || url.origin===origin) throw new Error('Origem técnica inválida');
  routes.push([technicalOrigin+'/referencias/municipios/?conferencia=1',301,origin+'/referencias/municipios/?conferencia=1'],
    [technicalOrigin+'/',301,origin+'/'],
    ['http://'+url.host+'/referencias/municipios/?conferencia=1',301,technicalOrigin+'/referencias/municipios/?conferencia=1']);
}
for(const [url,status,location] of routes) {
  try {
    const response=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(25000)});
    await response.body?.cancel();
    if(response.status!==status || (location && response.headers.get('location')!==location)) throw new Error(`Resposta inesperada: ${response.status} ${response.headers.get('location')}`);
  } catch(error) { failures.push({path:url,error:error.message}); }
}
console.log(JSON.stringify({pages:pages.length,resources:paths.length,routingChecks:routes.length,technicalRoutingChecks:technicalOrigin?3:0,recoveredOnRetry:recovered,failures},null,2));
if(failures.length) process.exitCode=1;
