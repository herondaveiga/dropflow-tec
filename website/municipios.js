import { checkRecord, searchRecords, parseCsv, municipalityPath } from './municipios-core.js';

let dataPromise;
async function loadRecords() {
  if (!dataPromise) dataPromise = fetch('/referencias/municipios/dados/municipios.json')
    .then(response => { if (!response.ok) throw new Error('Falha ao carregar a base.'); return response.json(); })
    .then(value => { if (!Array.isArray(value.data) || !value.data.length) throw new Error('Base indisponível.'); return value; })
    .catch(error => { dataPromise = undefined; throw error; });
  return dataPromise;
}
const element = (tag, text) => { const node = document.createElement(tag); if (text) node.textContent = text; return node; };
const recordLink = record => { const node = element('a', `${record.municipio}/${record.uf} · ${record.codigo_ibge}`); node.href = municipalityPath(record.codigo_ibge); return node; };
async function withBusy(form, work) {
  const button = form.querySelector('[type="submit"]');
  const result = form.querySelector('[data-result]');
  button.disabled = true; form.setAttribute('aria-busy','true');
  result.textContent = 'Carregando a base e conferindo os dados…';
  try { await work(result); }
  catch { result.textContent = 'Não foi possível carregar a base. Tente novamente ou use os links de consulta e downloads da página.'; }
  finally { button.disabled = false; form.removeAttribute('aria-busy'); }
}

for (const form of document.querySelectorAll('[data-registry-check]')) {
  form.hidden = false;
  form.addEventListener('submit', event => {
    event.preventDefault();
    withBusy(form, async output => {
      const { data, collectedOn } = await loadRecords();
      const result = checkRecord(Object.fromEntries(new FormData(form)), data);
      output.replaceChildren(element('p', result.message));
      if (result.record) output.append(recordLink(result.record));
      if (result.record && form.dataset.expected && result.record.codigo_ibge !== form.dataset.expected) output.append(element('p', 'Atenção: o código consultado pertence a uma localidade diferente da ficha aberta.'));
      output.append(element('p', 'Base consultada em ' + collectedOn.split('-').reverse().join('/') + '.'));
    });
  });
}

for (const form of document.querySelectorAll('[data-registry-search]')) {
  form.hidden = false;
  let matches = [], shown = 0;
  const container = form.querySelector('[data-matches]');
  const more = form.querySelector('[data-more]');
  const output = form.querySelector('[data-result]');
  const render = () => {
    const list = element('ul'); list.className = 'registry-list';
    for (const record of matches.slice(shown, shown + 40)) { const row = element('li'); row.append(recordLink(record)); list.append(row); }
    container.append(list); shown = Math.min(shown + 40, matches.length);
    output.textContent = `${matches.length} resultado(s). Exibindo ${shown}. Confirme a UF antes de escolher.`;
    more.hidden = shown >= matches.length;
  };
  more.addEventListener('click', render);
  form.addEventListener('submit', event => {
    event.preventDefault();
    container.replaceChildren(); more.hidden = true; shown = 0;
    const fields = new FormData(form), query = fields.get('query').trim(), uf = fields.get('uf');
    if (!query && !uf) { output.textContent = 'Digite um nome ou código, ou escolha uma UF.'; return; }
    withBusy(form, async () => {
      const { data } = await loadRecords();
      matches = searchRecords(data, query, uf);
      if (matches.length) render();
      else output.textContent = 'Nenhum registro encontrado nesta base. Confira a grafia e a UF; abreviações e nomes históricos podem não coincidir.';
    });
  });
}

for (const form of document.querySelectorAll('[data-registry-batch]')) {
  form.hidden = false;
  let downloadUrl;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const output = form.querySelector('[data-result]'), report = form.querySelector('[data-report]');
    report.replaceChildren();
    if (downloadUrl) { URL.revokeObjectURL(downloadUrl); downloadUrl = undefined; }
    let rows;
    try { rows = parseCsv(new FormData(form).get('csv')); }
    catch (error) { output.textContent = error.message; return; }
    withBusy(form, async () => {
      const { data, collectedOn, source } = await loadRecords();
      const results = rows.map((input, index) => ({ registro: index + 1, ...checkRecord(input, data) }));
      const success = results.filter(result => result.status === 'conferido').length;
      output.textContent = `${rows.length} registro(s) conferido(s): ${success} com correspondência e ${rows.length - success} com pendência. Nenhum dado foi alterado.`;
      const scroll = element('div'); scroll.className = 'guide-table-scroll'; scroll.tabIndex = 0; scroll.setAttribute('role','region'); scroll.setAttribute('aria-label','Resultado da conferência');
      const table = element('table'), caption = element('caption','Resultado por registro do arquivo informado');
      table.append(caption);
      const head = element('thead'), header = element('tr');
      for (const text of ['Registro','Resultado','Referência']) { const th = element('th',text); th.scope = 'col'; header.append(th); }
      head.append(header); table.append(head);
      const body = element('tbody');
      for (const result of results) {
        const tr = element('tr'), th = element('th',String(result.registro)); th.scope = 'row';
        const reference = element('td'); if (result.record) reference.append(recordLink(result.record)); else reference.textContent = 'Não identificada';
        tr.append(th, element('td', result.message), reference); body.append(tr);
      }
      table.append(body); scroll.append(table); report.append(scroll);
      downloadUrl = URL.createObjectURL(new Blob([JSON.stringify({ source, collectedOn, results },null,2)], {type:'application/json;charset=utf-8'}));
      const download = element('a','Baixar relatório JSON'); download.href = downloadUrl; download.download = 'conferencia-municipios.json'; download.className = 'button secondary'; report.append(download);
    });
  });
}
