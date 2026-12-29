# Testes do Telão

`npm ci && npx playwright install chromium && npm test` abre várias pessoas de mentira em salas de verdade, com um servidor de salas local e uma rede simulada (atraso, perda e quedas), joga os oito jogos, minimiza o navegador e confere placar, tema, atalhos e aviso de falha.

- `npm test -- jogos` roda só os casos com esse nome.
- `npm run rede -- pavio ruim 4 15` mede travadas e atraso (jogo, perfil, pessoas, segundos).
- Antes de testar, monte a página com `node app/montar.js`.

O GitHub roda tudo a cada envio, e uma versão só é publicada se os testes passarem. O servidor público de salas e a internet de verdade não entram nestes testes.
