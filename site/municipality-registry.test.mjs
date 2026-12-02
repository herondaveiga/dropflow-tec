import test from 'node:test';
import assert from 'node:assert/strict';
import { checkRecord, searchRecords, parseCsv, recordsCsv } from '../website/municipios-core.js';
import { registry, registryMeta, registryPages, registryFiles } from './municipality-registry.mjs';

test('snapshot oficial completo, com novo município e sem duplicar códigos', () => {
  assert.equal(registry.length, 5571);
  assert.equal(registryMeta.collectedOn, '2026-12-02');
  assert.equal(registry.find(r => r.codigo_ibge === '5101837').municipio, 'Boa Esperança do Norte');
  assert.equal(registry.find(r => r.codigo_ibge === '5101837').uf, 'MT');
});
test('todos os códigos, nomes e UFs oficiais passam na conferência', () => {
  for (const record of registry) assert.equal(checkRecord(record,registry).status,'conferido',record.codigo_ibge);
});
test('nomes sem acento e UF minúscula conferem sem alterar a grafia oficial', () => {
  const result = checkRecord({codigo_ibge:'3550308', municipio:'sao paulo', uf:'sp'},registry);
  assert.equal(result.status,'conferido'); assert.equal(result.record.municipio,'São Paulo');
});
test('código existente não basta: UF, nome e campos ausentes são distinguidos', () => {
  const base = {codigo_ibge:'3550308',municipio:'São Paulo',uf:'SP'};
  for (const [input,status] of [
    [{...base,uf:'SC'},'uf_divergente'],[{...base,municipio:'Rio de Janeiro'},'nome_divergente'],
    [{...base,uf:''},'uf_ausente'],[{...base,municipio:''},'nome_ausente'],
    [{...base,codigo_ibge:'355030'},'formato_invalido'],[{...base,codigo_ibge:'35.50308'},'formato_invalido'],
    [{...base,codigo_ibge:'9999999'},'nao_encontrado'],[{...base,codigo_ibge:'35503080'},'formato_invalido'],[{...base,uf:'SPA'},'uf_ausente']
  ]) assert.equal(checkRecord(input,registry).status,status);
});
test('busca retorna homônimos e respeita UF, código, acento e busca vazia', () => {
  const names = searchRecords(registry,'Bom Jesus').filter(r=>r.municipio==='Bom Jesus');
  assert(names.length>1);
  assert.equal(searchRecords(registry,'3550308')[0].municipio,'São Paulo');
  assert(searchRecords(registry,'sao paulo','SP').some(r=>r.codigo_ibge==='3550308'));
  assert.equal(searchRecords(registry,'3550308','SC').length,0);
  assert.equal(searchRecords(registry,'').length,0);
});
test('CSV aceita BOM, ordem de campos, aspas e separadores suportados', () => {
  assert.deepEqual(parseCsv('\uFEFFuf;municipio;codigo_ibge\r\nSP;"São Paulo";3550308\r\n'),[{uf:'SP',municipio:'São Paulo',codigo_ibge:'3550308'}]);
  const row=parseCsv('codigo_ibge,municipio,uf\n3550308,"nome, com ""aspas""",SP')[0];
  assert.equal(row.municipio,'nome, com "aspas"');
  assert.equal(parseCsv('codigo_ibge;municipio;uf\n3550308;"São\nPaulo";SP')[0].municipio,'São\nPaulo');
});
test('CSV inválido não é corrigido ou truncado silenciosamente', () => {
  for(const csv of ['', 'codigo_ibge;municipio;uf', 'codigo_ibge;uf;uf\n3550308;SP;SP',
    'codigo_ibge;municipio;uf\n3550308;"São Paulo;SP', 'codigo_ibge;municipio;uf\n3550308;São Paulo',
    'codigo_ibge;municipio;uf\n3550308;"São Paulo"x;SP', 'codigo_ibge;municipio;uf\n3550308;São"Paulo;SP']) assert.throws(()=>parseCsv(csv));
  assert.throws(()=>parseCsv('codigo_ibge;municipio;uf\n'+Array(501).fill('3550308;São Paulo;SP').join('\n')),/500/);
  assert.throws(()=>parseCsv('x'.repeat(200001)),/200 mil/);
  assert.equal(parseCsv('codigo_ibge;municipio;uf\n'+Array(500).fill('3550308;São Paulo;SP').join('\n')).length,500);
});
test('exportação oficial faz ida e volta e não contém fórmulas de usuário', () => {
  const subset=registry.slice(0,500), rows=parseCsv(recordsCsv(subset));
  assert.deepEqual(rows,subset.map(({codigo_ibge,municipio,uf})=>({codigo_ibge,municipio,uf})));
});
test('fichas e arquivos cobrem cada registro uma vez, além de UF e método', () => {
  const pages=registryPages(), files=registryFiles();
  assert.equal(pages.length,5571+27+2);
  assert.equal(new Set(pages.map(p=>p.path)).size,pages.length);
  assert.equal(new Set(pages.map(p=>p.title)).size,pages.length);
  for(const r of registry) {
    const key=`referencias/municipios/dados/${r.codigo_ibge}`;
    assert.deepEqual(JSON.parse(files.get(key+'.json')).data,[r]);
    assert.equal(parseCsv(files.get(key+'.csv'))[0].codigo_ibge,r.codigo_ibge);
  }
});
