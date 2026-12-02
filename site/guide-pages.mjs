import { guides, guideTopics, guideSources, guideDate } from './guides.mjs';

const escape = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export const guidePath = (guide) => '/guias/' + guide.slug + '/';
export const guideCards = (items) => '<div class="cards guide-cards">' + items.map(guide => `<article class="card"><p class="tag">${escape(guideTopics[guide.topic])}</p><h3><a href="${guidePath(guide)}">${escape(guide.title)}</a></h3><p>${escape(guide.description)}</p></article>`).join('') + '</div>';

export function validateGuides(services) {
  const seen = new Set();
  for (const guide of guides) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(guide.slug) || seen.has(guide.slug)) throw new Error('Slug de guia inválido ou repetido: ' + guide.slug);
    seen.add(guide.slug);
    if (!guideTopics[guide.topic] || !services.some(s => s.slug === guide.service)) throw new Error('Guia sem tema ou serviço válido: ' + guide.slug);
    for (const field of ['title', 'description', 'answer', 'context', 'caution']) {
      if (!guide[field]?.trim()) throw new Error('Campo ausente: ' + field + ' em ' + guide.slug);
    }
    if (!guide.steps?.length || !guide.checks?.length || !guide.example?.rows?.length) throw new Error('Guia incompleto: ' + guide.slug);
    if (guide.example.rows.some(row => row.length !== guide.example.headers.length)) throw new Error('Tabela incompleta: ' + guide.slug);
    for (const source of guide.sources ?? []) if (!guideSources[source]) throw new Error('Fonte desconhecida: ' + source);
  }
}

export function guideDirectory() {
  return `<section class="intro"><p class="eyebrow">Biblioteca de implantação</p><h1>Guias para conectar processos, sistemas e pessoas</h1><p class="lead">Encontre critérios de decisão, exemplos e roteiros de verificação para planejar automações e integrações na sua empresa.</p></section>
  <nav class="guide-topics" aria-label="Temas dos guias">${Object.entries(guideTopics).map(([id, title]) => `<a href="#${id}">${escape(title)}</a>`).join('')}</nav>
  ${Object.entries(guideTopics).map(([id, title]) => `<section class="section" id="${id}"><h2>${escape(title)}</h2>${guideCards(guides.filter(g => g.topic === id))}</section>`).join('')}`;
}

export function guideArticle(guide, service, contact) {
  const example = guide.example;
  const sections = [['ponto-de-partida', 'O que definir antes'], ['passo-a-passo', 'Como organizar'], ['exemplo', 'Exemplo aplicado'], ['cuidados', 'Cuidados'], ['verificacao', 'Como verificar']];
  const related = guides.filter(item => item.slug !== guide.slug && item.topic === guide.topic).slice(0, 3);
  const sources = (guide.sources ?? []).map(id => guideSources[id]);
  const dateLabel = guideDate.split('-').reverse().join('/');
  const numbered = (items) => '<ol class="service-workflow">' + items.map(item => '<li>' + escape(item) + '</li>').join('') + '</ol>';
  return `<article class="guide-article">
    <header class="intro guide-header"><p class="eyebrow">${escape(guideTopics[guide.topic])}</p><h1>${escape(guide.title)}</h1><p class="lead">${escape(guide.answer)}</p><p class="guide-byline">Por <a href="/sobre/">DropFlow</a> · Publicado em <time datetime="${guideDate}">${dateLabel}</time></p></header>
    <nav class="guide-toc" aria-label="Neste guia"><strong>Neste guia</strong><ul>${sections.map(([id, title]) => `<li><a href="#${id}">${title}</a></li>`).join('')}</ul></nav>
    <section class="guide-section" id="ponto-de-partida"><h2>O que definir antes</h2><p>${escape(guide.context)}</p></section>
    <section class="guide-section" id="passo-a-passo"><h2>Como organizar o processo</h2>${numbered(guide.steps)}</section>
    <section class="guide-section" id="exemplo"><h2>Exemplo aplicado</h2><div class="guide-table-scroll" role="region" aria-label="Tabela do exemplo" tabindex="0"><table><caption>${escape(example.caption)}</caption><thead><tr>${example.headers.map(header => '<th scope="col">' + escape(header) + '</th>').join('')}</tr></thead><tbody>${example.rows.map(row => '<tr>' + row.map((cell, i) => i === 0 ? '<th scope="row">' + escape(cell) + '</th>' : '<td>' + escape(cell) + '</td>').join('') + '</tr>').join('')}</tbody></table></div></section>
    <section class="guide-section guide-caution" id="cuidados"><h2>Cuidados para a implantação</h2><p>${escape(guide.caution)}</p></section>
    <section class="guide-section" id="verificacao"><h2>Como verificar antes de ampliar</h2>${numbered(guide.checks)}${guide.slug === 'validar-importacao-de-planilhas' ? '<p>Para colunas de município, use a <a href="/referencias/municipios/#conferir-lote">conferência de códigos IBGE, nomes e UFs</a>. A ferramenta processa até 500 registros no navegador e aponta divergências antes da importação.</p>' : ''}<p class="guide-note">Os exemplos são ilustrativos. As verificações acima são um roteiro para a sua implantação, não resultados de testes realizados no seu ambiente. Recursos e integrações dependem dos sistemas envolvidos.</p></section>
    ${sources.length ? `<section class="guide-section guide-sources"><h2>Referências técnicas</h2><ul>${sources.map(([name, url]) => `<li><a href="${escape(url)}">${escape(name)}</a></li>`).join('')}</ul><p>Consulte a documentação da versão utilizada ao implementar.</p></section>` : ''}
    <section class="guide-section"><h2>Aplicar à sua operação</h2><p>Veja o escopo de <a href="/servicos/${service.slug}/">${escape(service.name.toLowerCase())}</a> e leve ao diagnóstico um exemplo do processo, as ferramentas envolvidas e a principal dificuldade.</p><a class="button" href="${contact}?text=${encodeURIComponent('Olá! Li o guia "' + guide.title + '" e quero avaliar esse processo na minha empresa.')}">Conversar sobre este processo</a></section>
  </article>
  <section class="section"><h2>Continue a leitura</h2>${guideCards(related)}<p><a href="/guias/">Ver todos os guias</a></p></section>`;
}
