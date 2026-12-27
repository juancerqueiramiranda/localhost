// Conta e save na nuvem, com o Supabase local ligado e public/ servido na porta 8123.
// node testes/conta.cjs [roteiro]   roteiros: aparelhos, link, codigo, conflito, perdas, apagar, segura
const { chromium } = require('playwright'), fs = require('fs');
const API = 'http://127.0.0.1:54321', MAIL = 'http://127.0.0.1:54324', FOTO = process.env.FOTOS || '/tmp/', rot = process.argv[2] || 'aparelhos';
const save = (f, m) => { const s = JSON.parse(fs.readFileSync(__dirname + '/saves/' + f + '.json', 'utf8')); return JSON.stringify(Object.assign(s, m)); };
const email = `${rot}${Date.now()}@teste.dev`; let ruins = 0; const ok = (n, v, x = '') => { if (!v) ruins++; console.log(v ? 'ok  ' : 'RUIM', rot, '-', n, x === '' ? '' : JSON.stringify(x)); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const aparelho = async (vida, cel = false) => {
    const c = await b.newContext(cel ? { viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1280, height: 760 } }), p = await c.newPage(); p.setDefaultTimeout(9000);
    p.on('pageerror', e => { ruins++; console.log('ERRO', e.message); });
    await p.goto('http://localhost:8123'); if (vida) await p.evaluate(v => localStorage.setItem('localhost.save.v2', v), vida);
    const a = { p, c, foto: n => p.screenshot({ path: `${FOTO}c_${n}.png` }), menu: () => p.waitForSelector('#menu button'), recarrega: async () => { await p.reload(); await a.menu(); },
      vida: () => p.evaluate(() => JSON.parse(localStorage.getItem('localhost.save.v2') || 'null')), meta: () => p.evaluate(() => JSON.parse(localStorage.getItem('localhost.nuvem.v1') || 'null')),
      menuTxt: () => p.locator('#menu').innerText(),
      codigo: async (e = email, novo = true) => { await p.fill('#c-email', e); await p.waitForTimeout(1100); await p.click('text=Entrar por e-mail'); await p.waitForSelector('#c-codigo'); let t; for (let i = 0; i < 40 && !t; i++) { const l = await (await fetch(`${MAIL}/api/v1/search?query=to:${e}`)).json(); const m = l.messages?.find(m => !vistos.has(m.ID)); if (m) { vistos.add(m.ID); t = m.Subject.match(/\d{6}/)?.[0]; } else await p.waitForTimeout(150); } await p.fill('#c-codigo', t); await p.press('#c-codigo', 'Enter'); },
      entra: async e => { await p.click('text=Entrar na conta'); await a.codigo(e); await p.waitForFunction(() => !document.querySelector('#c-codigo')); },
      joga: async () => { await p.click('text=Continuar:'); await p.waitForTimeout(500); for (let i = 0; i < 40 && !await p.evaluate(() => jogo.livre); i++) { await p.evaluate(() => (document.querySelector('#caixa:not([hidden]) .op,#veu:not([hidden]) .forte,#veu:not([hidden]) .corpo button'))?.click()); await p.waitForTimeout(100); } },
      ajustes: async () => { await p.click('#cel'); await p.click('.a-ajustes'); }, fecha: () => p.click('#veu .fechar'),
      mexe: async m => { await p.evaluate(m => Object.assign(jogo.estado, m), m); await a.ajustes(); await p.locator('.app-corpo >> text=/som$/').click(); await a.fecha(); },
      salvo: () => p.waitForFunction(() => { const m = JSON.parse(localStorage.getItem('localhost.nuvem.v1')); return m?.dono && !m.sujo; }).catch(async e => { await a.foto('travou'); throw Error('não salvou ' + JSON.stringify(await a.meta()) + (await p.evaluate(() => document.querySelector('.jconta')?.innerText)) + e.stack.split('\n').slice(-2)); }) };
    return a;
  }; const vistos = new Set();
  const R = {
    async aparelhos() {
      const pc = await aparelho(save('rico', { nome: 'Antiga', grana: 777 })); await pc.recarrega(); await pc.foto('menu'); await pc.p.click('text=Entrar na conta'); await pc.p.waitForTimeout(150); await pc.foto('entrar'); await pc.p.click('.jconta .fechar');
      const antes = await pc.vida(); await pc.entra(); await pc.salvo(); ok('save antigo subiu', (await pc.meta()).rev === 1); ok('mostra o e-mail', (await pc.menuTxt()).includes(email));
      const cel = await aparelho(null, true); await cel.recarrega(); await cel.entra(); await cel.p.waitForSelector('text=Continuar: Antiga'); ok('celular recebeu igual', JSON.stringify(await cel.vida()) === JSON.stringify(antes)); await cel.foto('cel_menu');
      await cel.joga(); await cel.mexe({ grana: 4321 }); await cel.salvo(); await cel.ajustes(); await cel.p.waitForTimeout(300); await cel.foto('cel_ajustes'); ok('ajustes diz salvo', (await cel.p.locator('.cartao [role=status]').innerText()).includes('Tudo salvo'));
      await pc.recarrega(); ok('PC pegou o progresso do celular', (await pc.vida()).grana === 4321);
      await pc.joga(); await pc.p.evaluate(() => { jogo.estado.grana = 5555; }); await pc.ajustes(); await pc.p.locator('.app-corpo >> text=/som$/').click(); await pc.p.close({ runBeforeUnload: false }); await cel.p.waitForTimeout(700); await cel.recarrega(); console.log('info fechar a aba logo depois:', (await cel.vida()).grana);
    },
    // Com o modelo de e-mail padrão do Supabase, que manda link em vez de código (precisa subir o Supabase local sem os modelos do config).
    async link() {
      const a = await aparelho(save('rico', { nome: 'Lia' })); await a.recarrega(); await a.p.click('text=Entrar na conta'); await a.p.fill('#c-email', email); await a.p.click('text=Entrar por e-mail'); await a.p.waitForSelector('#c-codigo'); await a.p.waitForTimeout(150); await a.foto('email_enviado');
      let u; for (let i = 0; i < 40 && !u; i++) { const l = await (await fetch(`${MAIL}/api/v1/search?query=to:${email}`)).json(); if (l.messages?.[0]) u = (await (await fetch(`${MAIL}/api/v1/message/${l.messages[0].ID}`)).json()).HTML.match(/href="([^"]+)"/)?.[1].replace(/&amp;/g, '&'); else await a.p.waitForTimeout(150); }
      await a.p.goto(u); await a.menu(); await a.salvo(); ok('entrou pelo link e subiu a vida', (await a.menuTxt()).includes(email) && (await a.meta()).rev === 1, a.p.url());
    },
    // Só com o site compilado com NUVEM_ENTRADAS=email,codigo
    async codigo() {
      const a = await aparelho(save('rico', { nome: 'Caio' }), true), p = a.p, corpo = async () => { let l; for (let i = 0; i < 60 && !l; i++) { l = (await (await fetch(`${MAIL}/api/v1/search?query=to:${email}`)).json()).messages?.[0]; if (!l) await p.waitForTimeout(150); } return (await (await fetch(`${MAIL}/api/v1/message/${l.ID}`)).json()); };
      await a.recarrega(); await p.click('text=Entrar na conta'); await p.fill('#c-email', email); await p.click('text=Entrar por e-mail'); await p.waitForSelector('#c-codigo'); const m = await corpo(), cod = m.Text.match(/\b\d{6}\b/)[0];
      ok('e-mail traz o código e nenhum link', m.Subject.includes(cod) && !/href=/.test(m.HTML)); ok('tela não fala em link', !/link/i.test(await p.locator('.jconta').innerText())); await p.waitForTimeout(1200); await a.foto('codigo');
      ok('espera um minuto', await p.locator('button:has-text("Mandar outro código em")').isDisabled()); await a.recarrega(); await p.click('text=Entrar na conta'); ok('voltou direto para o código', await p.locator('#c-codigo').isVisible());
      const t1 = await p.locator('button:has-text("Mandar outro")').innerText(); await p.waitForTimeout(2200); ok('contagem anda', t1 !== await p.locator('button:has-text("Mandar outro")').innerText());
      await p.fill('#c-codigo', cod === '111111' ? '222222' : '111111'); await p.click('text=Entrar com o código'); await p.waitForSelector('text=Código errado'); ok('código errado avisa', true);
      await p.evaluate(() => { const c = JSON.parse(sessionStorage.getItem('localhost.codigo')); c.t -= 61000; sessionStorage.setItem('localhost.codigo', JSON.stringify(c)); }); await p.waitForTimeout(1300); await p.click('text=/^Mandar outro código$/'); await p.waitForSelector('button:has-text("Mandar outro código em")'); let n; for (let i = 0; i < 40 && (!n || n === cod); i++) { await p.waitForTimeout(150); n = (await corpo()).Text.match(/\b\d{6}\b/)[0]; } ok('chegou outro código', n !== cod);
      await p.fill('#c-codigo', n); await p.click('text=Entrar com o código'); await p.waitForFunction(() => !document.querySelector('#c-codigo')); await a.salvo(); ok('entrou e subiu a vida', (await a.menuTxt()).includes(email) && (await a.meta()).rev === 1); ok('esqueceu o pedido', await p.evaluate(() => !sessionStorage.getItem('localhost.codigo')));
    },
    async conflito() {
      const a = await aparelho(save('novo', { nome: 'Ana' })); await a.recarrega(); await a.entra(); await a.salvo();
      const x = await aparelho(save('rico', { nome: 'Bia' })); await x.recarrega(); await x.entra(); await x.p.waitForSelector('text=Duas vidas'); await x.p.waitForTimeout(150); await x.foto('escolha'); await x.p.click('text=Continuar com Ana'); await x.p.click('text=Voltar'); await x.p.click('text=Continuar com Bia'); await x.p.waitForTimeout(150); await x.foto('certeza'); await x.p.click('text=Ficar com a que'); await x.salvo(); ok('ficou a do aparelho', (await x.vida()).nome === 'Bia');
      await a.recarrega(); ok('o outro recebeu', (await a.vida()).nome === 'Bia');
      await a.joga(); await a.mexe({ grana: 50 }); await a.salvo(); await x.recarrega(); await x.joga(); await x.mexe({ grana: 60 }); await x.salvo();
      await a.p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await a.p.waitForSelector('#menu button'); ok('voltou para a aba e pegou o mais novo', (await a.vida()).grana === 60 && !(await a.p.$('.jconta')));
      await a.joga(); await a.salvo(); await x.recarrega(); await x.joga(); await x.mexe({ grana: 111 }); await x.salvo(); await a.mexe({ grana: 222 }); await a.p.waitForSelector('text=Duas vidas'); ok('avisou no meio do jogo', true); await a.foto('no_jogo');
      await a.p.click('text=Na sua conta'); await a.p.click('text=Ficar com a que'); await a.p.waitForSelector('#menu button'); ok('trocou pela da conta', (await a.vida()).grana === 111); await a.recarrega(); ok('sem conflito depois', !(await a.p.$('.jconta')));
    },
    async perdas() {
      const a = await aparelho(save('rico', { nome: 'Caio' })); await a.recarrega(); await a.entra(); await a.salvo(); await a.joga();
      await a.p.route('**/rest/v1/**', r => r.abort()); await a.mexe({ grana: 9001 }); await a.p.waitForTimeout(4600); await a.ajustes(); ok('avisa que está sem conexão', (await a.p.locator('.cartao [role=status]').innerText()).includes('Sem conexão')); await a.fecha(); ok('salvou local', (await a.vida()).grana === 9001 && (await a.meta()).sujo);
      const t = Date.now(); await a.recarrega(); ok('abre sem servidor', (await a.menuTxt()).includes('Caio'), Date.now() - t); await a.p.unroute('**/rest/v1/**'); await a.recarrega(); await a.salvo(); ok('subiu quando voltou', (await a.meta()).rev === 2);
      // a gravação chega, mas a resposta se perde
      await a.joga(); let cortou = 0; await a.p.route('**/rpc/salvar_vida', async r => { if (!cortou++) { await r.fetch(); return r.abort(); } return r.continue(); }); await a.mexe({ grana: 9002 }); await a.p.waitForTimeout(5000); await a.mexe({ grana: 9003 }); await a.salvo(); ok('resposta perdida não vira conflito', !(await a.p.$('.jconta')) && (await a.vida()).grana === 9003, await a.meta());
      // servidor travado: o menu não pode ficar preso
      await a.p.route('**/rest/v1/**', () => {}); const t2 = Date.now(); await a.recarrega(); ok('servidor travado não prende o menu', Date.now() - t2 < 9000, Date.now() - t2);
      // sessão vencida, joga sem conta e entra de novo
      await a.p.unroute('**/rest/v1/**'); await a.p.evaluate(() => localStorage.removeItem('localhost.conta')); await a.recarrega(); await a.joga(); await a.mexe({ grana: 9004 }); await a.recarrega(); await a.entra(); await a.salvo(); ok('progresso sem sessão não se perdeu', (await a.vida()).grana === 9004);
    },
    async apagar() {
      const a = await aparelho(save('rico', { nome: 'Duda' })); await a.recarrega(); await a.entra(); await a.salvo(); const o = await aparelho(); await o.recarrega(); await o.entra(); await o.p.waitForSelector('text=Continuar: Duda');
      await a.joga(); await a.ajustes(); await a.p.click('text=Começar outra vida'); ok('texto diz que apaga da conta', (await a.p.locator('#caixa').innerText()).includes('da sua conta')); await a.p.click('text=Apagar e começar'); await a.salvo(); await o.recarrega(); ok('sumiu no outro', (await o.vida()) === null);
      const s = save('novo', { nome: 'Eva' }); await o.p.evaluate(v => { localStorage.setItem('localhost.save.v2', v); const m = JSON.parse(localStorage.getItem('localhost.nuvem.v1')); m.sujo = true; localStorage.setItem('localhost.nuvem.v1', JSON.stringify(m)); }, s); await o.recarrega(); await o.salvo();
      await o.p.click('text=Minha conta'); await o.p.waitForTimeout(150); await o.foto('minha_conta'); await o.p.click('text=Sair da conta'); await o.p.locator('.jconta button', { hasText: /^Sair$/ }).click(); await o.p.waitForFunction(() => !localStorage.getItem('localhost.save.v2')); await o.menu(); ok('saiu e limpou', (await o.menuTxt()).includes('Entrar na conta'));
      await a.recarrega(); ok('vida nova chegou', (await a.vida())?.nome === 'Eva'); await a.p.click('text=Minha conta'); await a.p.click('text=Apagar minha conta'); await a.p.click('.jconta >> text="Apagar a conta"'); await a.p.waitForFunction(() => !localStorage.getItem('localhost.conta')); ok('conta apagada, vida fica aqui', (await a.vida()).nome === 'Eva');
      await o.entra(); ok('conta nova vem vazia', (await o.vida()) === null);
    },
    async segura() {
      const K = process.env.CHAVE, h = t => ({ apikey: K, 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) });
      const novo = async n => { const e = n + email; const r = await (await fetch(API + '/auth/v1/signup', { method: 'POST', headers: h(), body: JSON.stringify({ email: e, password: 'senha-de-teste-1' }) })).json(); return { t: r.access_token, id: r.user.id }; };
      const rpc = (f, t, c) => fetch(`${API}/rest/v1/rpc/${f}`, { method: 'POST', headers: h(t), body: JSON.stringify(c) }), v = { v: 2, z: 1, a: 2 };
      const [a, x] = [await novo('a'), await novo('x')]; let r = await (await rpc('salvar_vida', a.t, { dados: v, base: 0, aparelho: 'q' })).json(); ok('grava', r[0].ok && r[0].rev === 1, r);
      r = await (await rpc('salvar_vida', a.t, { dados: v, base: 0, aparelho: 'q' })).json(); ok('revisão velha é recusada', !r[0].ok && r[0].rev === 1, r);
      const c = await Promise.all(Array.from({ length: 8 }, () => rpc('salvar_vida', a.t, { dados: v, base: 1, aparelho: 'q' }).then(r => r.json()))); ok('só uma de 8 gravações juntas passa', c.filter(r => r[0].ok).length === 1);
      ok('um não lê o do outro', (await (await fetch(API + '/rest/v1/saves?select=*', { headers: h(x.t) })).json()).length === 0); ok('sem conta não lê', !(await fetch(API + '/rest/v1/saves?select=*', { headers: h() })).ok); ok('sem conta não grava', !(await rpc('salvar_vida', null, { dados: v, base: 0, aparelho: 'q' })).ok);
      for (const m of ['POST', 'PATCH', 'DELETE']) ok(m + ' direto é recusado', !(await fetch(`${API}/rest/v1/saves?dono=eq.${a.id}`, { method: m, headers: h(a.t), body: m === 'DELETE' ? undefined : JSON.stringify({ dono: a.id, rev: 99 }) })).ok);
      ok('save gigante é recusado', !(await rpc('salvar_vida', x.t, { dados: { v: 2, x: 'a'.repeat(250000) }, base: 0, aparelho: 'q' })).ok); ok('save que não é objeto é recusado', !(await rpc('salvar_vida', x.t, { dados: [1], base: 0, aparelho: 'q' })).ok);
      ok('sem conta não apaga', !(await rpc('apagar_conta', null, {})).ok); await rpc('apagar_conta', x.t, {}); ok('apagar conta só apaga a própria', (await (await fetch(API + '/rest/v1/saves?select=rev', { headers: h(a.t) })).json())[0]?.rev === 2);
    },
  };
  try { await R[rot](); } catch (e) { ruins++; console.log('RUIM', rot, e.message.split('\n').slice(0, 6).join(' | ')); }
  await b.close(); console.log(ruins ? `${rot}: ${ruins} falhas` : `${rot}: tudo certo`); process.exit(ruins ? 1 : 0);
})();
