import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { normalizeName, municipalityPath, recordsCsv } from '../website/municipios-core.js';

const raw = await readFile(new URL('./data/ibge-municipios.json', import.meta.url));
export const registryMeta = JSON.parse(await readFile(new URL('./data/ibge-municipios.meta.json', import.meta.url), 'utf8'));
assert.equal(createHash('sha256').update(raw).digest('hex'), registryMeta.sha256, 'O snapshot do IBGE foi alterado sem atualizar sua procedência.');
export const registry = JSON.parse(raw).map(item => {
  const immediate = item['regiao-imediata'];
  const intermediate = immediate?.['regiao-intermediaria'];
  const state = intermediate?.UF ?? item.microrregiao?.mesorregiao?.UF;
  assert(state && immediate && intermediate, `Região ou UF ausente no registro ${item.id}`);
  return { codigo_ibge: String(item.id), municipio: item.nome, uf: state.sigla, codigo_uf: String(state.id), estado: state.nome,
    regiao: state.regiao.nome, regiao_imediata: immediate.nome, codigo_regiao_imediata: String(immediate.id),
    regiao_intermediaria: intermediate.nome, codigo_regiao_intermediaria: String(intermediate.id) };
}).sort((a, b) => a.municipio.localeCompare(b.municipio, 'pt-BR') || a.uf.localeCompare(b.uf));
assert.equal(registry.length, registryMeta.records);
assert.equal(new Set(registry.map(r => r.codigo_ibge)).size, registry.length);
assert.equal(new Set(registry.map(r => r.uf)).size, 27);
for (const r of registry) {
  assert(/^\d{7}$/.test(r.codigo_ibge) && r.codigo_ibge.startsWith(r.codigo_uf), 'Código/UF inválido: ' + r.codigo_ibge);
  assert(Object.values(r).every(v => typeof v === 'string' && v.trim()), 'Dado incompleto: ' + r.codigo_ibge);
  assert(!/^[=+@\-\t\r\n]/.test(r.municipio), 'Nome não seguro para exportação CSV');
}

export const registryRoot = '/referencias/municipios/';
export const registryStatePath = uf => registryRoot + 'uf/' + uf.toLowerCase() + '/';
const groups = Map.groupBy(registry, r => r.uf);
const names = Map.groupBy(registry, r => normalizeName(r.municipio));
const regions = Map.groupBy(registry, r => r.codigo_regiao_imediata);
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const stamp = registryMeta.collectedOn.split('-').reverse().join('/');
const link = r => `<a href="${municipalityPath(r.codigo_ibge)}">${esc(r.municipio)}/${r.uf} <span>${r.codigo_ibge}</span></a>`;
const list = records => `<ul class="registry-list">${records.map(r => `<li>${link(r)}</li>`).join('')}</ul>`;
const origin = 'https://dropflow.tec.br';
const schema = (path, name) => [{ '@type': 'CollectionPage', '@id': origin + path + '#pagina', name }];
const provenance = `<p class="registry-note">Fonte: <a href="${registryMeta.sourceUrl}">API de Localidades do IBGE</a>. Base consultada em <time datetime="${registryMeta.collectedOn}">${stamp}</time>. A consulta não é em tempo real. <a href="${registryRoot}metodologia/">Veja método, campos e limites</a>.</p>`;
const tools = (record) => `<section class="registry-tools" aria-labelledby="conferir"><h2 id="conferir">Conferir um cadastro${record ? ' para ' + esc(record.municipio) : ''}</h2>
  <p>Compare código, nome e UF com esta base. Acentos e maiúsculas não impedem a conferência; divergências não são corrigidas automaticamente.</p>
  <form data-registry-check${record ? ` data-expected="${record.codigo_ibge}"` : ''} hidden><div class="registry-fields">
  <label>Código IBGE<input name="codigo_ibge" inputmode="numeric" maxlength="32" required autocomplete="off" placeholder="Sete dígitos"></label>
  <label>Município<input name="municipio" required maxlength="150" autocomplete="off"${record ? ` value="${esc(record.municipio)}"` : ''}></label>
  <label>UF<input name="uf" required maxlength="32" autocomplete="off"${record ? ` value="${record.uf}"` : ''}></label></div>
  <button class="button" type="submit">Conferir cadastro</button><div class="registry-result" role="status" aria-live="polite" data-result></div></form>
  <noscript><p>Ative o JavaScript para usar a conferência automática. Os dados, links e downloads continuam disponíveis nesta página.</p></noscript>
  <p class="registry-note">O preenchimento é processado no navegador e não é enviado à DropFlow. Esta conferência não valida CEP, endereço, inscrição fiscal ou regras do seu ERP.</p></section>`;
const batch = `<section class="registry-tools" aria-labelledby="conferir-lote"><h2 id="conferir-lote">Conferir uma planilha antes da importação</h2><p>Copie apenas código IBGE, município e UF, com o cabeçalho abaixo. Use vírgula ou ponto e vírgula e até 500 registros. Não cole nomes de clientes, endereços ou outros dados pessoais.</p>
  <pre><code>codigo_ibge;municipio;uf\n4208203;Itajaí;SC\n3550308;São Paulo;SP</code></pre>
  <form data-registry-batch hidden><label for="csv-cadastros">Dados do CSV</label><textarea id="csv-cadastros" name="csv" rows="7" required maxlength="200000" spellcheck="false" autocomplete="off"></textarea><button class="button" type="submit">Conferir planilha</button><div data-result role="status" aria-live="polite"></div><div data-report></div></form>
  <noscript><p>A conferência em lote precisa de JavaScript. Use o diretório e os downloads para consultar manualmente.</p></noscript>
  <p class="registry-note">As linhas são processadas localmente e não ficam salvas após sair da página. O relatório em JSON identifica divergências; ele não altera seu ERP nem substitui o arquivo original.</p></section>`;

export function registryPages() {
  const result = [];
  const push = (path, title, description, body, parents, extra = []) => result.push({ path, title, description, body: `<div class="registry">${body}</div>`, parents, schema: extra });
  const title = 'Consulta de códigos IBGE para cadastros e integrações';
  const stateLinks = [...groups].sort(([a], [b]) => a.localeCompare(b)).map(([uf, rows]) => `<li><a href="${registryStatePath(uf)}">${esc(rows[0].estado)} (${uf})</a><span>${rows.length} ${rows.length === 1 ? 'registro' : 'registros'}</span></li>`).join('');
  push(registryRoot, title, 'Encontre códigos IBGE, confira município e UF e valide planilhas antes de integrar cadastros. Base oficial com exportação CSV e JSON, sem envio dos dados preenchidos.',
    `<section class="intro"><p class="eyebrow">Referência para integração de dados</p><h1>${title}</h1><p class="lead">Encontre o município certo antes de conectar formulários, CRM e ERP. Consulte ${registry.length.toLocaleString('pt-BR')} registros, diferencie nomes iguais e confira sua planilha no navegador.</p>${provenance}</section>
    <section class="registry-tools"><h2>Buscar por nome, código ou UF</h2><form data-registry-search hidden><div class="registry-fields"><label>Município ou código<input name="query" maxlength="150" placeholder="Ex.: Timbó ou 4218202" autocomplete="off"></label><label>UF<select name="uf"><option value="">Todas as UFs</option>${[...groups.keys()].sort().map(uf => `<option value="${uf}">${uf}</option>`).join('')}</select></label></div><button class="button" type="submit">Buscar município</button><p data-result role="status" aria-live="polite"></p><div data-matches></div><button type="button" class="button secondary" data-more hidden>Mostrar mais resultados</button></form><noscript><p>Escolha a UF abaixo para consultar sem JavaScript.</p></noscript></section>
    <section class="section"><h2>Consultar por unidade da federação</h2><ul class="registry-state-list">${stateLinks}</ul></section>${tools()}${batch}
    <section class="section"><h2>Baixar a base de referência</h2><p>Os arquivos contêm dados públicos. O CSV usa três colunas; o JSON inclui regiões, fonte e data. Os nomes dos campos são um modelo da DropFlow, não um contrato de API do seu fornecedor.</p><div class="actions"><a class="button secondary" download href="${registryRoot}dados/municipios.csv">Baixar CSV completo</a><a class="button secondary" download href="${registryRoot}dados/municipios.json">Baixar JSON completo</a></div><p><a href="/guias/validar-importacao-de-planilhas/">Como validar uma importação de planilha</a> · <a href="/servicos/integracao-de-sistemas/">Planejar a integração dos cadastros</a></p></section>`, [], schema(registryRoot, title));

  for (const [uf, rows] of groups) {
    const path = registryStatePath(uf), state = rows[0].estado;
    const grouped = Map.groupBy(rows, r => r.regiao_imediata);
    const title = `Códigos IBGE de ${state} (${uf}): consulta por município`;
    push(path, title, `Consulte ${rows.length} registros de ${state}, confira códigos IBGE e nomes por região imediata e baixe o cadastro de ${uf} em CSV ou JSON.`,
      `<section class="intro"><p class="eyebrow">Cadastro municipal · ${uf}</p><h1>Códigos IBGE de ${esc(state)}</h1><p class="lead">${rows.length} ${rows.length === 1 ? 'registro' : 'registros'} da UF ${uf}, com prefixo IBGE ${rows[0].codigo_uf}. Escolha uma localidade para conferir o código e identificar nomes semelhantes em outras UFs.</p>${provenance}<div class="actions"><a class="button secondary" download href="${registryRoot}dados/${uf.toLowerCase()}.csv">Baixar CSV de ${uf}</a><a class="button secondary" download href="${registryRoot}dados/${uf.toLowerCase()}.json">Baixar JSON de ${uf}</a><a href="${registryRoot}">Buscar em todas as UFs</a></div></section>
      ${[...grouped].sort(([a], [b]) => a.localeCompare(b, 'pt-BR')).map(([name, members]) => `<section class="section"><h2>${esc(name)}</h2><p>Região Geográfica Imediata · ${members.length} registro(s) nesta base.</p>${list(members)}</section>`).join('')}`,
      [['Referência municipal', registryRoot]], schema(path, title));
  }

  for (const record of registry) {
    const r = record, path = municipalityPath(r.codigo_ibge), sameName = names.get(normalizeName(r.municipio)).filter(item => item !== r);
    const region = regions.get(r.codigo_regiao_imediata).filter(item => item !== r);
    const payload = { codigo_ibge: r.codigo_ibge, municipio: r.municipio, uf: r.uf };
    const title = `${r.municipio}/${r.uf}: código IBGE ${r.codigo_ibge} e cadastro`;
    const source = `https://servicodados.ibge.gov.br/api/v1/localidades/municipios/${r.codigo_ibge}`;
    const cases = sameName.length ? `<h2>Não confunda municípios com o mesmo nome</h2><p>Além de ${esc(r.municipio)}/${r.uf}, esta base contém ${sameName.length} registro(s) cujo nome coincide após normalizar acentos e pontuação. A sigla da UF e o código distinguem os cadastros.</p>${list(sameName)}`
      : `<h2>Conferência do nome no cadastro</h2><p>No snapshot de ${stamp}, não há outro nome equivalente a ${esc(r.municipio)} após normalizar acentos e pontuação. Ainda assim, use o código ${r.codigo_ibge} como identificador e confira a UF ${r.uf}; nomes livres podem conter abreviações ou erros de digitação.</p>`;
    push(path, title, `Código IBGE ${r.codigo_ibge}: ${r.municipio}, ${r.estado} (${r.uf}). Confira o cadastro, a região ${r.regiao_imediata} e exporte os dados em CSV ou JSON.`,
      `<section class="intro"><p class="eyebrow">Ficha de referência · ${r.uf}</p><h1>${esc(r.municipio)}/${r.uf}: código IBGE <span class="registry-code">${r.codigo_ibge}</span></h1><p class="lead">Confira a associação entre município, código e UF antes de importar ou sincronizar um cadastro. Os dados abaixo vêm do registro oficial e os exemplos de conferência foram organizados pela DropFlow.</p>${provenance}</section>
      <section class="registry-summary" aria-label="Dados do cadastro"><dl>${[['Código IBGE',r.codigo_ibge],['Nome no IBGE',r.municipio],['UF',`${r.estado} (${r.uf})`],['Código da UF',r.codigo_uf],['Grande Região',r.regiao],['Região Geográfica Imediata',`${r.regiao_imediata} (${r.codigo_regiao_imediata})`],['Região Geográfica Intermediária',`${r.regiao_intermediaria} (${r.codigo_regiao_intermediaria})`]].map(([key, value]) => `<div><dt>${key}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl><p><a href="${source}">Abrir este registro na API do IBGE</a></p></section>
      ${tools(r)}<section class="section">${cases}</section>
      <section class="section"><h2>Registro pronto para conferir o mapeamento</h2><p>Exemplo de estrutura com os dados oficiais de ${esc(r.municipio)}/${r.uf}. Guarde o código como texto para preservar o identificador. Relacione as três chaves aos campos reais do seu sistema antes da importação.</p><pre><code>${esc(JSON.stringify(payload,null,2))}</code></pre><div class="actions"><a class="button secondary" download href="${registryRoot}dados/${r.codigo_ibge}.json">Baixar registro JSON</a><a class="button secondary" download href="${registryRoot}dados/${r.codigo_ibge}.csv">Baixar registro CSV</a></div></section>
      <section class="section"><h2>O que conferir neste registro</h2><ol class="service-workflow"><li>O campo de município deve receber <strong>${r.codigo_ibge}</strong>, com sete dígitos. O código da UF <strong>${r.codigo_uf}</strong> e o código da região imediata <strong>${r.codigo_regiao_imediata}</strong> são campos diferentes.</li><li>Confira a combinação <strong>${esc(r.municipio)} + ${r.uf}</strong>. Um código existente com o nome ou a UF de outra localidade continua sendo uma divergência.</li><li>Importe uma amostra e leia o registro gravado no destino. Confira se o sistema preservou o identificador e não substituiu a localidade pela primeira sugestão do nome.</li></ol><p>Esta ficha não determina código fiscal, CEP, cobertura de entrega ou existência de cliente. Para cadastros históricos ou mudanças territoriais, consulte a vigência na fonte oficial.</p><p><a href="/guias/validar-importacao-de-planilhas/">Preparar uma importação com relatório de erros</a> · <a href="${registryRoot}#conferir-lote">Conferir até 500 registros</a></p></section>
      <section class="section"><h2>Outros registros da região imediata</h2>${region.length ? list(region.slice(0,8)) + `<p>Este recorte usa a classificação do IBGE, não distância geográfica nem rota de atendimento. <a href="${registryStatePath(r.uf)}">Ver o cadastro completo de ${esc(r.estado)}</a>.</p>` : `<p>Não há outro registro nesta região imediata no snapshot. <a href="${registryStatePath(r.uf)}">Consultar a UF ${r.uf}</a>.</p>`}</section>
      <section class="section"><h2>Precisa conectar cadastros entre sistemas?</h2><p>A DropFlow avalia origem dos dados, chaves de identificação, regras de atualização e tratamento de divergências. Esta ficha é uma ferramenta de consulta; não indica presença física ou projeto realizado em ${esc(r.municipio)}.</p><a href="/servicos/integracao-de-sistemas/">Conhecer o escopo de integração de sistemas</a></section>`,
      [['Referência municipal',registryRoot],[r.estado,registryStatePath(r.uf)]]);
  }
  const methodPath = registryRoot+'metodologia/';
  push(methodPath,'Origem e método da base de municípios para integração','Entenda a fonte IBGE, a data do snapshot, os campos exportados, a comparação de nomes e os limites da conferência de cadastros municipais da DropFlow.',
    `<section class="intro"><p class="eyebrow">Transparência da referência</p><h1>Origem, método e limites dos dados</h1><p class="lead">Esta seção ajuda a resolver identificação de municípios em cadastros. Os dados são do IBGE; a pesquisa, a conferência em lote e os formatos de exportação são recursos da DropFlow.</p></section>
    <section class="section"><h2>Fonte e data</h2><p>Foram consultados ${registry.length.toLocaleString('pt-BR')} registros no endpoint de municípios da API de Localidades do IBGE em ${stamp}. O snapshot contém as 27 UFs, com nomes, códigos e divisões regionais fornecidos pela API. A contagem representa registros do endpoint e inclui localidades com organização administrativa própria, como Brasília e Fernando de Noronha; não é uma classificação jurídica municipal.</p><p><a href="${registryMeta.sourceUrl}">Consultar a resposta original</a> · <a href="${registryMeta.referenceUrl}">Tabela de códigos no IBGE</a></p><p>A consulta exibida é estática e não garante que o IBGE não tenha alterado um registro depois dessa data. Não misturamos esta base com os indicadores econômicos de 2021 e populacionais de 2022 das páginas de atendimento.</p></section>
    <section class="section"><h2>Transformações e campos</h2><p>O código de município e os códigos regionais foram convertidos em texto. Os nomes e siglas foram preservados. As regiões imediata e intermediária vêm dos campos correspondentes da API; não são mesorregiões, microrregiões ou municípios vizinhos por distância.</p><dl class="registry-dictionary">${[['codigo_ibge','Identificador de sete dígitos do registro municipal.'],['municipio','Nome fornecido pelo IBGE.'],['uf e codigo_uf','Sigla e identificador da unidade da federação.'],['estado e regiao','Nome da UF e da Grande Região.'],['regiao_imediata e codigo_regiao_imediata','Nome e código da Região Geográfica Imediata.'],['regiao_intermediaria e codigo_regiao_intermediaria','Nome e código da Região Geográfica Intermediária.']].map(([key,value])=>`<div><dt>${key}</dt><dd>${value}</dd></div>`).join('')}</dl><p>O CSV usa apenas codigo_ibge, municipio e uf, separado por ponto e vírgula, em UTF-8 com BOM. O JSON traz a procedência e os dados. Os formatos são auxiliares: confirme os campos e tipos exigidos pela API de destino.</p></section>
    <section class="section"><h2>Como a conferência decide</h2><ol class="service-workflow"><li>Exige sete dígitos e procura o código exato no snapshot. Não completa dígitos nem usa um cálculo de dígito verificador para presumir existência.</li><li>Compara a UF informada com a UF do registro encontrado.</li><li>Compara o nome, ignorando maiúsculas, acentos e pontuação. Abreviações, aliases e nomes históricos não são resolvidos automaticamente.</li><li>Informa divergências sem substituir registros. O responsável deve revisar os dados de origem antes de importar.</li></ol><p>Correspondência significa consistência com este snapshot, não aprovação fiscal, validação de endereço ou garantia de aceitação por um ERP.</p></section>
    <section class="section"><h2>Privacidade e uso em lote</h2><p>A ferramenta carrega uma cópia pública da base e processa a digitação no navegador. Não envia os campos preenchidos, não usa armazenamento local e não transmite planilhas para IA. Ao navegar, o servidor recebe as requisições normais das páginas e arquivos públicos. O relatório baixado é responsabilidade de quem o salva.</p><p>O limite é de 500 registros e 200 mil caracteres por lote. Linhas duplicadas são conferidas individualmente; não há deduplicação ou gravação em sistemas externos. Aspas ou colunas inválidas interrompem a leitura com uma mensagem. O relatório JSON não executa fórmulas de planilha.</p></section>
    <section class="section"><h2>Atualização e correção</h2><p>A manutenção compara a resposta oficial, os códigos e as associações antes de publicar uma nova fotografia da base. Códigos removidos ou alterados precisam de análise de vigência; não são silenciosamente atribuídos a outra localidade. Encontrou divergência? Informe o código e a fonte pública pelo <a href="/contato/">canal da DropFlow</a>.</p><p>Fonte oficial não implica parceria, certificação ou endosso do IBGE. As fichas não constituem estudos econômicos locais nem páginas de filiais.</p><a href="${registryRoot}">Consultar e conferir cadastros</a></section>`, [['Referência municipal',registryRoot]]);
  return result;
}

export function registryFiles() {
  const files = new Map();
  const pack = data => JSON.stringify({ source: registryMeta.sourceUrl, collectedOn: registryMeta.collectedOn, data });
  const add = (name, rows) => { files.set(`referencias/municipios/dados/${name}.json`,pack(rows)); files.set(`referencias/municipios/dados/${name}.csv`,recordsCsv(rows)); };
  add('municipios',registry);
  for (const [uf, rows] of groups) add(uf.toLowerCase(),rows);
  for (const row of registry) add(row.codigo_ibge,[row]);
  return files;
}
