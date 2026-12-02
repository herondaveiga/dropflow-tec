const offers = [
  ['Automação de processos', 'Tire as tarefas repetitivas da fila da equipe.', 'Uma solicitação recebida cria uma tarefa e avisa o responsável.', '/servicos/automacao-de-processos/'],
  ['Integrações digitais', 'Cadastre uma vez e leve a informação aos sistemas certos.', 'Dados do formulário chegam ao CRM com a origem do contato.', '/servicos/integracao-de-sistemas/'],
  ['Agentes de IA', 'Dê contexto ao atendimento desde a primeira mensagem.', 'O agente identifica a necessidade e encaminha a conversa com um resumo.', '/servicos/agentes-de-ia/'],
  ['Funis e conversão', 'Dê um próximo passo a cada oportunidade.', 'A mudança de etapa aciona o acompanhamento comercial.', '/servicos/whatsapp-e-crm/'],
  ['Dados e monitoramento', 'Veja em que etapa as oportunidades estão parando.', 'Um painel reúne origem, volume e avanço no funil.', '/servicos/dados-e-dashboards/'],
  ['CRM para WhatsApp', 'Organize as conversas comerciais da sua equipe.', 'O CRMWhats reúne contatos, responsáveis e histórico de atendimento.', 'https://dropflow.com.br/crmwhats/']
];
const method = [
  ['Diagnóstico', 'Você recebe uma leitura do processo atual, dos gargalos e das ferramentas envolvidas.'],
  ['Desenho do fluxo', 'Você vê onde a informação entra, quais sistemas participam e quem assume cada ação.'],
  ['Implementação', 'As conexões e automações são construídas conforme o escopo combinado.'],
  ['Validação', 'Sua equipe testa o caminho completo, incluindo exceções e passagem para uma pessoa.'],
  ['Acompanhamento', 'Você acompanha os indicadores definidos e os ajustes necessários à operação.']
];
export function homePage(contact, icon) {
  const talk = contact + '?text=' + encodeURIComponent('Olá! Quero conversar sobre a automação de um processo da minha empresa.');
  const cta = `<a class="button" href="${talk}" aria-label="Conversar sobre meu projeto no WhatsApp">${icon} Conversar sobre meu projeto</a>`;
  return `<script type="module" src="/motion.js"></script>
  <section class="opening wrap">
    <div class="opening-copy"><p class="eyebrow">Automação · Integração · Inteligência artificial</p>
    <h1>Conecte o primeiro contato <em>à próxima venda.</em></h1>
    <p class="lead">A DropFlow integra WhatsApp, CRM e os sistemas da sua empresa para que cada oportunidade tenha histórico, responsável e próximo passo.</p>
    <div class="actions">${cta}<a class="text-action" href="#demonstracao" data-demo-start>Ver o fluxo na prática <span aria-hidden="true">↗</span></a></div></div>
    <div class="flow-demo" id="demonstracao" aria-label="Demonstração do fluxo comercial" tabindex="-1">
      <div class="demo-caption"><span>Exemplo de fluxo</span><span class="demo-status" aria-live="polite">Etapa 1 de 4</span></div>
      <ol class="flow-track" aria-label="Etapas do fluxo">
      ${['Mensagem','Oportunidade','Próxima ação','Acompanhamento'].map((name,i)=>`<li><button type="button" data-step="${i}" aria-controls="flow-stage-${i}" aria-pressed="${i===0}"><span aria-hidden="true">${i+1}</span>${name}</button></li>`).join('')}</ol>
      <div class="flow-scenes">
        <article class="flow-stage" id="flow-stage-0"><div class="scene-heading"><span class="channel-icon">${icon}</span><div><h2>Uma conversa começa.</h2><p>WhatsApp · Contato de exemplo</p></div></div><div class="message">Olá, gostaria de um orçamento para minha empresa.<time>09:41</time></div><p class="scene-note">O primeiro contato traz o contexto para o próximo passo.</p></article>
        <article class="flow-stage" id="flow-stage-1"><div class="scene-heading"><span class="channel-icon">↗</span><div><h2>Uma oportunidade ganha contexto.</h2><p>CRM · Novo registro</p></div></div><dl class="record"><div><dt>Origem</dt><dd>WhatsApp</dd></div><div><dt>Assunto</dt><dd>Orçamento</dd></div><div><dt>Responsável</dt><dd>Comercial</dd></div></dl><p class="scene-note">A conversa chega ao CRM com histórico e responsável.</p></article>
        <article class="flow-stage" id="flow-stage-2"><div class="scene-heading"><span class="channel-icon">✓</span><div><h2>O próximo passo fica claro.</h2><p>Tarefa · Equipe comercial</p></div></div><div class="task-example"><span class="task-dot"></span><strong>Retornar com proposta</strong><p>Vinculada à oportunidade de orçamento</p></div><p class="scene-note">A equipe sabe quem assume a ação e o que precisa fazer.</p></article>
        <article class="flow-stage" id="flow-stage-3"><div class="scene-heading"><span class="channel-icon">▥</span><div><h2>A equipe acompanha.</h2><p>Funil · Visão compartilhada</p></div></div><div class="mini-pipeline"><div><span>Entrada</span></div><div><span>Em atendimento</span><strong>Orçamento<br><small>Comercial · Retornar com proposta</small></strong></div><div><span>Proposta</span></div></div><p class="scene-note">Histórico, responsável e próximo passo no mesmo lugar.</p></article>
      </div>
      <p class="demo-footnote">Fluxo ilustrativo. A implantação é desenhada para a sua operação.</p>
    </div>
  </section>
  <section class="bridge-section wrap" aria-labelledby="problemas"><div class="section-heading"><p class="eyebrow">Do trabalho manual ao fluxo conectado</p><h2 id="problemas">Onde sua equipe ainda<br>precisa fazer a ponte?</h2></div>
  <div class="bridge-list">
  <article><p>Um pedido de orçamento chega ao WhatsApp e alguém precisa copiá-lo para o CRM.</p><span aria-hidden="true">↗</span><div><h3>O contato já entra no fluxo.</h3><p>Conecte a mensagem à oportunidade e ao responsável.</p><a href="/servicos/integracao-de-sistemas/">Explorar integrações</a></div></article>
  <article><p>O vendedor assume a conversa sem saber o que o cliente já explicou.</p><span aria-hidden="true">↗</span><div><h3>O histórico acompanha a conversa.</h3><p>Organize o atendimento para a equipe continuar do ponto certo.</p><a href="/servicos/whatsapp-e-crm/">Organizar atendimento</a></div></article>
  <article><p>Para descobrir quais campanhas trouxeram oportunidades, alguém precisa cruzar planilhas.</p><span aria-hidden="true">↗</span><div><h3>A origem fica ligada ao resultado.</h3><p>Reúna informações do atendimento e do funil em um painel.</p><a href="/servicos/dados-e-dashboards/">Conhecer dados e monitoramento</a></div></article></div></section>
  <section class="offer-section" id="solucoes"><div class="wrap"><div class="section-heading"><p class="eyebrow">Soluções DropFlow</p><h2>Menos pontas soltas.<br>Mais operação conectada.</h2></div><div class="offer-list">
  ${offers.map(([title,benefit,example,url],i)=>`<details ${i===0?'open':''}><summary><span class="offer-number">0${i+1}</span><h3>${title}</h3><span aria-hidden="true">+</span></summary><div class="offer-content"><p class="benefit">${benefit}</p><div><p>${example}</p><a href="${url}">Conhecer a solução ↗</a></div></div></details>`).join('')}
  </div><a class="all-services" href="/servicos/">Ver todos os serviços e possibilidades de desenvolvimento ↗</a></div></section>
  <section class="product-section wrap" id="crmwhats"><div><p class="eyebrow">CRMWhats · Produto DropFlow</p><h2>Quem está cuidando<br>dessa conversa?</h2><p class="lead">Dê à equipe uma visão dos contatos, das conversas e de quem assume cada atendimento.</p><a class="button" href="https://dropflow.com.br/crmwhats/">Conhecer o CRMWhats ↗</a></div>
  <figure class="product-example"><figcaption>Ilustração de exemplo · dados fictícios</figcaption><div class="product-toolbar"><strong>CRMWhats</strong><span>Atendimento</span></div><div class="inbox"><div class="inbox-list"><strong>Conversas</strong><p class="selected">Empresa exemplo<br><small>Pedido de orçamento</small></p><p>Contato exemplo<br><small>Aguardando retorno</small></p></div><div class="inbox-detail"><p class="owner">Responsável <strong>Comercial</strong></p><div class="message">Gostaria de saber como funciona o projeto.</div><div class="message reply">Vamos entender seu processo e os sistemas que você utiliza.</div><p class="next-task">Próxima ação <strong>Preparar proposta</strong></p></div></div></figure></section>
  <section class="method-section wrap" id="metodo"><div class="section-heading"><p class="eyebrow">Como funciona</p><h2>Você acompanha<br>cada conexão.</h2><p>Do primeiro diagnóstico ao uso pela equipe, cada etapa tem uma entrega que você consegue verificar.</p></div><ol class="method-steps">${method.map(([title,body])=>`<li><h3>${title}</h3><p>${body}</p></li>`).join('')}</ol></section>
  <section class="reading-section wrap" id="conteudos"><div class="section-heading"><p class="eyebrow">Conteúdos da DropFlow</p><h2>Para decidir com contexto.</h2></div><div class="reading-grid">
  <a href="https://dropflow.com.br/crm-para-organizar-conversas-do-whatsapp-veja-como-funciona-na-pratica/"><span>Atendimento</span><h3>CRM para organizar conversas do WhatsApp</h3><p>Veja como funciona na prática.</p><span aria-hidden="true">↗</span></a>
  <a href="https://dropflow.com.br/crm-para-equipe-de-vendas-no-whatsapp-como-organizar-leads-e-aumentar-conversoes/"><span>Operação comercial</span><h3>CRM para equipe de vendas no WhatsApp</h3><p>Como organizar leads e acompanhar oportunidades.</p><span aria-hidden="true">↗</span></a></div><a class="text-action" href="/guias/">Explorar guias de automação, IA e integração <span aria-hidden="true">↗</span></a></section>
  <section class="closing commercial-close wrap"><p class="eyebrow">Vamos conectar os próximos passos</p><h2>Qual processo sua equipe<br>ainda resolve no braço?</h2><p>Conte como ele funciona hoje, quais ferramentas participam e onde o trabalho trava. Essa é a base para conversarmos sobre o seu projeto.</p>${cta}</section>`;
}
