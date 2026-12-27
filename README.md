# Controle financeiro

App de finanças pessoais em um único arquivo HTML, em branco. Cada pessoa guarda os próprios dados no navegador.

- `app/controle-financeiro.html`: o app
- `index.html`: página de download
- `versao.json`: versão atual, consultada pelo app para avisar que há atualização
- `privacidade.html`: como os dados são tratados
- `teste/index.html`: próxima versão, em teste. Guarda dados separados da oficial
- `scripts/liberar.js`: transforma a versão de teste na oficial
- `scripts/testa-drive.js`: testes da gravação no Google Drive
- `scripts/versao.js`: gera o `versao.json` a partir do app

**Nunca envie para cá backups, extratos, faturas ou qualquer dado pessoal.**

## Lançar uma versão

1. No app, acrescente a nova versão no início da lista `VERSOES`.
2. Rode `node scripts/versao.js` e depois `node scripts/versao.js --check`.
3. Envie para a `main`.

O aviso de atualização usa `https://allanandrada-dev.github.io/controle-financeiro-alan/` e só funciona com o GitHub Pages ligado (branch `main`, pasta raiz). Se o endereço mudar, altere `SITE` no app.
