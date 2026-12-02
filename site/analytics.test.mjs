import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
const source = await readFile(new URL('../website/analytics.js', import.meta.url), 'utf8');
function setup(saved = null, hostname = 'dropflow.tec.br', path = '/servicos/integracao-de-sistemas/') {
  const clicks = {}, listeners = {}, events = {}, scripts = [], cookies = [];
  const control = name => ({ addEventListener: (_, fn) => clicks[name] = fn, focus() {} });
  const panel = { hidden: true, querySelector: control };
  const window = { addEventListener: (name, fn) => events[name] = fn };
  let value = saved, reloads = 0;
  const document = {
    querySelector: s => s === 'link[rel="canonical"]' ? { href: 'https://dropflow.tec.br' + path } : s === '[data-analytics-consent]' ? panel : control(s),
    createElement: () => ({}), head: { append: script => scripts.push(script) },
    addEventListener: (name, fn) => listeners[name] = fn,
    referrer: 'https://example.com/private?email=nao-enviar@example.com',
    set cookie(v) { cookies.push(v); }
  };
  vm.runInNewContext(source, { window, document, URL, location: { hostname, search:'?email=nao-enviar@example.com', reload: () => reloads++ }, localStorage: { getItem: () => value, setItem: (_,v) => value=v } });
  const commands = () => (window.dataLayer || []).map(args => Array.from(args));
  const click = (href='https://wa.me/5547997676672?text=NAO-ENVIAR', floating=true) => listeners.click({ target: { closest: () => ({ href, classList: {contains:()=>floating}, closest:()=>null }) } });
  return { clicks, panel, scripts, cookies, window, commands, click, events, reloads:()=>reloads };
}
test('não carrega Google nem envia eventos antes de aceitar ou após recusa', () => {
  const s = setup(); assert.equal(s.panel.hidden,false); s.click(); assert.equal(s.scripts.length,0);
  s.clicks['[data-analytics-reject]'](); s.click(); assert.equal(s.scripts.length,0); assert.equal(s.commands().length,0);
});
test('aceite carrega uma tag e sanitiza endereço, origem e grupo', () => {
  const s=setup(); s.clicks['[data-analytics-accept]'](); s.clicks['[data-analytics-accept]']();
  assert.equal(s.scripts.length,1);
  const config=s.commands().find(c=>c[0]==='config')[2];
  assert.equal(config.page_referrer,'https://example.com/'); assert.equal(config.content_group,'servicos');
  assert.equal(config.page_location,'https://dropflow.tec.br/servicos/integracao-de-sistemas/');
  assert.equal(JSON.stringify(s.commands()).includes('nao-enviar'),false);
});
test('contato gera um evento sem mensagem ou receita, apenas para o número oficial', () => {
  const s=setup('granted'); s.click(); s.click('https://wa.me/5511999999999');
  const events=s.commands().filter(c=>c[0]==='event'); assert.equal(events.length,1);
  assert.equal(events[0][1],'whatsapp_contact_click'); assert.equal(events[0][2].cta_position,'flutuante');
  assert.equal(events[0][2].value,undefined); assert.equal(JSON.stringify(events).includes('NAO-ENVIAR'),false);
});
test('revogação bloqueia novos eventos, remove cookies e recarrega', () => {
  const s=setup('granted'); s.clicks['[data-analytics-reject]'](); s.click();
  assert.equal(s.commands().filter(c=>c[0]==='event').length,0); assert.equal(s.cookies.length,6); assert.equal(s.reloads(),1);
  assert.equal(s.window['ga-disable-G-LZK895S4JF'],true);
});
test('permite aceitar após recusa e respeita consentimento salvo', () => {
  const s=setup('denied'); assert.equal(s.panel.hidden,true); s.clicks['[data-analytics-accept]']();
  assert.equal(s.scripts.length,1); assert.equal(s.window['ga-disable-G-LZK895S4JF'],false);
});
test('não coleta em localhost e só aceita etapas válidas da demonstração', () => {
  assert.equal(setup('granted','localhost').scripts.length,0);
  const s=setup('granted','dropflow.tec.br','/referencias/municipios/');
  s.events['dropflow:interaction']({detail:{event:'demo_interaction',step:2}});
  s.events['dropflow:interaction']({detail:{event:'demo_interaction',step:'segredo'}});
  s.events['dropflow:interaction']({detail:{event:'whatsapp_click',location:'segredo'}});
  const events=s.commands().filter(c=>c[0]==='event'); assert.equal(events.length,1); assert.equal(events[0][2].content_group,'referencias');
});
