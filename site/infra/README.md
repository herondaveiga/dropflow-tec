# Redirecionamento do hostname técnico

Aplicação exclusiva: DropFlow - TEC. Nenhum proxy global ou outra aplicação é alterado.

Uma cópia byte a byte da configuração ativa foi lida e conferida por SHA-256 na origem e localmente. O backup e a proposta ficam somente em `.local/seo-recovery/`, excluídos do Git. Eles não acompanham clones do repositório público.

A proposta preserva integralmente essa configuração e insere somente um `if` com `return 301` para o host técnico exato. O destino é fixo, sem refletir o Host recebido; caminho e consulta são preservados. O domínio público não satisfaz a condição. O HTTP técnico segue a regra HTTPS já existente antes de chegar ao domínio final.

O campo Custom Nginx configuration estava vazio (padrão automático). A ação “Generate default” foi bloqueada por falta de backup verificado. Após leitura e verificação da cópia real, a alteração restrita foi salva diretamente no campo, sem executar a geração que substituiria regras desconhecidas. A aplicação precisa de implantação para usar essa configuração.

Recuperação: restaurar o conteúdo do backup local `nginx-before-2026-12-02.conf` no mesmo campo e reimplantar somente esta aplicação. Alternativamente, limpar o campo restaura o uso do padrão automático, sujeito à versão do Coolify. A proposta passou em `nginx -t`, usando arquivo temporário sem substituir a configuração ativa.

Validar com `node site/check-production.mjs`: conteúdo de todas as páginas, arquivos de mensuração, respostas 404, HTTPS e www. Definir `DROPFLOW_TECHNICAL_ORIGIN` com a origem HTTPS do host técnico para incluir as três verificações adicionais; a saída informa quantas foram realizadas. Não é um teste destrutivo e não envia mensagens.
