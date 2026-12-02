export const serviceGuides = {
  'automacao-de-processos': {
    problem: 'Quando cada pedido exige copiar dados, cobrar uma aprovação e lembrar alguém do prazo, o crescimento aumenta a fila de tarefas. A automação começa pela definição do evento que inicia o processo e das regras que determinam o próximo passo.',
    workflow: ['Uma solicitação chega por formulário, sistema ou canal de atendimento.', 'O fluxo verifica campos obrigatórios, identifica o responsável e registra a tarefa.', 'A aprovação ou a conclusão atualiza o sistema de origem e encaminha o próximo passo. Exceções entram em uma fila de revisão.'],
    requirements: 'É importante conhecer o volume de solicitações, as regras de aprovação e o sistema que guarda o registro oficial. APIs, webhooks ou importações documentadas podem viabilizar a troca de informações. A disponibilidade desses recursos precisa ser confirmada com cada fornecedor.',
    validation: 'A equipe deve testar uma solicitação completa, uma entrada com dados ausentes e o reenvio do mesmo pedido. O aceite verifica se há duplicatas, se cada tarefa chega ao responsável e se uma falha pode ser identificada e retomada.',
    questions: [
      ['O que pode ser automatizado em uma empresa?', 'Rotinas com entradas e regras definidas, como encaminhamento de solicitações, aprovações, atualização de registros e alertas de prazo. Decisões que exigem julgamento podem continuar com uma pessoa, apoiadas pelo histórico do fluxo.'],
      ['É possível começar por um único processo?', 'Sim. Um fluxo delimitado permite testar as regras, medir o tempo gasto e ajustar as exceções antes de ampliar a automação. O diagnóstico ajuda a escolher uma rotina frequente e verificável.'],
      ['Como avaliar o resultado da automação?', 'Compare tempo de execução, retrabalho e solicitações sem acompanhamento antes e depois da implantação. O projeto precisa definir a origem e a forma de medir cada indicador.']
    ]
  },
  'integracao-de-sistemas': {
    problem: 'Quando CRM, ERP e formulários guardam versões diferentes do mesmo cadastro, a equipe perde tempo conferindo informações. A integração define qual sistema é a referência para cada campo e como as alterações chegam aos demais.',
    workflow: ['Um contato preenche um formulário com seus dados e a origem da solicitação.', 'A integração procura um registro existente, valida os campos e cria ou atualiza a oportunidade no CRM.', 'As mudanças autorizadas seguem para o ERP. Falhas de autenticação, campos inválidos e conflitos são registrados para tratamento.'],
    requirements: 'A análise depende da documentação das APIs, das permissões de acesso, dos limites de uso e dos identificadores dos registros. Também é necessário definir quais dados podem circular, quem pode consultá-los e como lidar com exclusões ou atualizações concorrentes.',
    validation: 'O teste deve cobrir cadastro novo, contato existente, atualização repetida e indisponibilidade temporária. A equipe confere se o mesmo evento pode ser reenviado com segurança e se existe histórico para localizar o motivo de uma divergência.',
    questions: [
      ['É necessário trocar o ERP ou o CRM?', 'A análise começa pelas ferramentas atuais. Quando elas oferecem interfaces e permissões adequadas, a integração pode aproveitar esses sistemas. Limitações do fornecedor são levantadas antes da definição do escopo.'],
      ['Qual a diferença entre integração e automação?', 'A integração permite que sistemas troquem informações. A automação usa eventos e regras para executar etapas de um processo. Um fluxo comercial pode utilizar as duas para registrar um contato e encaminhar o atendimento.'],
      ['O que acontece se uma API ficar indisponível?', 'O projeto deve definir registro de erro, tentativas controladas e encaminhamento para revisão. O comportamento depende da operação e dos recursos disponíveis no sistema de destino.']
    ]
  },
  'agentes-de-ia': {
    problem: 'Perguntas recorrentes e solicitações sem contexto consomem tempo do atendimento. Um agente de IA pode consultar conteúdo aprovado, coletar informações e encaminhar uma conversa com um resumo para a equipe.',
    workflow: ['A pessoa apresenta sua necessidade no canal definido para o projeto.', 'O agente consulta as fontes autorizadas e coleta as informações necessárias à triagem.', 'A conversa segue para o responsável com contexto. Assuntos fora do escopo ou situações previstas nas regras são transferidos para atendimento humano.'],
    requirements: 'O ponto de partida é uma base revisada de produtos, serviços e procedimentos. É preciso definir acesso aos dados, limites das ações, responsáveis pela atualização do conteúdo e situações que exigem intervenção humana.',
    validation: 'Os testes incluem perguntas frequentes, solicitações ambíguas e informações ausentes na base. A avaliação verifica consistência, encaminhamento e limites de acesso. A aprovação para uso deve considerar exemplos reais revisados pela equipe.',
    questions: [
      ['Um agente de IA pode atender pelo WhatsApp?', 'Pode, quando o projeto dispõe de uma integração adequada com o canal e com os sistemas de atendimento. A configuração depende do provedor, das permissões e das regras de uso aplicáveis à operação.'],
      ['Como o agente aprende sobre a empresa?', 'O projeto organiza as fontes que ele pode consultar e as instruções de atendimento. A qualidade e a atualização desse material influenciam as respostas. Os responsáveis precisam revisar o conteúdo e os testes.'],
      ['O agente pode errar?', 'Sim. É necessário definir limites, supervisão e encaminhamento humano. Informações críticas e ações com impacto comercial devem seguir critérios de validação apropriados ao processo.']
    ]
  },
  'sistemas-sob-medida': {
    problem: 'Planilhas e ferramentas desconectadas podem dificultar o controle de solicitações, acessos e aprovações. Um sistema sob medida organiza esses fluxos em uma interface alinhada às regras da operação.',
    workflow: ['A equipe registra uma solicitação com os documentos e campos definidos no projeto.', 'O sistema aplica permissões e encaminha as etapas de revisão e aprovação.', 'Os usuários acompanham o andamento, consultam o histórico e recebem os dados necessários para continuar o trabalho.'],
    requirements: 'O levantamento identifica perfis de usuário, regras de acesso, dados existentes e integrações. O escopo deve esclarecer quais fluxos entram na primeira entrega, como informações anteriores serão tratadas e quem opera cada etapa.',
    validation: 'Os usuários testam as jornadas previstas e situações de acesso indevido, entrada incompleta e alteração simultânea. A homologação verifica as regras de negócio e a consistência dos registros antes do uso operacional.',
    questions: [
      ['Quando faz sentido desenvolver um sistema sob medida?', 'Quando as regras e as integrações essenciais da operação não são atendidas de forma adequada pelas ferramentas disponíveis. O diagnóstico compara a necessidade com as possibilidades de configuração e integração existentes.'],
      ['O sistema pode integrar com ferramentas que já uso?', 'A viabilidade depende das interfaces, dos dados e das permissões dessas ferramentas. Essas dependências precisam ser avaliadas antes de estimar o desenvolvimento.'],
      ['Como definir a primeira versão?', 'Priorize uma jornada completa que a equipe consiga testar, desde a entrada da solicitação até a conclusão. Recursos adicionais podem ser planejados a partir do uso e dos critérios de aceite.']
    ]
  },
  'dados-e-dashboards': {
    problem: 'Relatórios feitos em planilhas diferentes podem apresentar números incompatíveis para a mesma operação. Um painel começa pela definição dos indicadores e das fontes que sustentam cada cálculo.',
    workflow: ['Os dados de origem dos contatos, atendimentos e oportunidades são coletados nas fontes acordadas.', 'Os registros são relacionados e verificados conforme as definições de cada indicador.', 'O painel mostra a distribuição por etapa, os períodos de atualização e os pontos que exigem investigação da equipe.'],
    requirements: 'É necessário identificar fontes, campos de ligação, histórico disponível e frequência de atualização. A definição de conversão, oportunidade e receita deve ser compartilhada por quem registra os dados e por quem usa o relatório.',
    validation: 'Compare amostras do painel com os registros de origem. Verifique duplicatas, registros sem origem, filtros de período e permissões. A atualização precisa ser observável para que a equipe reconheça dados atrasados ou incompletos.',
    questions: [
      ['Quais indicadores podem entrar no painel?', 'Origem dos contatos, volume de oportunidades, avanço no funil e prazos são exemplos. A seleção deve refletir decisões da equipe e dados que possam ser medidos com consistência.'],
      ['O painel atualiza em tempo real?', 'A frequência depende das fontes, dos limites das integrações e da necessidade do negócio. Ela é definida no projeto e deve ficar clara para quem consulta os indicadores.'],
      ['É possível relacionar campanhas e vendas?', 'É preciso preservar identificadores e informações de origem ao longo do atendimento e do CRM. A análise verifica essa continuidade e as limitações dos dados antes de apresentar uma relação entre campanhas e resultados.']
    ]
  },
  'whatsapp-e-crm': {
    problem: 'Conversas em caixas separadas e oportunidades sem responsável tornam o acompanhamento comercial dependente da memória da equipe. A organização de WhatsApp e CRM conecta o atendimento ao histórico e às próximas ações.',
    workflow: ['O contato chega ao atendimento e sua solicitação é identificada.', 'A oportunidade recebe origem, histórico e responsável conforme as regras de distribuição.', 'A equipe acompanha a etapa comercial e as tarefas de retorno, com critérios definidos para repasse e conclusão.'],
    requirements: 'O diagnóstico identifica números e canais utilizados, integrantes da equipe, etapas do funil e ferramentas atuais. A escolha da integração deve considerar os recursos do provedor e as permissões para registrar e consultar as conversas.',
    validation: 'Teste uma conversa nova, um contato que retorna, a transferência entre atendentes e a mudança de etapa. Confira se o histórico acompanha o contato e se cada oportunidade tem um próximo passo verificável.',
    questions: [
      ['O que é o CRMWhats?', 'O CRMWhats é o produto da DropFlow apresentado para organizar contatos, atendimento e acompanhamento comercial no WhatsApp. Os recursos e as condições disponíveis podem ser consultados na página oficial do produto.'],
      ['Posso continuar usando meu CRM?', 'O projeto começa avaliando o CRM atual e suas possibilidades de integração. A adoção de outra ferramenta depende dos requisitos e das limitações identificadas no diagnóstico.'],
      ['A automação pode organizar o retorno das propostas?', 'O fluxo pode criar tarefas e alertas a partir da etapa comercial. É necessário definir responsáveis, prazos e o que acontece quando o cliente responde ou a oportunidade é encerrada.']
    ]
  },
  'sites-e-portais': {
    problem: 'Um site pode apresentar a empresa e ainda perder informações entre o formulário e o atendimento. O projeto conecta a jornada de navegação ao processo comercial e organiza conteúdo que ajuda o visitante a decidir.',
    workflow: ['O visitante encontra a solução e entende os requisitos para iniciar uma conversa.', 'A solicitação é recebida no canal comercial ou registrada no sistema previsto para o projeto.', 'A equipe identifica a origem, recebe o contexto e acompanha o próximo passo no atendimento.'],
    requirements: 'O escopo depende do conteúdo, dos perfis de acesso e das integrações necessárias. Em portais, também são definidos autenticação, permissões e informações que cada usuário pode consultar ou alterar.',
    validation: 'As verificações incluem navegação por teclado, leitura em celulares, destinos de links, validação de formulários e envio ao sistema comercial. A mensuração deve distinguir cliques de intenção e solicitações efetivamente recebidas.',
    questions: [
      ['Uma landing page pode enviar contatos ao CRM?', 'Sim, quando o CRM disponibiliza um meio adequado de integração. O projeto deve validar campos obrigatórios, origem do contato e tratamento de duplicatas e falhas.'],
      ['Como o SEO entra no desenvolvimento?', 'A estrutura contempla conteúdo acessível, URLs, metadados, links e desempenho. O posicionamento depende também da utilidade do conteúdo, da concorrência e da avaliação dos mecanismos de busca.'],
      ['Qual a diferença entre site e portal?', 'Um site institucional apresenta informações e caminhos de contato. Um portal pode incluir áreas autenticadas e operações específicas, como consultar documentos e acompanhar solicitações. O escopo depende da jornada pretendida.']
    ]
  },
  'modernizacao-e-sustentacao': {
    problem: 'Sistemas existentes podem acumular integrações frágeis e rotinas difíceis de acompanhar. A modernização começa por identificar dependências, responsabilidades e pontos de falha antes de planejar mudanças.',
    workflow: ['O diagnóstico mapeia os sistemas, os fluxos essenciais e as dependências externas.', 'A equipe define uma mudança delimitada e os critérios de validação e recuperação.', 'A implantação é acompanhada por verificações de funcionamento e pelos indicadores acordados para a operação.'],
    requirements: 'A análise precisa considerar documentação, acessos, contratos com fornecedores e responsabilidade pela infraestrutura. Recuperação de dados, monitoramento e manutenção devem ter escopo e responsáveis explícitos.',
    validation: 'Uma mudança deve ser testada com os fluxos que dependem dela, incluindo falhas e recuperação. Quando houver migração de dados, a conferência precisa avaliar integridade, permissões e continuidade das operações previstas.',
    questions: [
      ['É necessário substituir todo o sistema?', 'A avaliação pode indicar uma evolução por etapas. A decisão considera dependências, riscos e a possibilidade de manter as funções essenciais durante a mudança.'],
      ['Sustentação inclui hospedagem e backup?', 'Esses itens precisam constar no escopo contratado, com responsabilidades e critérios de acompanhamento definidos. A avaliação técnica identifica o que cabe a cada fornecedor.'],
      ['Como reduzir o risco de uma migração?', 'Mapeando dependências, validando cópias e procedimentos de recuperação e testando a mudança antes da implantação. O plano deve considerar as características do sistema e a disponibilidade necessária.']
    ]
  }
};
