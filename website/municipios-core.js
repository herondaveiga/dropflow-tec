// Regras compartilhadas entre a ferramenta pública e os testes, sem rede ou armazenamento.
export const normalizeName = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').replace(/[^a-z0-9]+/g, ' ').trim();
export const municipalityPath = code => '/referencias/municipios/' + code + '/';

export function checkRecord(input, records) {
  const code = String(input.codigo_ibge ?? '').trim();
  const uf = String(input.uf ?? '').trim().toUpperCase();
  const name = String(input.municipio ?? '').trim();
  if (!/^\d{7}$/.test(code)) return { status: 'formato_invalido', message: 'Informe o código IBGE com exatamente sete dígitos, sem pontuação.' };
  const record = records.find(item => item.codigo_ibge === code);
  if (!record) return { status: 'nao_encontrado', message: 'Código não encontrado no snapshot consultado. Confira a fonte oficial antes de corrigir ou descartar o registro.' };
  if (!/^[A-Z]{2}$/.test(uf)) return { status: 'uf_ausente', message: 'Informe a sigla da UF com duas letras para conferir a associação.', record };
  if (uf !== record.uf) return { status: 'uf_divergente', message: `Este código pertence a ${record.municipio}/${record.uf}; a UF informada foi ${uf}.`, record };
  if (!name) return { status: 'nome_ausente', message: `Código e UF correspondem a ${record.municipio}/${record.uf}. Falta informar o nome para concluir a conferência.`, record };
  if (normalizeName(name) !== normalizeName(record.municipio)) return { status: 'nome_divergente', message: `O nome informado não corresponde a ${record.municipio}/${record.uf}. Revise a origem antes de substituir.`, record };
  return { status: 'conferido', message: `Código, UF e nome conferidos: ${record.municipio}/${record.uf}. Use a grafia oficial na exportação.`, record };
}

export function searchRecords(records, query, uf = '') {
  const needle = normalizeName(query);
  if (!needle && !uf) return [];
  const words = needle.split(' ').filter(Boolean);
  return records.filter(record => (!uf || record.uf === uf) && words.every(word => normalizeName(`${record.municipio} ${record.uf} ${record.codigo_ibge}`).includes(word)))
    .sort((a, b) => Number(b.codigo_ibge === needle || normalizeName(b.municipio) === needle) - Number(a.codigo_ibge === needle || normalizeName(a.municipio) === needle) || a.municipio.localeCompare(b.municipio, 'pt-BR') || a.uf.localeCompare(b.uf));
}

// CSV com vírgula ou ponto e vírgula; aceita aspas escapadas e quebra de linha em campo.
// Campos duplicados, aspas quebradas e excesso de linhas são rejeitados, não corrigidos silenciosamente.
export function parseCsv(text, limit = 500) {
  if (text.length > 200000) throw new Error('Use até 200 mil caracteres por conferência. Divida a planilha em lotes.');
  text = text.replace(/^\uFEFF/, '');
  const firstLine = text.split(/\r?\n/, 1)[0];
  const delimiter = firstLine.includes(';') ? ';' : ',';
  const rows = [];
  let row = [], field = '', quoted = false, closed = false;
  const endField = () => { row.push(field); field = ''; closed = false; };
  const endRow = () => {
    endField();
    if (row.some(value => value.trim())) rows.push(row);
    row = [];
    if (rows.length > limit + 1) throw new Error(`Use até ${limit} registros por conferência.`);
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') { quoted = false; closed = true; }
      else field += c;
    } else if (c === delimiter) endField();
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; endRow(); }
    else if (c === '"') { if (field || closed) throw new Error('Aspas fora de posição no CSV. Exporte novamente com os campos entre aspas quando necessário.'); quoted = true; }
    else { if (closed) throw new Error('Há texto depois do fechamento de aspas no CSV.'); field += c; }
  }
  if (quoted) throw new Error('Há um campo com aspas não fechadas no CSV.');
  if (field || row.length || closed) endRow();
  if (!rows.length) throw new Error('Cole o cabeçalho e pelo menos um registro.');
  const headers = rows.shift().map(value => value.trim().toLowerCase());
  const required = ['codigo_ibge', 'municipio', 'uf'];
  if (headers.length !== 3 || required.some(key => headers.filter(h => h === key).length !== 1)) throw new Error('Use apenas as três colunas: codigo_ibge, municipio e uf. A ordem pode variar.');
  if (!rows.length) throw new Error('Inclua pelo menos um registro depois do cabeçalho.');
  return rows.map((values, index) => {
    if (values.length !== headers.length) throw new Error(`O registro ${index + 1} não tem três campos. Confira separadores e aspas.`);
    return Object.fromEntries(headers.map((key, i) => [key, values[i].trim()]));
  });
}

export function recordsCsv(records) {
  const quote = value => '"' + String(value).replaceAll('"', '""') + '"';
  return '\uFEFFcodigo_ibge;municipio;uf\r\n' + records.map(record => [record.codigo_ibge, record.municipio, record.uf].map(quote).join(';')).join('\r\n') + '\r\n';
}
