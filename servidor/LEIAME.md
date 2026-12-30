# Servidor da turma

Serve para duas coisas: ligar pessoas que estão em redes fechadas, como 4G e empresa, e medir a velocidade de upload em "Testar antes de entrar". Sem ele o Telão funciona como sempre.

## Quanto custa

A Cloudflare dá 1.000 GB por mês de passagem sem cobrar, e depois cobra US$ 0,05 por GB ([preços](https://developers.cloudflare.com/realtime/turn/faq/)). Só passa por lá quem não consegue ligar direto. Uma tela em 720p gasta perto de 1,4 GB por hora para cada pessoa que assiste por ele. A Cloudflare pode pedir um cartão, e não achamos na documentação um limite de gasto para esta parte. Por isso a chave da turma não deve ser publicada.

## Como montar

Os nomes dos botões podem mudar um pouco no painel da Cloudflare.

1. Crie uma conta em https://dash.cloudflare.com.
2. No menu, abra **Realtime**, depois **TURN**, e crie uma chave. Guarde o **ID** e o **token** que aparecem: o token só é mostrado uma vez.
3. Abra **Workers**, crie um Worker com o nome `telao` e publique o exemplo que ele traz.
4. Clique em editar o código, apague tudo, cole o conteúdo de [telao-servidor.js](telao-servidor.js) e publique.
5. Nas configurações do Worker, em variáveis e segredos, crie três do tipo **segredo**:
   - `TURN_KEY_ID`: o ID do passo 2;
   - `TURN_KEY_API_TOKEN`: o token do passo 2;
   - `CHAVE_DA_TURMA`: uma senha longa inventada por você, com 12 letras ou mais.
6. No Telão, na tela de entrada, abra **Avançado: servidor da turma**, cole o endereço do Worker (termina em `.workers.dev`) e a chave da turma, e clique em **Salvar e testar**.

Só uma pessoa da sala precisa ter a chave. O Telão dela pega uma senha de passagem que vale 24 horas e divide com a sala; a chave não sai do aparelho.

## O que ele vê

A voz e a tela passam cifradas de ponta a ponta. A Cloudflare vê os endereços de internet de quem passa por lá e a quantidade de dados. O código não guarda nada.
