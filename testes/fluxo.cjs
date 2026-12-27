// Roteiros de ponta a ponta. node testes/fluxo.cjs <roteiro> [cel]. Roteiros: comecos, menor, adulto, vida, save
const rot = process.argv[2] || 'comecos';
require('./base.cjs')(process.argv[3] === 'cel').then(async g => {
  const { b, p, T, foto, livre, ir, st, set, erros } = g; let ruins = 0;
  const ok = (n, v, x = '') => { if (!v) ruins++; console.log(v ? 'ok  ' : 'RUIM', rot, n, x === '' ? '' : JSON.stringify(x)); };
  const op = t => p.locator('#caixa .op', { hasText: t }).first().click();
  const cria = async (idade, comeco, nome = 'Zé') => {
    await p.click('text=Nova vida'); await p.fill('#c-nome', nome); await p.click('text=Próximo');
    for (let i = 0; i < 40; i++) { const n = parseInt(await p.locator('.idade b').textContent()); if (n === idade) break; const d = idade - n, a = Math.abs(d) >= 5 ? '5' : '1'; await p.locator('.idade button', { hasText: (d < 0 ? '-' : '+') + a }).click(); }
    await p.locator('.op', { hasText: comeco }).first().click(); for (let i = 0; i < 3; i++) await p.click('text=Próximo');
    await p.click('text=Criar alguém'); await p.click('text=Começar a vida'); await livre();
  };
  const dorme = async () => { await set(() => { jogo.estado.h = 22; jogo.estado.local = 'casa'; jogo.estado.flags.evDia = jogo.estado.dia + 1; jogo.recarregar(); }); await ir('cama'); await op('Dormir até'); return livre(); };
  const app = async a => { await p.click('#cel'); await p.click('.a-' + a); await T(120); };
  const R = {
    async comecos() {
      for (const [i, c, id] of [[14, 'Só estudar', 'estudante'], [15, 'Jovem aprendiz de T.I.', 'aprendiz_ti'], [16, 'Jovem aprendiz de programação', 'aprendiz_dev'], [17, 'Estágio em T.I.', 'estagio_ti'], [20, 'Estágio de dev', 'estagio_dev'], [18, 'Calour', 'facul'], [18, 'Técnic', 'ti'], [23, 'Dev em experiência', 'dev'], [19, 'Balcão', 'padaria'], [30, 'Por conta', 'freela']]) {
        await cria(i, c, '<b>Zé</b>'); const s = await st(); ok(c, s.comeco === id && s.idade0 === i && s.console === 0, [s.comeco, s.idade0, s.emprego?.cargo, s.matriculas.map(m => m.id), s.casa, s.grana]);
        if (i < 18) ok('menor sem namoro', s.fase === 'solteiro'); await dorme(); ok('dormiu', (await st()).dia === s.dia + 1);
        await p.reload(); await T(900); if (id !== 'freela') { await p.evaluate(() => localStorage.clear()); await p.reload(); await T(900); }
      }
    },
    async menor() {
      await cria(15, 'Jovem aprendiz de T.I.'); await ir('porta'); await op('escola'); await T(600); await livre(); let s = await st(); ok('na escola', s.local === 'escola', [s.local, s.h]);
      await ir('carteira'); await op('Prestar'); ok('aula', true, await livre()); s = await st(); ok('assistiu', s.matriculas[0].feitas === 1, s.matriculas);
      await ir('sairaula'); await op('trabalho'); await T(600); await livre(); s = await st(); ok('no suporte', s.local === 'escritorio', s.h); await foto('f_suporte');
      await ir('mesa'); await op('Com atenção'); ok('chamado', true, await livre()); s = await st(); ok('fez 1', s.hoje.tickets === 1);
      await app('garagem'); await foto('f_garagem_menor'); ok('carro bloqueado', /18/.test(await p.locator('.painel').innerText())); await p.click('.painel>header .fechar'); await livre();
      await set(() => { const s = jogo.estado; s.matriculas[0].feitas = s.matriculas[0].total - 1; while ((s.dia - 1) % 7 !== 0) s.dia++; s.h = 7; s.local = 'escola'; s.hoje.aulas = []; jogo.recarregar(); });
      let v = []; for (let i = 0; i < 25 && !(await st()).diplomas.includes('medio'); i++) { await set(() => { const s = jogo.estado; s.hoje.aulas = []; s.h = 7; s.estresse = 5; s.energia = 90; if (s.local !== 'escola') console.log('fora da escola'); }); await ir('carteira'); v = await livre(); } ok('formatura', true, v); s = await st(); ok('diploma', s.diplomas.includes('medio') && !s.matriculas.some(m => m.id === 'medio'), s.diplomas);
      await set(() => { jogo.estado.dia = 120; }); ok('aniversário 18', true, await dorme()); s = await st(); ok('tem 18', s.idade0 + Math.floor((s.dia - 1) / 40) === 18);
    },
    async adulto() {
      await cria(22, 'Dev em experiência'); await set(() => { const s = jogo.estado; s.emprego.desde = s.dia - 29; s.dia = 30; s.emprego.desde = 1; s.desempenho = 80; }); ok('fim do teste', true, await dorme()); let s = await st(); ok('efetivado', s.emprego?.cargo === 'jr', s.emprego);
      await set(() => { const s = jogo.estado; s.emprego.cargo = 'exp'; s.emprego.desde = s.dia - 29; s.desempenho = 10; }); ok('teste ruim', true, await dorme()); s = await st(); ok('saiu', !s.emprego, s.emprego);
      await set(() => { const s = jogo.estado; s.nivel = 9; s.grana = 9000; s.diplomas.push('cc', 'ingles'); s.energia = 90; });
      const tenta = async () => { await set(() => { const s = jogo.estado; s.h = 10; s.energia = 90; s.estresse = 5; s.attr.comunicacao = 8; if (s.convites.length) window.__cv = JSON.parse(JSON.stringify(s.convites[0])); else s.convites = [window.__cv]; s.convites[0].ate = s.dia + 3; }); await app('rede'); await p.locator('.painel button', { hasText: 'Fazer a entrevista' }).first().click(); await op('Começar a entrevista'); await livre(); return st(); };
      const manda = async (a, qual) => { await app(a); if (a === 'rede') await p.locator('.pil', { hasText: 'Lá fora' }).click(); const c = p.locator('.painel .cartao', { hasText: qual }).filter({ has: p.locator('button', { hasText: 'Enviar currículo' }) }).first(), tem = await c.count(); if (tem) await c.locator('button', { hasText: 'Enviar currículo' }).click(); await T(80); await p.click('.painel>header .fechar'); await livre(); if (!tem) return false; await set(() => { const s = jogo.estado; s.curriculos = s.curriculos.slice(-1); s.curriculos[0].chance = 1; s.curriculos[0].volta = s.dia + 1; }); await dorme(); return true; };
      ok('currículo respondido', await manda('vagas', 'Presencial')); for (let i = 0; i < 16 && !s.emprego; i++) s = await tenta(); ok('contratado', !!s.emprego, s.emprego);
      // exterior
      await set(() => { const s = jogo.estado; s.nivel = 12; s.emprego = null; s.xp.front = s.xp.back = 9; s.attr.comunicacao = 8; }); s = await st(); let achou = false;
      for (let i = 0; i < 12 && !achou; i++) { await set(() => { const s = jogo.estado; s.emprego = null; s.hoje.vagas = []; s.convites = []; s.curriculos = []; s.dia += 3; s.h = 10; s.energia = 90; }); achou = await manda('rede', /Portugal|Canadá|Alemanha/); } for (let i = 0; i < 26 && (s.pais || 'br') === 'br'; i++) s = await tenta();
      ok('mudou de país', achou && s.pais !== 'br', [s.pais, s.emprego]); await T(300); await foto('f_fora');
      await dorme(); await set(() => { jogo.estado.grana = 9000; }); await app('vagas'); await p.click('text=Voltar para o Brasil'); await op('Comprar a passagem'); await livre(); s = await st(); ok('voltou', s.pais === 'br', s.pais);
      await set(() => { const s = jogo.estado; s.emprego = { empresa: 'Nuvemzinha', cargo: 'jr', remoto: true, desde: s.dia - 20 }; while ((s.dia - 1) % 7 !== 0) s.dia++; s.h = 9; s.nivel = 14; s.desempenho = 95; s.hoje.foi = false; s.hoje.tickets = 0; s.energia = 95; s.estresse = 0; s.local = 'casa'; jogo.recarregar(); }); await ir('pc'); await foto('f_pc'); await op('Trabalhar para a'); await T(100); if (await p.locator('#caixa .op', { hasText: 'Com atenção' }).count()) await op('Com atenção'); ok('remoto', true, await livre()); ok('trabalhou de casa', (await st()).hoje.tickets === 1);
    },
    async vida() {
      await cria(24, 'Por conta'); await ir('pc'); await op('Criar um projeto'); await p.fill('#nomeproj', 'Fominha'); await p.click('text=Começar projeto'); await livre();
      await set(() => { const s = jogo.estado; s.dev.prog = 60; s.dev.soma = 8; s.dev.sess = 3; s.energia = 90; s.h = 10; }); await ir('pc'); await op('Publicar Fominha'); await T(200); for (let i = 0; i < 3; i++) { await p.locator('.bater').dispatchEvent('pointerdown'); await T(80); } ok('publicou', true, await livre()); let s = await st(); ok('no ar', s.produtos[0]?.usuarios > 0, s.produtos[0]?.nota);
      await set(() => { jogo.estado.grana = 5000; }); await app('loja'); const abas = await p.locator('.painel button').allTextContents(); console.log(abas.slice(0, 14).join(' / ')); const ab = p.locator('.painel button', { hasText: /game|console/i }).first(); if (await ab.count()) await ab.click(); await T(100); await foto('f_loja'); await p.locator('.painel button', { hasText: 'R$' }).first().click(); await T(200); await p.locator('.painel>header .fechar').click({ timeout: 800 }).catch(() => { }); await livre(); s = await st(); ok('comprou na loja', s.grana < 5000, [s.console, s.setup]);
      ok('pessoa criada existe', !!s.gente[0], s.gente[0]?.nome); await set(() => { const s = jogo.estado; s.gente[0].forma = s.dia + 1; s.gente[0].carreira = -1; }); ok('formatura do par', true, await dorme()); s = await st(); ok('carreira', s.gente[0].carreira >= 0, s.gente[0].carreira);
      await set(() => { const s = jogo.estado; s.casa = 2; s.par = 'c0'; s.fase = 'casados'; s.afeto.c0 = 95; s.h = 19; s.bebe = s.dia + 1; s.bebeNome = 'Ada'; s.filhos = [{ nome: 'Gil', nasceu: s.dia - 50, look: { pele: 2, cabelo: 1, cor: 1, camisa: 2, oculos: false } }]; jogo.recarregar(); }); ok('bebê', true, await dorme()); s = await st(); ok('dois filhos', s.filhos.length === 2, s.filhos.map(f => f.nome)); await T(300); await foto('f_familia'); await set(() => { jogo.estado.h = 19.2; jogo.recarregar(); }); await T(200); for (const k of ['filho0', 'filho1', 'par']) { await ir(k); await livre(); }
      await set(() => { const s = jogo.estado; s.local = 'casa'; s.passeio = null; s.estresse = 99; s.h = 10; s.hoje.freela = false; s.energia = 90; jogo.recarregar(); }); await T(200); /* a resposta sorteada pode ter levado o casal para um encontro */ await ir('pc'); await op('Fazer um freela'); await op('automático'); ok('burnout', true, await livre()); s = await st(); ok('recuperou', s.estresse < 90, [s.estresse, s.dia]);
      await set(() => { const s = jogo.estado; s.h = 26.4; s.energia = 60; s.hoje.gato = false; }); const d = (await st()).dia; await ir('gato').catch(() => ir('pet')); await op('Fazer carinho'); await livre(); ok('madrugada', (await st()).dia === d + 1);
      s = await st(); await p.reload(); await T(1000); await p.click('text=Continuar:'); await T(300); await livre(); const q = await st(); ok('save volta', q.dia === s.dia && q.filhos.length === s.filhos.length);
      await app('ajustes'); await p.click('text=Começar outra vida'); await p.click('text=Apagar e começar'); await T(400); ok('apagou', (await p.evaluate(() => localStorage.getItem('localhost.save.v2'))) === null);
    },
    async save() {
      for (const f of require('fs').readdirSync(__dirname + '/saves')) {
        const j = require('fs').readFileSync(__dirname + '/saves/' + f, 'utf8'), v = JSON.parse(j); await p.evaluate(j => localStorage.setItem('localhost.save.v2', j), j); await p.reload(); await T(1000); await p.click('text=Continuar:'); await T(400); await livre(); let s = await st();
        ok(f, s.dia >= v.dia && s.nome === v.nome && Math.abs(s.grana - v.grana) < 2000 && s.produtos.length === v.produtos.length && s.casa === v.casa, [s.dia, s.emprego?.cargo ?? null, s.console, s.setup.celular, s.carro, v.carro]); await foto('f_' + f.replace('.json', ''));
        for (const a of ['perfil', 'vagas', 'rede', 'amor', 'estudos', 'garagem', 'loja', 'projetos', 'casas']) { await p.click('#cel'); await p.click('.a-' + a).catch(() => console.log('sem app', a)); await T(60); await p.click('.painel>header .fechar'); await livre(); } await dorme(); s = await st(); ok('dormiu', s.dia === v.dia + 1 && Number.isFinite(s.grana), s.grana);
      }
    },
  };
  await R[rot](); console.log(rot, 'ruins', ruins, 'erros', erros()); await b.close(); process.exit(ruins || erros() ? 1 : 0);
}).catch(e => { console.log('FALHA', rot, e.message.slice(0, 700), (e.stack || '').split('\n').filter(l => /fluxo/.test(l)).slice(0, 2).join('')); process.exit(1); });
