import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guides, guideDate } from './guides.mjs';
import { registry, registryMeta, registryRoot, registryStatePath } from './municipality-registry.mjs';
import { municipalityPath, parseCsv } from '../website/municipios-core.js';

const root = fileURLToPath(new URL('../website/', import.meta.url));
const origin = 'https://dropflow.tec.br';
async function walk(directory) {
  const result = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) result.push(...await walk(path));
    else if (entry.name.endsWith('.html')) result.push(path);
  }
  return result;
}
const files = await walk(root);
const urls = new Set();
const titles = new Set();
const descriptions = new Set();
const links = new Set();
const documents = new Map();
const fragments = [];
for (const file of files) {
  const html = new TextDecoder('utf-8', { fatal: true }).decode(await readFile(file));
  const path = '/' + relative(root, file).replaceAll('\\', '/').replace(/index\.html$/, '');
  const context = ' em ' + path;
  documents.set(path, html);
  for (const match of html.matchAll(/href="((?:\/[^"#]*)?#[^"]+)"/g)) {
    const target = new URL(match[1], origin + path);
    fragments.push([target.pathname, decodeURIComponent(target.hash.slice(1)), path]);
  }
  assert.equal((html.match(/<h1\b/g) || []).length, 1, 'H1 único' + context);
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert(title && !titles.has(title), 'Título ausente ou duplicado' + context);
  assert(description && !descriptions.has(description), 'Descrição ausente ou duplicada' + context);
  titles.add(title); descriptions.add(description);
  assert.equal(html.match(/<link rel="canonical" href="([^"]+)"/)?.[1], origin + path, 'Canônica' + context);
  assert(!/<meta[^>]+(?:noindex|nofollow)/i.test(html), 'Bloqueio de indexação' + context);
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1])['@graph'];
  assert(graph.some(node => node['@type'] === 'Organization' && node.telephone === '+5547997676672'), 'Organização' + context);
  assert(graph.some(node => node['@id'] === origin + path + '#pagina'), 'Página estruturada' + context);
  assert(html.includes('href="https://wa.me/5547997676672"'), 'WhatsApp' + context);
  for (const match of html.matchAll(/(?:href|src)="(\/[^"?#]*)/g)) links.add(match[1]);
  const social = html.match(/property="og:image" content="([^"]+)"/)?.[1];
  assert(social?.startsWith(origin + '/'), 'Imagem social' + context);
  links.add(new URL(social).pathname);
  urls.add(origin + path);
}
for (const [path, fragment, source] of fragments) {
  assert(documents.get(path)?.includes('id="' + fragment + '"'), 'Âncora inválida: ' + path + '#' + fragment + ' em ' + source);
}
const directory = documents.get('/guias/');
for (const guide of guides) {
  const path = '/guias/' + guide.slug + '/';
  const html = documents.get(path);
  assert(html, 'Guia não gerado: ' + path);
  assert(directory.includes('href="' + path + '"'), 'Guia ausente no diretório: ' + path);
  assert(documents.get('/servicos/' + guide.service + '/').includes('href="' + path + '"'), 'Guia ausente no serviço: ' + path);
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
  const article = graph.find(node => node['@type'] === 'Article');
  assert.equal(article?.headline, guide.title, 'Título do artigo: ' + path);
  assert.equal(article?.datePublished, guideDate, 'Data do artigo: ' + path);
  assert(graph.some(node => node['@id'] === article?.author?.['@id'] && node['@type'] === 'Organization'), 'Autoria do artigo: ' + path);
  assert(html.includes('<caption>') && html.includes('scope="col"') && html.includes('scope="row"'), 'Tabela acessível: ' + path);
  assert(html.includes('href="/servicos/' + guide.service + '/"'), 'Serviço relacionado: ' + path);
}
for (const path of links) {
  const file = resolve(root, '.' + path, path.endsWith('/') ? 'index.html' : '');
  assert(file.startsWith(resolve(root)), 'Caminho fora da raiz');
  assert((await stat(file)).isFile(), 'Link interno inválido: ' + path);
}
const registryHub = documents.get(registryRoot);
assert(registryHub && directory.includes('href="' + registryRoot + '"'), 'Referência municipal descoberta no diretório');
const dataset = JSON.parse(await readFile(join(root,'referencias/municipios/dados/municipios.json'),'utf8'));
assert.deepEqual(dataset.data, registry, 'Base pública diferente do snapshot normalizado');
assert.equal(dataset.collectedOn,registryMeta.collectedOn,'Data da base pública');
const csv = parseCsv(await readFile(join(root,'referencias/municipios/dados/municipios.csv'),'utf8'), registry.length);
assert.deepEqual(csv,registry.map(({codigo_ibge,municipio,uf})=>({codigo_ibge,municipio,uf})), 'CSV público diferente do cadastro');
for (const record of registry) {
  const path = municipalityPath(record.codigo_ibge), html = documents.get(path);
  assert(html,'Ficha ausente: '+path);
  assert(html.includes('data-expected="'+record.codigo_ibge+'"'),'Conferência sem código de referência: '+path);
  assert(html.includes('https://servicodados.ibge.gov.br/api/v1/localidades/municipios/'+record.codigo_ibge),'Fonte individual ausente: '+path);
  assert(html.includes('datetime="'+registryMeta.collectedOn+'"'),'Data do snapshot ausente: '+path);
  assert(documents.get(registryStatePath(record.uf))?.includes('href="'+path+'"'),'Ficha ausente na UF: '+path);
  assert(html.includes('src="/municipios.js"') && html.includes('href="/municipios.css"'),'Recursos da ferramenta ausentes: '+path);
  const json = JSON.parse(await readFile(join(root,'referencias/municipios/dados/'+record.codigo_ibge+'.json'),'utf8'));
  assert.deepEqual(json.data,[record],'Exportação individual divergente: '+path);
}
const sitemap = await readFile(join(root, 'sitemap.xml'), 'utf8');
const listed = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
assert.equal(listed.length, urls.size, 'Total do sitemap');
assert.deepEqual(new Set(listed), urls, 'URLs do sitemap');
const robots = await readFile(join(root, 'robots.txt'), 'utf8');
assert(robots.includes('Sitemap: ' + origin + '/sitemap.xml'), 'Sitemap no robots.txt');
console.log(`${files.length} páginas verificadas: títulos, descrições, H1, canônicas, JSON-LD, WhatsApp, links, imagem social e sitemap.`);
console.log(`${guides.length} guias verificados: autoria, datas, tabelas, diretório, serviços e âncoras internas.`);
console.log(`${registry.length} fichas municipais verificadas: fonte, data, código, descoberta por UF e exportação consistente com o snapshot oficial.`);
