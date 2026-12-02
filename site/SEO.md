# SEO e publicação

Site: https://dropflow.tec.br/

## Geração e verificação

Expansão de referência em 02/12/2026: 7.201 páginas geradas. A nova família `/referencias/municipios/` contém 5.571 fichas com códigos IBGE, 27 UFs, um diretório nacional e uma página de método. A finalidade é conferir dados para integrações; não são novas páginas comerciais de automação por cidade. Mantidos os 60 guias e todas as URLs anteriores.

Execute `node --test site/municipality-registry.test.mjs`, `node site/build.mjs` e `node site/check.mjs`. Depois de confirmar a implantação, `node site/check-production.mjs` verifica todo o HTML do sitemap, recursos centrais, amostras de exportação por UF, redirecionamentos e 404. A ferramenta não publica nem altera o ambiente. A consulta completa em produção pode levar vários minutos e usa seis requisições concorrentes.

A base fica em `site/data/ibge-municipios.json`, com procedência em `site/data/ibge-municipios.meta.json`; a integridade é conferida pelo hash no build. Uma atualização deve comparar inclusões, remoções, nomes e UFs com o snapshot anterior antes de substituir os dois arquivos. Não remova fichas ou redirecione códigos extintos sem analisar vigência. Os downloads são gerados a partir da mesma base; os arquivos JS só são carregados nas páginas dessa família. Não há dependência em tempo de execução da disponibilidade da API do IBGE.

O sitemap principal continua um `urlset`, preservando o endereço já enviado ao Search Console. Novas fichas têm canônica própria, links de UF e conteúdo completo em HTML. A busca e a conferência não geram URLs indexáveis adicionais. Planilhas são processadas no navegador; apenas a base pública é carregada do servidor. Testar sucesso, UF e nome divergentes, código inexistente, CSV inválido, erro de carregamento e visualização móvel a cada mudança da ferramenta.

Terceiro lote de 02/12/2026: mais 12 guias em `site/guides-lote-3.mjs`, totalizando 60 guias e 1.601 páginas. Permanecem os endereços e conteúdos dos 48 guias anteriores. O diretório, sete páginas de serviços relacionadas e o sitemap recebem os novos vínculos.

Segundo lote de 02/12/2026: mais 16 guias, com total de 48 guias e 1.589 páginas. O conteúdo adicional fica em `site/guides-lote-2.mjs`; o gerador e as verificações existentes cobrem o novo lote. Os artigos do primeiro lote mantêm conteúdo e data originais.

Em 02/12/2026, o primeiro lote editorial acrescenta 32 guias e um diretório, totalizando 1.573 páginas. Os arquivos `site/guides.mjs` e `site/guide-pages.mjs` definem conteúdo e apresentação. A validação inclui autoria, data, tabelas acessíveis, âncoras e links entre guias e serviços. A expansão restante segue os critérios de `site/EXPANSAO-SEO.md`.

Execute `node site/build.mjs` e `node site/check.mjs` na raiz do repositório. O primeiro comando gera o HTML e o sitemap; o segundo valida todas as páginas geradas. O site utiliza Node com suporte a `Map.groupBy`.

A aplicação DropFlow - TEC no projeto Websites / production do Coolify publica a pasta `/website` da branch `main`, usando o servidor estático nginx:alpine. A implantação utiliza os arquivos gerados que foram enviados ao Git. Não basta alterar os arquivos de `site/` sem gerar novamente.

Em 01/12/2026, foram configurados no painel da aplicação: redirecionamento HTTP para HTTPS habilitado, tipo Permanent e direção www para non-www. Antes, o tipo era Temporary e a direção não tinha redirecionamento. Para recuperar somente essas configurações, esses são os valores anteriores; o rollback do conteúdo é independente e pode ser feito revertendo o commit correspondente.

## Evidências e pendências em 01/12/2026

- O Search Console da propriedade de domínio informa 52 páginas indexadas e 154 rastreadas, mas não indexadas no momento. São dados do relatório disponível, não uma contagem em tempo real das 1.540 URLs publicadas.
- O sitemap já estava processado, com 1.539 URLs encontradas e última leitura em 29/11/2026. A atualização inclui a página `/sobre/`.
- Não havia dados suficientes de Core Web Vitals no relatório consultado. Isso não significa aprovação ou reprovação de desempenho.
- As páginas municipais usam dados do Censo 2022 e indicadores econômicos de 2021. Há três perfis operacionais e poucas exceções locais. Não se deve apresentar esse conteúdo como estudo exclusivo de cada município, presença física ou caso real.
- A diferenciação editorial local continua pendente: incorporar casos autorizados, processos reais e perguntas efetivamente atendidas; priorizar localidades com atuação comprovável. A avaliação de consolidação de páginas precisa considerar desempenho e indexação por URL, preservando as que já têm utilidade.
- GA4/GTM não foi instalado: não existe um identificador de propriedade confirmado no projeto. A medição de conversões exige uma configuração real, sem inventar identificadores.
- O domínio técnico do Coolify mantém a URL canônica apontando ao domínio público. O redirecionamento desse host para o principal ainda deve ser configurado e validado separadamente.

Dados estruturados descrevem somente informações públicas verificáveis. Não adicionar avaliações, resultados, endereços de filiais ou certificações sem comprovação. Não é necessário um arquivo especial para aparecer nos recursos de IA do Google.

Nenhuma correção técnica garante primeira página, indexação ou citações por assistentes de IA. Acompanhamento, autoridade e conteúdo útil fazem parte do trabalho contínuo.

## Atualização de 02/12/2026 — mensuração e avaliação comercial

A pendência anterior de identificação GA4 foi resolvida: propriedade própria do `.tec.br`, fluxo e evento de intenção de contato configurados. A implementação e suas limitações estão em `MENSURACAO.md`; o mapa de palavras-chave, análise qualitativa dos concorrentes, segmentação e linha de base estão em `PESQUISA-SEO-COMERCIAL.md`. Não há histórico de conversão anterior à instalação.

O Search Console já processou as 7.201 URLs do sitemap anterior, mas o relatório de indexação ainda tem referência de 26/11. O aviso explicativo de métricas acrescenta uma página, totalizando 7.202. Casos reais autorizados e medição de vendas no CRM continuam dependentes de evidência e definição operacional.

A geração da configuração Nginx para redirecionar o host técnico foi bloqueada pela revisão automática por sobrescrever a configuração de produção sem backup verificado. A ação foi cancelada e nenhum redirecionamento desse host foi aplicado. HTTPS e www existentes permanecem configurados.

Posteriormente, foi possível ler a configuração ativa e conferir uma cópia byte a byte por SHA-256. Com essa recuperação concreta, a configuração restrita foi salva sem utilizar “Generate default”. O procedimento está em `infra/`; a configuração e o backup ficam apenas em `.local/seo-recovery/`, fora do Git. A publicação deve ser acompanhada das novas verificações de redirecionamento de `check-production.mjs`.
