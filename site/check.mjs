import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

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
for (const file of files) {
  const html = new TextDecoder('utf-8', { fatal: true }).decode(await readFile(file));
  const path = '/' + relative(root, file).replaceAll('\\', '/').replace(/index\.html$/, '');
  const context = ' em ' + path;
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
for (const path of links) {
  const file = resolve(root, '.' + path, path.endsWith('/') ? 'index.html' : '');
  assert(file.startsWith(resolve(root)), 'Caminho fora da raiz');
  assert((await stat(file)).isFile(), 'Link interno inválido: ' + path);
}
const sitemap = await readFile(join(root, 'sitemap.xml'), 'utf8');
const listed = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
assert.equal(listed.length, urls.size, 'Total do sitemap');
assert.deepEqual(new Set(listed), urls, 'URLs do sitemap');
const robots = await readFile(join(root, 'robots.txt'), 'utf8');
assert(robots.includes('Sitemap: ' + origin + '/sitemap.xml'), 'Sitemap no robots.txt');
console.log(`${files.length} páginas verificadas: títulos, descrições, H1, canônicas, JSON-LD, WhatsApp, links, imagem social e sitemap.`);
