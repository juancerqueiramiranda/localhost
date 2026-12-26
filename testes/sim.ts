// Vida automática por começo de jogo: npx esbuild testes/sim.ts --bundle --platform=node | node
import * as G from '../src/state';
const R = Math.random, st = (p: number) => { const x = R(); return x < p ? 3 : x < p + .25 ? 2 : x < p + .35 ? 1 : 0; }, L = { pele: 0, cabelo: 0, cor: 0, camisa: 0, oculos: false };
const casos: [G.ComecoId, number, number][] = [['estudante', 14, -1], ['aprendiz_ti', 15, -1], ['aprendiz_dev', 16, -1], ['estagio_dev', 20, 0], ['facul', 18, 0], ['ti', 18, 0], ['dev', 22, 0], ['padaria', 19, 0], ['freela', 25, 0]];
function run(c: G.ComecoId, idade: number, casa: number, p: number, rows: any, N: number) {
  const s = G.novo('T', L, 'autodidata', 'procrastinacao', { logica: 3, criatividade: 3, foco: 3, comunicacao: 4 }, { idade, comeco: c, casa, pet: { tipo: 'gato', nome: 'N', cor: 0 }, familia: { mae: L, pai: L }, amor: null, namora: false }); let alt = 0;
  while (s.dia <= 240) {
    if (s.colapso) G.colapso(s); G.conferirMetas(s); if (s.emprego?.cargo === 'exp' && G.diasCasa(s) > 30) s.desempenho >= 55 ? (s.emprego.cargo = 'jr') : (s.emprego = null);
    if ([10, 30, 60, 120, 240].includes(s.dia)) { const r = rows[s.dia] ??= { g: 0, niv: 0, casa: 0, carro: 0, seg: 0, pr: 0, sal: 0, des: 0, col: 0, renda: 0, dipl: 0, verm: 0 }; r.g += s.grana / N; r.niv += s.nivel / N; r.casa += s.casa / N; r.carro += s.carro / N; r.seg += s.seguidores / N; r.pr += s.produtos.length / N; r.sal += G.salario(s) / N; r.des += (s.emprego ? 0 : 1) / N; r.col += (s.flags.colapsos || 0) / N; r.renda += s.produtos.reduce((a, x) => a + G.rendaDia(x), 0) / N; r.dipl += s.diplomas.length / N; r.verm += s.divida / N; }
    G.comer(s, false); const aula = () => { const m = G.aulaAgora(s); if (!m) return; const noite = G.CURSOS[m.id].turno === 'noite'; G.deslocar(s, 'escola'); if (noite) s.h = Math.max(18, s.h); G.temProva(m) ? G.assistir(s, m, 'prova', st(p)) : G.assistir(s, m, 'atento'); G.deslocar(s, 'casa'); };
    const manha = s.matriculas.some(m => m.id === 'medio'); if (manha) aula();
    if (s.emprego && G.util(s.dia) && s.emprego.desde <= s.dia && s.h <= (G.tarefas(s) === 1 ? 15.5 : 14)) { if (!s.emprego.remoto) G.deslocar(s, 'escritorio'); s.hoje.foi = true; for (let i = 0; i < G.tarefas(s) && s.energia > 10; i++) G.trabalhar(s, st(p)); if (s.emprego.cargo !== 'exp') G.pedirPromocao(s); if (!s.emprego.remoto) G.deslocar(s, 'casa'); }
    if (!manha) aula(); for (const m of [...s.matriculas]) if (G.CURSOS[m.id].turno === 'online' && s.energia > 20 && s.h < 22) G.assistir(s, m, G.temProva(m) ? 'prova' : 'atento', st(p));
    if (s.dia % 3 === 0 && (!s.emprego || s.dia % 9 === 0) && s.h < 21) { const v = G.vagasDoDia(s).filter(v => v.pais === 'br' && !G.faltaVaga(s, v).length && G.pagaVaga(s, v) > G.salario(s) * 1.15).sort((a, b) => G.pagaVaga(s, b) - G.pagaVaga(s, a))[0]; if (v) { s.h += 2; if (st(p) >= 2) G.contratar(s, v); } }
    G.gato(s); G.comer(s, false); G.postar(s, 'tutorial'); G.postar(s, 'meme'); if (s.seguidores >= 1000 && s.dia - s.publi >= 5) { s.publi = s.dia; G.aplica(s, { grana: G.valorPubli(s) }); }
    while (!s.colapso && s.h < 23 && s.energia >= 14) {
      if (s.estresse > 55) { G.relaxar(s); continue; } if (s.grana < 900 && !s.hoje.freela) { G.freela(s, st(p)); continue; }
      alt++; if (alt % 4 === 0) { const r = (['front', 'jogos', 'back', 'seg'] as const).find(r => s.xp[r] < 9); if (r) { G.estudar(s, r); continue; } }
      if (!s.dev) { const ts = (['ia', 'sistema', 'jogo', 'app', 'site'] as G.Tipo[]).filter(t => G.TIPOS[t].nivel <= s.nivel), t = ts[Math.floor(R() * Math.min(2, ts.length))], T = G.TIPOS[t]; G.criarProduto(s, 'x', t, T.bons[Math.floor(R() * T.bons.length)], R() < .6 ? T.foco : 'visual', T.monet); }
      if (s.dev!.prog >= G.TIPOS[s.dev!.tipo].alvo) { if (s.dev!.bugs > 4) G.corrigir(s, s.dev!, st(p)); else G.lancar(s, st(p)); } else G.programar(s, st(p));
    }
    const cs = G.CASAS[s.casa + 1]; if (cs && G.anos(s) >= 18 && s.nivel >= cs.nivel && s.grana > cs.entrada + cs.mes * 2) { s.grana -= cs.entrada; s.casa++; } const k2 = G.CARROS[s.carro + 1]; if (k2 && (G.anos(s) >= 18 || s.carro < 0) && s.grana > k2.preco * 1.5 + 800) { s.grana -= k2.preco; s.carro++; }
    const co = G.CONSOLES[s.console + 1]; if (co && s.grana > co.preco * 2 + 300) { s.grana -= co.preco; s.console++; } for (const k of Object.keys(G.LOJA) as G.Peca[]) { const it = G.LOJA[k].itens[s.setup[k] + 1]; if (it && s.grana > it[1] * 2 + 800) { s.grana -= it[1]; s.setup[k]++; } }
    G.dormir(s);
  }
}
for (const [c, i, casa] of casos) { const rows: any = {}; for (let n = 0; n < 80; n++) run(c, i, casa, .55, rows, 80); console.log('\n' + c, i); for (const [d, r] of Object.entries(rows) as any) console.log(String(d).padStart(4), Object.entries(r).map(([k, v]: any) => k + ' ' + (Math.abs(v) < 20 ? v.toFixed(1) : Math.round(v))).join(' | ')); }
