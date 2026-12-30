/* Servidor da turma do Telão, para o Cloudflare Workers.
   Faz duas coisas pequenas:
   - /passe: troca a chave da turma por uma senha de passagem (TURN) que vale 24 horas;
   - /teste: recebe um punhado de dados e joga fora, para a página medir a velocidade de upload.
   Não vê nem guarda voz, tela, chat ou nome de ninguém.
   Precisa de três segredos no Worker: TURN_KEY_ID, TURN_KEY_API_TOKEN e CHAVE_DA_TURMA. O passo a passo está em LEIAME.md. */
const VALE = 24 * 3600, MAIOR = 4e6;
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'authorization, content-type', 'access-control-max-age': '86400', 'cache-control': 'no-store' };
const diz = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, 'content-type': 'application/json; charset=utf-8' } });
/* freio simples, por endereço: cada máquina da Cloudflare conta a sua parte */
const usos = new Map();
function demais(ip, tipo, max) {
  const t = Date.now(), k = tipo + ip, u = usos.get(k);
  if (usos.size > 5000) usos.clear();
  if (!u || t - u.t > 60000) { usos.set(k, { t, n: 1 }); return false; }
  return ++u.n > max;
}
/* compara sem revelar, pelo tempo, quantas letras estavam certas */
async function igual(a, b) {
  const h = async x => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(x))), [x, y] = [await h(a), await h(b)];
  let d = 0; for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i]; return d === 0;
}
export default {
  async fetch(pedido, env) {
    const rota = new URL(pedido.url).pathname.replace(/\/+$/, ''), ip = pedido.headers.get('cf-connecting-ip') || '';
    if (pedido.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (pedido.method !== 'POST') return diz({ ok: true, oque: 'Servidor da turma do Telão' });
    if (rota === '/teste') {
      if (demais(ip, 't', 40)) return diz({ erro: 'espera' }, 429);
      if (!(+pedido.headers.get('content-length') <= MAIOR)) return diz({ erro: 'grande' }, 413);
      return diz({ n: (await pedido.arrayBuffer()).byteLength });
    }
    if (rota === '/passe') {
      if (demais(ip, 'p', 10)) return diz({ erro: 'espera' }, 429);
      if (!env.TURN_KEY_ID || !env.TURN_KEY_API_TOKEN || String(env.CHAVE_DA_TURMA || '').length < 12) return diz({ erro: 'falta configurar' }, 503);
      const chave = (pedido.headers.get('authorization') || '').replace(/^Bearer /, '');
      if (!await igual(chave, env.CHAVE_DA_TURMA)) return diz({ erro: 'chave' }, 403);
      const r = await fetch('https://rtc.live.cloudflare.com/v1/turn/keys/' + env.TURN_KEY_ID + '/credentials/generate-ice-servers', { method: 'POST', headers: { authorization: 'Bearer ' + env.TURN_KEY_API_TOKEN, 'content-type': 'application/json' }, body: JSON.stringify({ ttl: VALE }) });
      if (!r.ok) return diz({ erro: 'cloudflare', status: r.status }, 502);
      const j = await r.json();
      return diz({ servidores: [].concat(j.iceServers || []).filter(s => s && s.username), vale: VALE });
    }
    return diz({ erro: 'nada aqui' }, 404);
  },
};
