import { homePage } from './home.mjs';
import { commercialContent } from './commercial-content.mjs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cities as localCities, services } from './content.mjs';
import { municipalContent } from './municipal-content.mjs';
import { serviceGuides } from './service-guides.mjs';
import { guides, guideTopics, guideDate } from './guides.mjs';
import { guidePath, guideCards, guideDirectory, guideArticle, validateGuides } from './guide-pages.mjs';
import { registryPages, registryFiles, registryRoot } from './municipality-registry.mjs';

validateGuides(services);

const { states, municipalities } = JSON.parse(await readFile(new URL('./municipalities.json', import.meta.url), 'utf8'));
const cities = municipalities.map((row) => {
  const city = municipalContent(row, states);
  const localCity = localCities.find((item) => item.slug === city.slug);
  return { ...city, ...localCity, featuredLocally: Boolean(localCity) };
});
const collator = new Intl.Collator('pt-BR');
const citiesByState = Map.groupBy(cities, (city) => city.uf);
const citiesByRegion = Map.groupBy(cities, (city) => city.uf + ':' + city.region);

const origin = 'https://dropflow.tec.br';
const contact = 'https://wa.me/5547997676672';
const whatsappIcon = '<svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.6a8 8 0 0 1-11.7 7.1L4 20l1.3-4.3A8 8 0 1 1 20 11.6Z"/><path d="M9 8.2c-.6-.1-1 .5-1 1.2 0 2.7 3.1 5.8 5.8 5.8.7 0 1.3-.4 1.2-1l-1.8-1c-.3-.2-.5 0-.8.3l-.2.2a6 6 0 0 1-2.9-2.9l.2-.2c.3-.3.5-.5.3-.8Z"/></svg>';
const pages = new Map();
const servicePath = (service) => '/servicos/' + service.slug + '/';
const cityPath = (city) => '/cidades/' + city.slug + '/';
const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const org = {
  '@type': 'Organization', '@id': origin + '/#organizacao', name: 'DropFlow', url: origin,
  description: 'Automação de processos, integração de sistemas e inteligência artificial para empresas.',
  email: 'contato@dropflow.com.br', telephone: '+5547997676672',
  sameAs: ['https://dropflow.com.br/'],
  contactPoint: { '@type': 'ContactPoint', telephone: '+5547997676672', contactType: 'Atendimento comercial', availableLanguage: 'pt-BR', url: origin + '/contato/' }
};
const cityLink = (city) => '<a href="' + cityPath(city) + '">' + escape(city.name) + '</a>';
const list = (items) => '<ul class="points">' + items.map((item) => '<li>' + item + '</li>').join('') + '</ul>';
const navigation = '<a href="/#solucoes">Soluções</a><a href="/#crmwhats">CRMWhats</a><a href="/#metodo">Como funciona</a><a href="/#conteudos">Conteúdos</a>';

const serviceCards = (items) => '<div class="cards">' + items.map((item) => `
  <article class="card"><span class="icon" aria-hidden="true">${item.icon}</span>
  <h3><a href="${servicePath(item)}">${item.name}</a></h3><p>${item.description}</p>
  <a class="detail" aria-label="Ver escopo de ${item.name}" href="${servicePath(item)}">Ver escopo</a></article>`).join('') + '</div>';

const cityCards = (items) => '<div class="cards city-cards">' + items.map((item) => `
  <article class="card"><p class="tag">${item.state ?? 'Santa Catarina'}</p><h3>${cityLink(item)}</h3>
  <p>${item.description}</p></article>`).join('') + '</div>';

const closing = `<section class="closing"><div><h2>Qual processo precisa funcionar melhor?</h2>
  <p>Conte quais ferramentas sua equipe usa e onde o trabalho fica parado.</p></div>
  <a class="button" href="/contato/">Pedir diagnóstico</a></section>`;

function addPage(path, title, description, body, parents = [], schema = [], registryAssets = false) {
  if (pages.has(path)) throw new Error('URL repetida: ' + path);
  const canonical = origin + path;
  const article = schema.find(item => item['@type'] === 'Article');
  const crumbs = path === '/' ? [] : [['Início', '/'], ...parents, [title, path]];
  const breadcrumbs = crumbs.length ? '<nav class="crumbs" aria-label="Caminho da página">' +
    crumbs.map(([label, url], index) => index === crumbs.length - 1
      ? '<span aria-current="page">' + escape(label) + '</span>'
      : '<a href="' + url + '">' + escape(label) + '</a>').join('<span aria-hidden="true">/</span>') + '</nav>' : '';
  const graph = [org, { '@type': 'WebSite', '@id': origin + '/#site', url: origin, name: 'DropFlow', inLanguage: 'pt-BR', publisher: { '@id': org['@id'] } },
    { '@type': path === '/sobre/' ? 'AboutPage' : path === '/contato/' ? 'ContactPage' : 'WebPage', '@id': canonical + '#pagina', url: canonical, name: title, description, inLanguage: 'pt-BR', isPartOf: { '@id': origin + '/#site' }, about: { '@id': org['@id'] } }, ...schema];
  if (crumbs.length) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map(([name, url], index) => ({
        '@type': 'ListItem', position: index + 1, name, item: origin + url
      }))
    });
  }
  pages.set(path, `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)} | DropFlow</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:locale" content="pt_BR"><meta property="og:type" content="${article ? 'article' : 'website'}">
  <meta property="og:title" content="${escape(title)} | DropFlow">
  <meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${canonical}">
  <meta property="og:site_name" content="DropFlow"><meta property="og:image" content="${origin}/images/fluxo-inteligente.webp">
  <meta property="og:image:alt" content="Ilustração de tecnologia e fluxos digitais da DropFlow">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="/analytics.css"><script defer src="/analytics.js"></script>
  <link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/design.css">${registryAssets ? '<link rel="stylesheet" href="/municipios.css"><script type="module" src="/municipios.js"></script>' : ''}
  <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c')}</script>
</head>
<body${path === '/' ? ' class="home"' : ''}>
  <a class="skip" href="#conteudo">Pular para o conteúdo</a>
  ${path === '/' ? `<header class="home-masthead wrap">
    <a class="brand" href="/"><span class="mark" aria-hidden="true">↗</span>Drop<span>Flow</span></a>
    <nav class="home-navigation" aria-label="Navegação principal">${navigation}</nav>
    <a class="button button-small home-whatsapp" href="${contact}">Conversar no WhatsApp</a>
  </header>` : `<header class="header"><div class="wrap nav">
    <a class="brand" href="/"><span class="mark" aria-hidden="true">↗</span>Drop<span>Flow</span></a>
    <nav class="desktop-menu" aria-label="Navegação principal">${navigation}</nav>
    <div class="header-actions">
      <a class="button button-small" href="/contato/">Pedir diagnóstico</a>
      <details class="mobile-menu"><summary>Menu</summary><nav aria-label="Navegação móvel">${navigation}</nav></details>
    </div>
  </div></header>`}
  <main id="conteudo"${path === '/' ? '' : ' class="wrap"'}>${breadcrumbs}${body}</main>
  <footer class="footer"><div class="wrap footer-row"><a class="brand" href="/"><span class="mark" aria-hidden="true">↗</span>Drop<span>Flow</span></a>
    <nav aria-label="Links do rodapé"><a href="/sobre/">Sobre a DropFlow</a><a href="/servicos/">Serviços</a><a href="/guias/">Guias práticos</a><a href="/cidades/">Áreas atendidas</a><a href="/contato/">Contato</a><a href="https://dropflow.com.br/">DropFlow institucional</a></nav></div></footer>
  <div class="wrap"><p><a href="/privacidade/">Privacidade e métricas</a> · <button type="button" class="analytics-settings" data-analytics-settings>Preferências de métricas</button></p></div>
  <aside class="analytics-consent" data-analytics-consent aria-label="Preferências de métricas" hidden><p>Podemos usar o Google Analytics para entender a navegação e os cliques de contato? As ferramentas de consulta funcionam com qualquer escolha. <a href="/privacidade/">Saiba o que é medido</a>.</p><div><button type="button" data-analytics-reject>Recusar métricas</button><button type="button" data-analytics-accept>Aceitar métricas</button></div></aside>
  <a class="whatsapp-float" href="${contact}" aria-label="Conversar no WhatsApp com a DropFlow">${whatsappIcon}</a>
</body></html>`);
}

const intro = (title, description, actions = '') => `<section class="intro"><h1>${title}</h1><p class="lead">${description}</p>${actions}</section>`;

addPage('/', 'Automação, integração de sistemas e IA para empresas',
  'A DropFlow conecta sistemas, automatiza processos e implanta agentes de IA para empresas. Conheça os serviços e solicite um diagnóstico.',
  homePage(contact, whatsappIcon));

addPage('/servicos/', 'Serviços de tecnologia para empresas',
  'Veja o escopo dos serviços da DropFlow em automação, integrações, inteligência artificial, software, dados e operação comercial.',
  intro('Serviços de tecnologia para empresas', 'Explore soluções para simplificar rotinas, conectar ferramentas e organizar as informações que a equipe usa para decidir.') +
  serviceCards(services) + closing);

for (const service of services) {
  const related = services.filter((candidate) => candidate !== service).slice(0, 3);
  const guide = serviceGuides[service.slug];
  addPage(servicePath(service), service.name, service.description,
    intro(service.name, service.description, '<div class="actions"><a class="button" href="' + contact + '?text=' + encodeURIComponent('Olá! Quero conversar sobre ' + service.name.toLowerCase() + ' na minha empresa.') + '">' + whatsappIcon + ' Conversar sobre esta solução</a></div>') +
    commercialContent(service.slug) + '<section class="service-practice"><p class="eyebrow">Como funciona na prática</p><h2>' + escape(service.examples[0]) + '</h2><p>' + escape(guide.problem) + '</p><ol class="service-workflow">' + guide.workflow.map((step) => '<li>' + escape(step) + '</li>').join('') + '</ol></section>' + `<section class="section split"><div><h2>O que pode entrar no projeto</h2>${list(service.examples)}</div>
    <div class="panel"><h2>O que avaliamos no diagnóstico</h2><p>${service.scope}</p></div></section>
    <section class="section split"><div><h2>O que precisa estar disponível</h2><p>${escape(guide.requirements)}</p></div><div><h2>Como validar a implantação</h2><p>${escape(guide.validation)}</p></div></section>
    <section class="section service-questions"><h2>Perguntas sobre ${escape(service.name.toLowerCase())}</h2>${guide.questions.map(([question, answer]) => '<article><h3>' + escape(question) + '</h3><p>' + escape(answer) + '</p></article>').join('')}</section>
    <section class="section"><h2>Guias para planejar este projeto</h2>${guideCards(guides.filter(item => item.service === service.slug))}${service.slug === 'integracao-de-sistemas' ? `<p><a href="${registryRoot}">Consultar códigos IBGE e conferir cadastros municipais antes da integração</a></p>` : ''}</section>
    <section class="section"><h2>Serviços relacionados</h2>${serviceCards(related)}</section>` + closing,
    [['Serviços', '/servicos/']], [{ '@type': 'Service', name: service.name, description: service.description, provider: { '@id': org['@id'] } }]);
}

addPage('/guias/', 'Guias de automação, integração, IA e dados',
  'Planeje processos com guias práticos da DropFlow: atendimento, integrações, agentes de IA, indicadores, portais e implantação de sistemas.',
  guideDirectory() + `<section class="section"><h2>Ferramenta para preparar cadastros</h2><p>Consulte o código IBGE, diferencie municípios com o mesmo nome e confira uma planilha antes de integrar os dados.</p><a href="${registryRoot}">Consultar e conferir cadastros municipais</a></section>`, [], [{ '@type': 'CollectionPage', '@id': origin + '/guias/#pagina', name: 'Guias práticos da DropFlow' }]);

for (const guide of guides) {
  const service = services.find(item => item.slug === guide.service);
  addPage(guidePath(guide), guide.title, guide.description, guideArticle(guide, service, contact), [['Guias', '/guias/']], [{
    '@type': 'Article', '@id': origin + guidePath(guide) + '#artigo',
    headline: guide.title, description: guide.description, articleSection: guideTopics[guide.topic],
    datePublished: guideDate, dateModified: guideDate, inLanguage: 'pt-BR',
    author: { '@id': org['@id'] }, publisher: { '@id': org['@id'] },
    mainEntityOfPage: { '@id': origin + guidePath(guide) + '#pagina' },
    image: origin + '/images/fluxo-inteligente.webp'
  }]);
}

const cityIndex = [['Cidades', '/cidades/']];
const statePath = (uf) => '/cidades/' + uf + '/';
const stateItems = [...citiesByState.keys()].sort((a, b) => collator.compare(states[a], states[b]));
const directory = (title, description, heading, links) => intro(title, description) +
  '<section class="section directory"><h2>' + heading + '</h2>' + list(links) + '</section>' + closing;
const nationalTitle = 'Áreas atendidas pela DropFlow';
const nationalDescription = 'Encontre aplicações de automação, integração e IA por município. O diagnóstico da DropFlow pode começar on-line.';
addPage('/cidades/', nationalTitle, nationalDescription, directory(nationalTitle, nationalDescription, 'Escolha uma unidade da federação',
  stateItems.map((uf) => `<a href="${statePath(uf)}">${escape(states[uf])}</a> <span>(${citiesByState.get(uf).length})</span>`)),
  [], [{ '@type': 'CollectionPage', name: nationalTitle }]);

for (const uf of stateItems) {
  const title = 'Tecnologia para empresas em ' + states[uf];
  const description = `Explore os municípios de ${states[uf]} no diretório da DropFlow e veja exemplos de automação, integração e IA para sua operação.`;
  const stateCities = citiesByState.get(uf).sort((a, b) => collator.compare(a.name, b.name));
  addPage(statePath(uf), title, description, directory(title, escape(description), 'Escolha sua cidade', stateCities.map(cityLink)), cityIndex,
    [{ '@type': 'CollectionPage', name: title }]);
}

for (const city of cities) {
  const title = city.focus + ' em ' + city.name + (city.featuredLocally ? '' : '/' + city.uf.toUpperCase());
  const localServices = city.services.map((slug) => services.find((service) => service.slug === slug));
  const regionalCities = citiesByRegion.get(city.uf + ':' + city.region) ?? [];
  const peers = [...regionalCities, ...citiesByState.get(city.uf)];
  const nearby = [...new Set(peers)].filter((candidate) => candidate !== city).slice(0, 6);
  const shares = city.economicShares.length ? `<p>Participação no valor adicionado bruto municipal em 2021. O recorte de serviços exclui a administração e outros serviços públicos.</p>
    <dl>${city.economicShares.map(([sector, share]) => `<div><dt>${sector}</dt><dd>${share}</dd></div>`).join('')}</dl>
    <p><a href="https://sidra.ibge.gov.br/tabela/5938">Fonte dos indicadores econômicos</a></p>` : '';
  addPage(cityPath(city), title, city.description, intro(escape(title), escape(city.description),
    '<div class="actions"><a class="button" href="/contato/">Pedir diagnóstico</a><a class="button secondary" href="' + contact + '">Conversar no WhatsApp</a></div>') +
    `<section class="section split"><div><h2>Por onde começar em ${escape(city.name)}</h2><p>${escape(city.context)}</p>
    <h3>Como avaliar a primeira entrega</h3><p>${city.measure}</p><h3>O que levar para o diagnóstico on-line</h3><p>${city.preparation}</p></div>
    <div class="panel"><h2>Exemplos de aplicação</h2>${list(city.scenarios)}${city.secondaryScenario ? `
    <h3>Outro processo que pode ser avaliado</h3><p>${city.secondaryScenario}</p>` : ''}</div></section>
    <section class="section split local-facts"><div><h2>Contexto de ${escape(city.name)}</h2>
    <p>${city.region ? 'Região Geográfica Imediata de ' + escape(city.region) + '. ' : ''}${city.population ? city.population + ' habitantes no Censo 2022. ' : ''}Código IBGE ${city.ibge}.</p>${city.region && regionalCities.length > 1 ? `
    <p>O diretório inclui ${regionalCities.length} municípios desse recorte regional na mesma UF. Consulte os links abaixo para comparar aplicações em outras cidades.</p>` : ''}
    <p><a href="https://www.ibge.gov.br/cidades-e-estados/${city.uf}.html">Perfil estadual no IBGE</a> · <a href="https://sidra.ibge.gov.br/tabela/4709">Fonte da população</a></p></div>
    <div>${shares}</div></section>
    <section class="section"><h2>Como funciona o atendimento em ${escape(city.name)}</h2><p>O diagnóstico começa on-line: sua equipe apresenta o processo, os sistemas utilizados e uma situação que precisa melhorar. A viabilidade, as integrações e os critérios de entrega são definidos para a operação.</p><p>Os dados municipais acima têm as datas de referência indicadas. Os exemplos são possibilidades de aplicação, não relatos de clientes ou resultados obtidos em ${escape(city.name)}. Esta página não representa uma unidade física local. O perfil econômico municipal não determina as necessidades de cada empresa.</p><p>Para preparar a conversa, consulte o escopo das soluções abaixo e <a href="/sobre/">conheça a atuação da DropFlow</a>.</p></section>
    <section class="section"><h2>Soluções para empresas em ${city.name}</h2>${serviceCards(localServices)}</section>
    <section class="section directory"><h2>Outras cidades de ${escape(city.state)}</h2>${list(nearby.map(cityLink))}</section>` + closing,
    [...cityIndex, [city.state, statePath(city.uf)]],
    [{ '@type': 'Service', name: title, provider: { '@id': org['@id'] },
      areaServed: { '@type': 'City', name: city.name, containedInPlace: { '@type': 'State', name: city.state } } }]);
}

addPage('/contato/', 'Contato e diagnóstico',
  'Fale com a equipe da DropFlow sobre automação, integração de sistemas, inteligência artificial e projetos de tecnologia.',
  intro('Vamos conversar sobre seu projeto', 'Para começar, conte o que a sua equipe faz hoje, quais ferramentas usa e onde precisa ganhar tempo ou visibilidade.') +
  `<section class="section split"><div class="panel"><h2>WhatsApp</h2><p>(47) 99767-6672</p>
  <a class="button" href="${contact}">Abrir conversa</a></div>
  <div class="panel"><h2>E-mail</h2><p><a href="mailto:contato@dropflow.com.br">contato@dropflow.com.br</a></p></div></section>`);

addPage('/sobre/', 'Sobre a DropFlow: automação, sistemas e IA',
  'Conheça a atuação da DropFlow em automação, integração de sistemas, IA e CRMWhats, o processo de diagnóstico e os canais oficiais de contato.',
  intro('Tecnologia conectada ao processo da sua empresa', 'A DropFlow trabalha com automação de processos, integração de sistemas e inteligência artificial para empresas. O ponto de partida é entender como a equipe recebe informações, decide e acompanha cada entrega.') +
  `<section class="section split"><div><h2>O que a DropFlow faz</h2><p>Os projetos podem conectar ERP, CRM e WhatsApp, organizar rotinas operacionais, implementar agentes de IA e desenvolver sistemas, sites, portais e painéis de dados. Cada solução depende das ferramentas existentes e das regras do processo.</p><p><a href="/servicos/">Conheça os serviços e seus requisitos</a>.</p></div><div class="panel"><h2>CRMWhats e canais oficiais</h2><p>O CRMWhats é um produto da DropFlow para organizar o atendimento comercial pelo WhatsApp. Conheça a apresentação do produto, os recursos e as condições pelo canal oficial.</p><p><a href="https://dropflow.com.br/crmwhats/">Conhecer o CRMWhats</a> · <a href="https://dropflow.com.br/">Site institucional DropFlow</a></p></div></section>
  <section class="section"><h2>Como começa um projeto</h2><ol class="service-workflow"><li>Apresente um processo real, as ferramentas utilizadas e os pontos que exigem retrabalho.</li><li>Defina com a equipe o escopo, as dependências de integração e os critérios de validação.</li><li>Avalie uma entrega delimitada antes de ampliar a solução para outras rotinas.</li></ol><p>O diagnóstico pode começar on-line. As páginas de municípios apresentam contexto estatístico e possibilidades de aplicação; não indicam a existência de filiais ou clientes naquela localidade.</p></section>
  <section class="section"><h2>Fale com a DropFlow</h2><p>WhatsApp: <a href="${contact}">(47) 99767-6672</a><br>E-mail: <a href="mailto:contato@dropflow.com.br">contato@dropflow.com.br</a></p><p><a href="/contato/">Conte sobre seu projeto</a>.</p></section>`);

addPage('/privacidade/', 'Privacidade e métricas de navegação',
  'Entenda as métricas opcionais do site DropFlow TEC, como alterar sua escolha e como são tratados os dados das ferramentas municipais.',
  intro('Você escolhe se permite métricas', 'A navegação e as ferramentas do site funcionam mesmo quando você recusa o Google Analytics.') +
  `<section class="section"><h2>O que medimos quando você aceita</h2><p>O Google Analytics recebe a página visitada, o grupo de conteúdo, interações manuais com a demonstração e cliques de contato no WhatsApp. O serviço também processa informações técnicas da visita, como navegador e dispositivo. Os cliques indicam intenção de contato, não comprovam mensagem enviada ou venda.</p><p>O código de mensuração utiliza a URL canônica, sem os parâmetros da consulta ou o fragmento. O endereço de origem é reduzido ao domínio. Não enviamos o texto da mensagem do WhatsApp, os campos de consulta municipal nem o conteúdo dos arquivos CSV para o Analytics.</p><h2>Cookies e preferências</h2><p>O script do Google só é carregado após aceitar. A escolha fica salva neste navegador; os cookies analíticos desta implantação têm duração configurada de até 180 dias. Use “Preferências de métricas”, no final de qualquer página, para mudar sua escolha. Ao recusar depois de aceitar, o site desativa a coleta e remove os cookies analíticos desta implantação no navegador. Isso não apaga dados já processados pelo Google.</p><p>A coleta para personalização de anúncios e Google Signals está desativada nesta implantação. Consulte também <a href="https://policies.google.com/privacy?hl=pt-BR">a política de privacidade do Google</a>.</p><h2>Consulta municipal e contato</h2><p>A conferência individual e de arquivos CSV ocorre no seu navegador. O conteúdo preenchido não é enviado por essas ferramentas ao servidor. Ao abrir o WhatsApp ou enviar um e-mail, os dados que você fornecer serão tratados pelo respectivo canal para conduzir o atendimento.</p><h2>Fale com a DropFlow</h2><p>Para dúvidas sobre os dados e sua escolha, escreva para <a href="mailto:contato@dropflow.com.br">contato@dropflow.com.br</a>. Este aviso descreve a mensuração implementada neste site.</p></section>`);

async function write(relativePath, content) {
  const file = fileURLToPath(new URL('../website/' + relativePath, import.meta.url));
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, content.endsWith('\n') ? content : content + '\n', 'utf8');
}

for (const item of registryPages()) addPage(item.path, item.title, item.description, item.body, item.parents, item.schema, true);
for (const [path, content] of registryFiles()) await write(path, content);

for (const [path, html] of pages) {
  await write(path.slice(1) + 'index.html', html);
}
await write('robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + origin + '/sitemap.xml');
await write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  [...pages.keys()].map((path) => '  <url><loc>' + origin + path + '</loc></url>').join('\n') + '\n</urlset>');
console.log(pages.size + ' páginas estáticas geradas.');
