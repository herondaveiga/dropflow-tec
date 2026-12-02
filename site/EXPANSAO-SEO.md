# Plano de expansão editorial da DropFlow

Plano original: 01/12/2026. Atualização em 02/12/2026: expansão com referência funcional de cadastros municipais.

## Marco de expansão: 7.201 páginas

A quantidade gerada passou de 1.601 para 7.201 páginas. Foram adicionadas 5.571 fichas com dados oficiais do cadastro municipal do IBGE, 27 diretórios por UF, um diretório nacional e uma página de metodologia. O conjunto completo evita um corte arbitrário de municípios para atingir exatamente 5.000. Permanecem 1.500 páginas comerciais municipais, 60 guias e os demais conteúdos anteriores.

Esta é uma mudança de arquitetura em relação à expansão por artigos: a nova família `/referencias/municipios/` serve à identificação e conferência de dados usados em integrações. O valor adicional à reprodução dos dados é funcional: busca sem acentos, associação código/nome/UF, distinção de homônimos, conferência de CSV com até 500 registros e relatório de divergências. Cada ficha fornece os dados específicos, a fonte individual, uma estrutura exportável, os códigos regionais que não devem ser confundidos com o municipal e a consulta dos registros equivalentes.

O snapshot foi obtido diretamente da API do IBGE em 02/12/2026, com 5.571 códigos únicos e 27 UFs, incluindo Boa Esperança do Norte/MT. Fonte, data, transformações e limites estão publicados. Os dados não comprovam demanda comercial ou experiência local. As fichas não substituem os artigos, não inventam filiais e não anunciam uma integração pronta com todo ERP. A nova família pode atrair consultas informativas; o impacto em leads ainda precisa ser medido.

A meta quantitativa está coberta no código. Isso não significa 7.201 páginas indexadas, conformidade garantida por uma métrica ou ausência de queda de posicionamento. A utilidade e a manutenção da ferramenta precisam ser avaliadas junto com o desempenho desta família no Search Console. Não usar aprovação dos testes como prova de qualidade editorial para o Google. O snapshot requer revisão quando a fonte mudar, e os dados de preenchimento nunca são usados para publicação de novas páginas.

### Critérios específicos da nova família

- Uma URL por código oficial, sem versões adicionais por sinônimo, serviço ou grafia.
- Consulta funcional e dados utilizáveis sem contato comercial obrigatório.
- Fonte por registro, data de coleta, exportações consistentes e contexto sobre os campos.
- Distinção explícita entre referência cadastral e atendimento comercial local.
- Todas as fichas acessíveis por UF e pelo diretório, com HTML estático e URLs canônicas.
- Validação do cadastro completo, testes de entradas incorretas e verificação da publicação real.

Os lotes abaixo permanecem como histórico. Os saldos para 5.000 registrados neles se referem às etapas anteriores.

## Execução do terceiro lote

Acrescentados 12 guias em `site/guides-lote-3.mjs`, totalizando 60 guias e 1.601 páginas. Faltam 3.399 páginas para a meta quantitativa. O segundo lote foi publicado no commit `ff412e9`, com conferência de conteúdo em produção.

| Nova tarefa | Entrega específica |
| --- | --- |
| Dimensionar integração com limite de API | Orçamento de chamadas e capacidade por pedido, sem contornar limites |
| Converter unidades entre sistemas | Caixa, unidade e preço; exemplo de estoque incorreto apesar de total financeiro correto |
| Mapear status | Semântica dos estados e tratamento explícito do desconhecido |
| Rastrear operações com logs | Identificador de correlação, tentativas e minimização de dados |
| Evitar dupla contagem | Grão de dados e multiplicação de linhas ao cruzar itens com pagamentos |
| Calcular ticket médio | Denominador por pedido e média consolidada ponderada |
| Medir tempo por etapa | Permanência acumulada, retorno de etapa e itens ainda abertos |
| Evitar sobrescrita simultânea | Controle de versão e resolução de conflito entre edições |
| Exportar CSV | Risco de fórmulas, distinção de destinos e reabertura do arquivo |
| Escrever erros em formulários | Recuperação do usuário, foco e confirmação real do recebimento |
| Pausar automações | Entrada, execução, efeitos externos e retomada das pendências |
| Ensaiar restauração | Ambiente isolado, integridade e limites do tempo observado |

Os exemplos são fictícios e não descrevem recursos contratados ou resultados de clientes. Foram consultadas referências oficiais de n8n, RFC 6585, W3C e OWASP. A triagem dos endereços dos sitemaps institucionais (741 artigos e seis páginas) ajuda a identificar sobreposição, mas não substitui a análise integral dos textos ou pesquisa de demanda.

Na consulta de 02/12/2026, o Search Console ainda mostrava 52 páginas indexadas e 154 rastreadas, mas não indexadas, com relatório atualizado em 26/11/2026. O desempenho disponível para 18/11 a 30/11 tinha 18 impressões e um clique. Esses dados antecedem os lotes publicados em 02/12 e não permitem atribuir ganhos ou perdas a eles. O volume é insuficiente para validar demanda comercial por pauta. Não houve remoção de URLs antigas nem geração de combinações artificiais por município.

## Execução do segundo lote

Acrescentados 16 guias em `site/guides-lote-2.mjs`, totalizando 48 guias e 1.589 páginas. Faltam 3.411 páginas para a meta quantitativa. O primeiro lote foi publicado no commit `c7a8580`, com validação HTTP e comparação de conteúdo em produção.

A seleção deste lote comparou os 32 guias locais e os endereços dos sitemaps públicos de artigos e páginas do domínio institucional: 741 artigos e seis páginas na consulta de 02/12/2026. Essa triagem de títulos e URLs não equivale a uma auditoria integral dos textos nem a uma medição de demanda. Os temas amplos de aprovação humana já aparecem no institucional; aqui, o recorte é a aprovação de desconto vinculada à versão da proposta. Não foram criadas variações por cidade ou sinônimo.

| Nova tarefa | Entrega específica |
| --- | --- |
| Validar assinatura de webhook | Matriz de autenticação, adulteração e repetição; referência oficial do GitHub |
| Percorrer API paginada | Controle de término, cursor repetido e exemplo de 230 registros; referência do n8n |
| Definir sincronização incremental | Marco de conclusão, empate de horário e pendência durável |
| Tratar eventos fora de ordem | Versões por entidade e transições de correção |
| Conciliar pedidos entre ERP e CRM | Classificação de ausências e divergências por pedido |
| Mostrar atualização de dashboards | Separação entre consulta, carga concluída e período dos dados |
| Calcular conversão por coorte | Numerador, denominador e maturidade da janela de observação |
| Sincronizar cancelamento de pedido | Cancelamento parcial e confirmação independente dos efeitos |
| Aprovar descontos | Alçadas, limites e invalidação por mudança da proposta |
| Passar vendas para implantação | Aceite de recebimento, escopo e dependências pendentes |
| Receber anexos em portais | Recebimento, validação e acesso ao arquivo; referência da OWASP |
| Classificar solicitações com IA | Casos ambíguos, múltiplos assuntos e revisão por categoria |
| Preservar contexto de IA | Isolamento de conversas e concorrência com atendimento humano |
| Validar extração de documentos | Evidência por campo, coerência aritmética e prévia de gravação |
| Homologar automações | Matriz de requisito, cenário, resultado e evidência |
| Revogar acessos | Sessões, delegações, redistribuição e preservação de autoria |

São roteiros de projeto com dados fictícios, não recursos adicionais anunciados para o CRMWhats nem casos de clientes. As métricas de indexação do primeiro lote não foram usadas para alegar melhora: a publicação ocorreu no mesmo dia e ainda não há uma janela posterior comparável.

## Execução do primeiro lote

Foram implementados os 32 guias propostos e o diretório `/guias/`, com conteúdo próprio por tarefa, exemplos fictícios identificados e vínculos com os serviços. A base gerada passa de 1.540 para 1.573 páginas, preservando todos os endereços anteriores. Faltam 3.427 páginas para a meta de 5.000; elas não foram geradas automaticamente nem estão sendo apresentadas como pautas comprovadas.

As referências técnicas utilizadas incluem documentação de n8n, Meta, Google Analytics e OWASP. Os roteiros de verificação publicados são orientações para implantação, não relatos de testes em clientes. O efeito sobre indexação, tráfego e conversões exige acompanhamento posterior. O planejamento abaixo registra a base e os critérios originais.

## Objetivo e limite da proposta

Meta: atingir pelo menos 5.000 páginas úteis no domínio dropflow.tec.br, preservando as URLs existentes. A base verificada possui 1.540 páginas: 1.500 municípios, 27 estados, um diretório nacional, oito serviços, um diretório de serviços, home, contato e sobre. Faltam 3.460 páginas para a meta quantitativa.

Não há evidência, neste levantamento, de 3.460 novas intenções de busca comercialmente relevantes. A meta é um objetivo de expansão, não uma lista de pautas já comprovadas. Não produzir páginas repetidas para completar esse número. Tampouco existe garantia de ausência de queda de posicionamento, mesmo com conformidade técnica e editorial.

## O que foi verificado

- Código local: 1.500 municípios distribuídos em três perfis operacionais, com poucas exceções locais. Isso limita a diferenciação atual.
- Search Console consultado na entrega anterior de 01/12/2026: 52 páginas indexadas e 154 rastreadas, mas não indexadas. Esses dados são um retrato do relatório disponível, não uma explicação conclusiva da causa nem uma medição posterior à última implantação.
- dropflow.com.br: automação, integrações, agentes de IA, funis e monitoramento. O site apresenta n8n, OpenAI, Typebot, Google e Meta como tecnologias; isso não comprova parceria, certificação ou suporte a toda integração possível.
- Página pública do CRMWhats: atendimento, distribuição de conversas, funil, gestão de equipe e relatórios. Recursos, planos e limites precisam ser reconferidos antes de publicar conteúdos específicos.
- dropflow.tec.br: oito serviços e processo de diagnóstico. Seu conteúdo gerado foi inspecionado no repositório; a correspondência com produção foi verificada na entrega anterior.
- Foram lidas mensagens de cinco conversas do ChatGPT relacionadas a automação, agente de atendimento, dashboards, portal de franquias e lembretes. Há relatos de implementação em uma delas e especificações ou ideias nas demais. Relato de chat não substitui prova atual de funcionamento, resultado comercial ou autorização de case.

As conversas servem como pesquisa interna de problemas e vocabulário. Não publicar nomes de clientes, detalhes internos, credenciais, identificadores de contas ou métricas retirados delas. Exemplos públicos podem usar dados fictícios explicitamente identificados. Não transformar projetos planejados em produtos disponíveis.

## Arquitetura recomendada

| Grupo | Papel | Quando merece uma página própria |
| --- | --- | --- |
| `/servicos/` | Escopo comercial e contratação | Oferta distinta, requisitos e entrega definidos |
| `/guias/` | Resolver uma tarefa concreta | Procedimento, exemplo, exceções e validação próprios |
| `/integracoes/` | Documentar conexões verificadas | Sistemas, operação, versão, campos e limitações comprovados |
| `/segmentos/` | Aplicação em um setor | Processo e regras que mudam de verdade naquele setor |
| `/cidades/` | Atendimento e contexto local | Informação útil especificamente local, além da substituição do nome |
| `/casos/` | Evidência de experiência | Autorização, problema, solução e resultados documentados |

Essas famílias são possibilidades editoriais. Não gerar o produto cartesiano de cidade × serviço × setor × sinônimo. A documentação de integrações pode crescer por operações distintas, mas não por permutações de nomes que levam ao mesmo procedimento.

### Evitar concorrência entre os dois domínios

Proposta: preservar no `.com.br` a apresentação da marca, CRMWhats e artigos existentes. Desenvolver no `.tec.br` guias técnicos aplicados, implantação, projetos e integrações. Antes de cada pauta, conferir ambos os domínios e decidir qual página responde melhor à intenção. A divisão é uma recomendação editorial, não uma migração executada.

Não replicar os artigos de CRM já existentes. Um guia técnico sobre deduplicação de contatos pode complementar a página comercial do CRMWhats com um link contextual. Caso duas páginas acabem equivalentes, avaliar consolidação; canonical não deve ser usado para fingir que milhares de cópias são páginas independentes.

### Agrupar variações de palavras-chave

"Distribuir leads automaticamente", "roteamento de leads" e "distribuição automática de contatos" podem pertencer ao mesmo guia. Isso deve ser confirmado pela intenção e pelos resultados de busca, não apenas pela semelhança das palavras.

Já distribuição por disponibilidade e deduplicação de contatos resolvem problemas diferentes e podem ter páginas distintas. Não criar uma URL por sinônimo, plural, ordem das palavras ou grafia sem acento.

## Primeira fila: 32 pautas candidatas

As pautas abaixo derivam dos serviços públicos e dos problemas encontrados nas conversas. Ainda exigem pesquisa de intenção, comparação com o conteúdo existente e desenvolvimento técnico. Não foi medido volume de busca, dificuldade ou potencial de receita; não interpretar a lista como palavras-chave validadas.

Todos os caminhos abaixo são propostas dentro de `/guias/`, ainda não publicados.

| Nº | Slug proposto | Problema e entrega editorial própria |
| --- | --- | --- |
| 1 | `distribuicao-de-leads-por-disponibilidade` | Comparar fila e disponibilidade; apresentar regra de distribuição e tratamento de ausência |
| 2 | `evitar-contatos-duplicados-no-crm` | Definir chave de identificação, conflitos e tabela de decisão para mesclagem |
| 3 | `acompanhar-propostas-sem-retorno` | Modelar estados de acompanhamento, encerramento e suspensão dos lembretes |
| 4 | `transferencia-de-ia-para-atendente` | Mostrar critérios de transferência, resumo e confirmação da entrega à equipe |
| 5 | `qualificar-atendimento-por-localidade` | Tratar cidade de execução, ambiguidades e atendimento remoto, sem inferir cidade pelo DDD |
| 6 | `medir-tempo-de-primeira-resposta` | Definir horário útil, reaberturas e denominador do indicador com exemplo calculado |
| 7 | `registrar-origem-do-lead-no-crm` | Mapear origem e UTMs; explicar conflitos e ausência de identificação |
| 8 | `integrar-formulario-ao-crm` | Exemplificar campos obrigatórios, validação, confirmação e erro de envio |
| 9 | `enviar-eventos-do-crm-para-meta` | Documentar pré-requisitos e mapeamento de eventos com exemplos fictícios; consultar documentação oficial |
| 10 | `evitar-eventos-de-conversao-duplicados` | Explicar identificação estável do evento, reenvio e verificação técnica |
| 11 | `testar-webhooks-sem-afetar-clientes` | Preparar ambiente de teste, dados sintéticos e bloqueio de ações reais |
| 12 | `retomar-integracao-apos-falha-de-api` | Definir tentativas, limites e fila de revisão com cenários reproduzíveis |
| 13 | `definir-sistema-de-origem-dos-cadastros` | Criar matriz de autoridade por campo e regra de conflito entre ERP e CRM |
| 14 | `monitorar-falhas-em-fluxos-n8n` | Montar cenário demonstrativo de erro, alerta e retomada; verificar versão e recursos |
| 15 | `atualizar-base-de-conhecimento-de-agente` | Explicar ciclo de aprovação, atualização, rastreabilidade e teste de respostas |
| 16 | `agente-de-ia-consultando-catalogo` | Comparar conteúdo estático e consulta atual; mostrar falha e informação indisponível |
| 17 | `avaliar-respostas-de-agente-de-ia` | Entregar matriz de testes com dúvidas ambíguas, informação ausente e transferência |
| 18 | `limitar-acoes-de-agente-de-ia` | Distinguir consulta, sugestão e execução; criar matriz de ações e autorização |
| 19 | `transformar-mensagens-em-lembretes` | Explicar confirmação de data, fuso e campos ausentes; tratar como projeto demonstrativo |
| 20 | `gerenciar-lembretes-recorrentes` | Modelar recorrência, cancelamento e reenvio; sem prometer suporte a grupos do WhatsApp |
| 21 | `dashboard-de-estoque-disponivel` | Diferenciar estoque físico, reservado e disponível com tabela de cálculo |
| 22 | `dashboard-de-expedicao-e-pedidos-parciais` | Representar separação, expedição e entregas parciais sem contar pedido concluído antes da hora |
| 23 | `dashboard-de-prazos-de-producao` | Definir eventos de entrada e saída e separar tempo de processo e espera |
| 24 | `padronizar-indicadores-entre-setores` | Entregar dicionário de métricas e rotina de reconciliação |
| 25 | `permissoes-em-portais-de-franquias` | Demonstrar acesso por unidade e função usando dados fictícios e teste de isolamento |
| 26 | `controle-de-versoes-de-manuais` | Modelar revisão, aprovação, publicação e ciência da equipe |
| 27 | `checklists-e-planos-de-acao` | Conectar item reprovado a responsável, prazo e evidência de resolução |
| 28 | `central-de-chamados-para-redes` | Definir estados de chamado, prioridades, prazos e regra de reabertura |
| 29 | `integrar-landing-page-ao-atendimento` | Mapear captação até atendimento, confirmação de recebimento e tratamento de falhas |
| 30 | `validar-importacao-de-planilhas` | Definir validação de colunas, relatório de erros e tratamento de registros repetidos |
| 31 | `migrar-sistema-por-etapas` | Preparar mapa de dependências, corte, validação e plano de recuperação |
| 32 | `medir-retrabalho-antes-da-automacao` | Entregar modelo de levantamento de tempo, frequência e correções, com premissas explícitas |

As pautas de guias complementam as páginas comerciais. Se o desenvolvimento resultar apenas em uma resposta curta já coberta pelo serviço, incorporar essa resposta à página existente em vez de abrir uma URL.

## Como caminhar até 5.000

1. **Base:** preservar as 1.540 URLs e analisar as páginas já indexadas. Exportar desempenho por consulta e página, separando marca, serviços e cidades. Comparar também as páginas equivalentes no `.com.br`.
2. **Piloto:** desenvolver e revisar as 32 pautas, consolidando as equivalentes. Se todas forem aprovadas e houver um diretório novo, o total será 1.573 páginas. Não contar pautas rejeitadas como entregas.
3. **Expansão orientada por evidências:** pesquisar novas tarefas, dúvidas, operações de integração e particularidades setoriais. Cada nova URL precisa passar pelo mesmo crivo. Usar marcos de planejamento em 1.800, 2.500, 3.500 e 5.000 páginas; esses números não são limites nem recomendações do Google.
4. **Cidades:** aprimorar primeiro as páginas atuais. Expandir a cobertura municipal somente quando houver informações locais relevantes, fontes atualizadas e um motivo para aquela página existir. Dados demográficos isolados não comprovam uma necessidade comercial nem experiência local.
5. **Reavaliar a meta:** se houver menos de 3.460 novas pautas aprovadas, o total deve ficar abaixo de 5.000 até existirem mais evidências. A exigência de quantidade não supera a qualidade, a factualidade e a manutenção.

Não há um ritmo de publicação que torne conteúdo repetitivo seguro. Lotes menores permitem detectar problemas e controlar regressões; não eliminam risco de avaliação negativa pelo Google.

## Critérios obrigatórios por página

- Uma tarefa ou decisão explícita do leitor; delimitação diferente das páginas existentes.
- Fonte verificável para afirmações, data e versão quando relevantes. Sinalizar demonstrações e limitações.
- Valor próprio: procedimento testado, diagnóstico, tabela de decisão, exemplo calculado ou caso documentado. Reformulação de frases não conta como novidade.
- Em integrações: sistemas e operações realmente disponíveis, autenticação descrita sem segredos, campos, falhas e validação reproduzível.
- Em segmentos: regras e fluxo específicos. Não trocar apenas o substantivo do setor.
- Em localidades: atuação apresentada com precisão e informação útil naquela região. Não inventar filial, cliente ou resultado.
- Título, H1 e descrição coerentes; URL estável; conteúdo principal disponível no HTML; links contextuais e hierarquia navegável.
- Responsável pela revisão e forma de atualizar ou consolidar conteúdo desatualizado.
- Não estabelecer mínimo artificial de palavras ou percentual de texto diferente como garantia de qualidade.

Rascunhos ficam fora da pasta pública e do sitemap. Páginas aprovadas entram no HTML e no sitemap com canônica consistente. Não usar `noindex` como depósito público de milhares de páginas fabricadas nem canonical como remendo de uma arquitetura redundante.

## Proteção e avaliação após cada lote

- Registrar as URLs, o commit e a data do lote. Separar o sitemap por família quando isso ajudar a análise, mantendo o endereço atual compatível com o Search Console.
- Preservar conteúdo útil, URLs e links das páginas existentes. Revisar colisões e canibalização antes de criar outra URL.
- Executar `node site/build.mjs` e `node site/check.mjs`; ampliar as verificações conforme os novos modelos. Conferir páginas e links no celular e no desktop.
- Medir erros 404/5xx, redirecionamentos, bloqueios acidentais, desempenho e arquivos publicados.
- Analisar indexação, impressões, consultas e cliques por lote e família. Comparar períodos equivalentes e considerar mudanças de demanda e atualizações da busca. Com pouco tráfego, pequenas variações não comprovam causa.
- Se houver falha técnica, corrigir ou reverter somente o lote responsável. Se houver repetição ou sobreposição editorial, interromper a expansão daquela família e revisar as páginas.
- Não apagar em massa páginas por baixa indexação nem solicitar validação de uma causa que não foi demonstrada como corrigida.
- Conversões comerciais dependem de mensuração configurada; cliques e indexação não equivalem a vendas. O GA4 ainda precisa de propriedade confirmada.

## Referências oficiais e comerciais

- https://developers.google.com/search/docs/essentials/spam-policies — conteúdo em escala e páginas de entrada semelhantes.
- https://developers.google.com/search/docs/fundamentals/creating-helpful-content — utilidade, originalidade e experiência.
- https://developers.google.com/crawling/docs/crawl-budget — rastreamento não garante indexação; 5.000 páginas estáticas não justificam, por si só, tratar orçamento de rastreamento como o principal problema.
- https://dropflow.com.br/ — posicionamento público e tecnologias apresentadas.
- https://dropflow.com.br/crmwhats/ — apresentação pública do produto.
- https://dropflow.tec.br/servicos/ — escopo comercial atual.

O plano está pronto para orientar pesquisa e produção. Não representa 5.000 páginas produzidas, palavras-chave com demanda comprovada ou garantia de posicionamento.
