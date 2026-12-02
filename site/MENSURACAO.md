# Mensuração DropFlow TEC

Configuração em 02/12/2026: propriedade GA4 `566761124`, fluxo `16463516477`, ID público `G-LZK895S4JF`, moeda BRL e fuso São Paulo. Separada da propriedade do site `.com.br`. Não há credencial secreta no código.

## Eventos e limites

- `page_view`: após consentimento, com `content_group` nativo (`inicio`, `servicos`, `guias`, `cidades`, `referencias`, `institucional`).
- `whatsapp_contact_click`: clique no número oficial, com `cta_position` (`flutuante`, `cabecalho`, `conteudo`). Cadastrado como evento principal, uma vez por sessão, sem valor monetário padrão.
- `demo_interaction`: apenas etapas manuais de 1 a 4. O loop automático não gera esses eventos.
- Dimensão personalizada “Posição do contato”: parâmetro `cta_position`, escopo Evento.

Não é enviada confirmação de conversa ou venda; isso requer uma fonte no atendimento/CRM. Não há Measurement Protocol, Google Ads, vinculação de público ou envio de dados pessoais. A medição otimizada do fluxo está desativada para evitar captura automática de pesquisas e formulários. A implantação usa a tag direta GA4, sem incluir o contêiner GTM sugerido no assistente.

## Escolha e minimização

O arquivo `website/analytics.js` só inicializa no hostname público, depois de consentimento. Recusar impede o carregamento de recursos Google; a escolha fica em armazenamento local. Revogar bloqueia eventos, remove os cookies deste GA4 e recarrega a página. Parâmetros da URL e fragmentos são excluídos usando a canônica; a origem é reduzida ao domínio. Essa escolha também limita atribuição por parâmetros de campanha. Os dados das ferramentas municipais não entram nos eventos.

O aviso `/privacidade/` descreve o comportamento implementado; não é uma certificação jurídica. Referência técnica: [consentimento com gtag.js](https://developers.google.com/tag-platform/security/guides/consent).

## Validação reproduzível

`node --test site/analytics.test.mjs site/municipality-registry.test.mjs`

No navegador em produção: abrir em sessão sem escolha, verificar ausência de requisições ao Google, recusar, reabrir preferências, aceitar e verificar a tag da propriedade correta. Navegar por serviço e referência e conferir os grupos no GA4. Clicar no WhatsApp sem enviar mensagem deve medir intenção de contato. Revogar deve interromper a coleta. Relatórios consolidados podem levar 24–48 horas; consentimento recusado, bloqueadores e amostras pequenas limitam a comparação com outras fontes.
