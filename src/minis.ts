// Minigames de T.I., de dev, da escola e da padaria. Todos devolvem de 0 a 3 estrelas.
import { CHAMADOS, CLIENTES, EMAILS, IMPRIME, PECAS, PEDIDOS, PRODUTOS, PROVA } from './desafios';
import { reais, type State } from './state';
import { som } from './audio';
import { botao, el, painel, relogio, resultado, tempo, tiraUm } from './ui';

const R = Math.random, mist = <T,>(a: T[]) => a.map(x => [R(), x] as [number, T]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const mC: number[] = [], mI: number[] = [], mP: number[] = [], mE: number[] = [], mQ: number[] = [];
const barraTempo = () => { const i = el('i'); return [i, el('div.barra.tempo', {}, i)] as const; };

/** Suporte: faça perguntas, descubra a causa. Quanto menos testes, melhor. */
export function jogoChamado(s: State): Promise<number> {
  const k = CHAMADOS[tiraUm(CHAMADOS, mC)];
  return painel('Chamado aberto', (c, fim) => {
    const [i, b] = barraTempo(), pistas = el('div.pistas'), ordem = mist(k.causas.map((_, j) => j)); let usados = 0, erros = 0, ok = false;
    const acaba = (n: number) => { if (ok) return; ok = true; parar(); c.querySelectorAll('button').forEach(x => (x.disabled = true)); causas[ordem.indexOf(k.certa)].classList.add('achou'); resultado(c, n, k.porque, fim); };
    const testes = k.testes.map(([t, r]) => botao(t, () => { usados++; som('toque'); pistas.append(el('p', {}, el('b', {}, t + ': '), r)); testes.find(x => x.textContent === t)!.disabled = true; }, 'pil'));
    const causas = ordem.map(j => { const x = botao(k.causas[j], () => { if (j === k.certa) acaba(erros ? 1 : usados < 3 ? 3 : 2); else { x.disabled = true; x.classList.add('errou'); som('errado'); if (++erros > 1) acaba(0); else dica.textContent = 'Não era isso. Você tem mais uma chance.'; } }, 'linha'); return x; });
    const dica = el('p.dica', {}, 'Descubra a causa. Usar os três testes ajuda, mas custa a terceira estrela.');
    c.append(el('blockquote', {}, el('b', {}, k.quem + ': '), k.msg), b, el('h4', {}, 'Testar'), el('div.opcoes', {}, ...testes), pistas, el('h4', {}, 'Qual é o problema?'), el('div.codigo', {}, ...causas), dica); const parar = relogio(tempo(s, 34), i, () => acaba(0));
  }, false) as Promise<number>;
}

// Cabos: cada peça tem saídas em bits (1 cima, 2 direita, 4 baixo, 8 esquerda).
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], gira = (m: number) => ((m << 1) | (m >> 3)) & 15;
export function jogoCabos(s: State): Promise<number> {
  const W = 5, H = 4; let g: number[] = [];
  const montar = () => {
    for (;;) { // caminho sorteado do canto do switch até o do computador
      const v = new Set<number>([0]), cam = [0]; let x = 0, y = 0;
      while (!(x === W - 1 && y === H - 1)) { const o = [0, 1, 2, 3].filter(d => { const a = x + DX[d], b = y + DY[d]; return a >= 0 && b >= 0 && a < W && b < H && !v.has(b * W + a); }); if (!o.length) break; const d = o[Math.floor(R() * o.length)]; x += DX[d]; y += DY[d]; v.add(y * W + x); cam.push(y * W + x); }
      if (x !== W - 1 || y !== H - 1 || cam.length < 9) continue; g = Array.from({ length: W * H }, () => [5, 3, 7, 3][Math.floor(R() * 4)]);
      cam.forEach((p, i) => { let m = 0; for (const q of [cam[i - 1], cam[i + 1]]) if (q !== undefined) for (let d = 0; d < 4; d++) if (p % W + DX[d] === q % W && Math.floor(p / W) + DY[d] === Math.floor(q / W)) m |= 1 << d; if (i === 0) m |= 8; if (i === cam.length - 1) m |= 2; g[p] = m; });
      g = g.map(m => { for (let k = Math.floor(R() * 4); k > 0; k--) m = gira(m); return m; }); return;
    }
  };
  const ligados = () => { const on = new Set<number>(); if (!(g[0] & 8)) return on; const f = [0]; on.add(0); while (f.length) { const p = f.pop()!, x = p % W, y = Math.floor(p / W); for (let d = 0; d < 4; d++) { const a = x + DX[d], b = y + DY[d], q = b * W + a; if (g[p] & (1 << d) && a >= 0 && b >= 0 && a < W && b < H && !on.has(q) && g[q] & (1 << ((d + 2) % 4))) { on.add(q); f.push(q); } } } return on; };
  montar(); while (ligados().has(W * H - 1) && g[W * H - 1] & 2) montar();
  return painel('Organize os cabos', (c, fim) => {
    const [i, b] = barraTempo(), grade = el('div.cabos', { style: `grid-template-columns:repeat(${W},1fr)` }); let ok = false;
    const des = (cv: HTMLCanvasElement, m: number, on: boolean) => { const x = cv.getContext('2d')!; x.clearRect(0, 0, 24, 24); for (const [cor, a] of [['#1b1024', 4], [on ? '#2fc0a8' : '#8d7b98', 3], [on ? '#a5f0dc' : '#b9a9c2', 1]] as [string, number][]) { x.fillStyle = cor; const o = 12 - a, w = a * 2; if (a === 1) { if (m & 1) x.fillRect(10, 0, 2, 12); if (m & 4) x.fillRect(10, 10, 2, 14); if (m & 8) x.fillRect(0, 10, 12, 2); if (m & 2) x.fillRect(10, 10, 14, 2); continue; } x.fillRect(o, o, w, w); if (m & 1) x.fillRect(o, 0, w, 12); if (m & 2) x.fillRect(12, o, 12, w); if (m & 4) x.fillRect(o, 12, w, 12); if (m & 8) x.fillRect(0, o, 12, w); } };
    const cvs = g.map(() => el('canvas', { width: 24, height: 24 }) as HTMLCanvasElement), bts = g.map((_, p) => { const t = botao('', () => { if (ok) return; g[p] = gira(g[p]); pinta(); }, 'cabo'); t.setAttribute('aria-label', `Peça da linha ${Math.floor(p / W) + 1}, coluna ${p % W + 1}`); t.append(cvs[p]); return t; });
    const pinta = () => { const on = ligados(); g.forEach((m, p) => des(cvs[p], m, on.has(p))); if (on.has(W * H - 1) && g[W * H - 1] & 2) acaba(true); };
    const acaba = (v: boolean) => { if (ok) return; ok = true; const r = parar(); bts.forEach(x => (x.disabled = true)); resultado(c, v ? (r > .45 ? 3 : r > .2 ? 2 : 1) : 0, v ? 'Sinal verde. Alguém no segundo andar gritou "voltou!".' : 'O tempo acabou e a planilha não salvou.', fim); };
    c.append(el('p', {}, 'Toque nas peças para girar. Leve o sinal do switch, no alto à esquerda, até o computador, embaixo à direita.'), b, el('div.quadrocabos', {}, el('span', {}, 'Switch'), grade, el('span.pcfim', {}, 'PC'))); grade.append(...bts); const parar = relogio(tempo(s, 46), i, () => acaba(false)); pinta();
  }, false) as Promise<number>;
}

/** Monte o PC: atender o pedido sem estourar o orçamento. */
export function jogoPecas(s: State): Promise<number> {
  const p = PEDIDOS[tiraUm(PEDIDOS, mQ)];
  return painel('Monte o computador', (c, fim) => {
    const [i, b] = barraTempo(), esc = [0, 0, 0, 0], area = el('div'), tot = el('p.num'), dica = el('p.dica', {}, 'Escolha uma peça de cada. O cliente reclama se faltar força ou se passar do orçamento.'); let erros = 0, ok = false;
    const custo = () => esc.reduce((a, e, k) => a + PECAS[k].it[e][1], 0);
    const acaba = (n: number) => { if (ok) return; ok = true; parar(); entrega.disabled = true; resultado(c, n, n ? `${p.quem} levou por ${reais(custo())} e já mandou foto.` : `${p.quem} foi comprar na concorrência.`, fim); };
    const entrega = botao('Entregar', () => { const falta = p.min.findIndex((m, k) => PECAS[k].it[esc[k]][2] < m); if (falta < 0 && custo() <= p.max) return acaba(3 - erros); som('errado'); if (++erros > 2) return acaba(0); dica.textContent = custo() > p.max ? `Passou ${reais(custo() - p.max)} do orçamento.` : `"Hmm, o ${PECAS[falta].nome.toLowerCase()} não dá conta do que eu preciso."`; }, 'forte');
    const d = () => { area.replaceChildren(...PECAS.map((k, a) => el('fieldset', {}, el('legend', {}, k.nome), el('div.tres', {}, ...k.it.map(([t, v], e) => { const x = botao('', () => { esc[a] = e; d(); }, 'pil' + (esc[a] === e ? ' on' : '')); x.setAttribute('aria-pressed', String(esc[a] === e)); x.append(el('span', {}, t), el('small', {}, reais(v))); return x; }))))); tot.replaceChildren(el('b' + (custo() > p.max ? '.neg' : ''), {}, reais(custo())), ` de ${reais(p.max)}`); };
    c.append(el('blockquote', {}, el('b', {}, p.quem + ': '), p.txt), b, area, tot, dica, entrega); d(); const parar = relogio(tempo(s, 60), i, () => acaba(0));
  }, false) as Promise<number>;
}

export function jogoPhishing(s: State): Promise<number> {
  const l: typeof EMAILS = []; while (l.length < 5) l.push(EMAILS[tiraUm(EMAILS, mE)]); if (l.every(e => e.golpe)) l[2] = EMAILS.find(e => !e.golpe)!;
  return painel('É golpe?', (c, fim) => {
    const [i, b] = barraTempo(), area = el('div.pistas'); let k = 0, erros = 0, ok = false; const notas: HTMLElement[] = [];
    const acaba = (tempoFoi = false) => { if (ok) return; ok = true; parar(); area.replaceChildren(...notas); resultado(c, tempoFoi ? 0 : Math.max(0, 3 - erros), tempoFoi ? 'Demorou demais. Alguém já clicou.' : erros ? `Você errou ${erros} de ${l.length}.` : 'Caixa de entrada limpa.', fim); };
    const vota = (g: boolean) => { const e = l[k], certo = e.golpe === g; if (!certo) erros++; som(certo ? 'certo' : 'errado'); notas.push(el('p' + (certo ? '' : '.neg'), {}, el('b', {}, `${certo ? 'Certo' : 'Errado'}: ${e.assunto}. `), e.porque)); if (++k >= l.length) acaba(); else d(); };
    const d = () => { const e = l[k]; area.replaceChildren(el('div.cartao', {}, el('small', {}, `E-mail ${k + 1} de ${l.length}`), el('p', {}, el('b', {}, 'De: '), e.de), el('p', {}, el('b', {}, 'Assunto: '), e.assunto), el('p', {}, e.txt)), el('div.grade', {}, botao('É golpe', () => vota(true), 'forte'), botao('Pode confiar', () => vota(false), 'op'))); };
    c.append(el('p', {}, 'Olhe o endereço de quem mandou, a pressa e o que estão pedindo.'), b, area); d(); const parar = relogio(tempo(s, 48), i, () => acaba(true));
  }, false) as Promise<number>;
}

export function jogoImprime(s: State): Promise<number> {
  const l = [0, 0, 0].map(() => IMPRIME[tiraUm(IMPRIME, mI)]);
  return painel('O que aparece na tela?', (c, fim) => {
    const [i, b] = barraTempo(), area = el('div.pistas'); let k = 0, certos = 0, ok = false;
    const acaba = (porque: string) => { if (ok) return; ok = true; parar(); resultado(c, certos, porque, fim); };
    const d = () => { const q = l[k], bts = q.ops.map((t, j) => botao(el('code', {}, t), () => { const v = j === q.certa; if (v) certos++; som(v ? 'certo' : 'errado'); bts.forEach(x => (x.disabled = true)); bts[q.certa].classList.add('achou'); if (!v) bts[j].classList.add('errou'); if (++k >= l.length) return acaba(q.porque); const p = botao('Próximo', d, 'forte'); area.append(el('p', {}, q.porque), p); p.focus({ preventScroll: true }); p.scrollIntoView({ block: 'nearest' }); }, 'linha')); area.replaceChildren(el('small', {}, `Código ${k + 1} de ${l.length}`), el('div.codigo', {}, ...q.cod.map(t => el('div.linha', {}, el('code', {}, t)))), el('div.pecas.duas', {}, ...bts)); };
    c.append(b, area); d(); const parar = relogio(tempo(s, 50), i, () => { area.querySelectorAll('button').forEach(x => (x.disabled = true)); certos = Math.min(certos, 1); acaba('O tempo acabou.'); });
  }, false) as Promise<number>;
}

export function jogoProva(s: State, mat: 'g' | 't' | 'i' | 'n' = 'g'): Promise<number> {
  const l = mist(PROVA.filter(q => q.m === mat || (mat === 'g' && q.m === 't' && R() < .15))).slice(0, 5);
  return painel('Prova', (c, fim) => {
    const [i, b] = barraTempo(), area = el('div.pistas'); let k = 0, certos = 0, ok = false; const n = () => (certos === l.length ? 3 : certos >= l.length - 1 ? 2 : certos >= l.length - 2 ? 1 : 0);
    const acaba = (foi = false) => { if (ok) return; ok = true; parar(); area.replaceChildren(el('p.notona', {}, el('b', {}, String(certos * 2)), ' de 10')); resultado(c, n(), foi ? 'O sinal tocou antes de você terminar.' : certos === l.length ? 'Gabaritou. A turma quer seu caderno.' : `Você acertou ${certos} de ${l.length}.`, fim); };
    const d = () => { const q = l[k], ordem = mist(q.ops.map((_, j) => j)), bts = ordem.map(j => botao(q.ops[j], () => { if (j === q.certa) certos++; som(j === q.certa ? 'certo' : 'errado'); bts.forEach(x => (x.disabled = true)); bts[ordem.indexOf(q.certa)].classList.add('achou'); setTimeout(() => { if (ok) return; if (++k >= l.length) acaba(); else d(); }, j === q.certa ? 350 : 1100); }, 'linha')); area.replaceChildren(el('small', {}, `Questão ${k + 1} de ${l.length}`), el('h3', {}, q.p), el('div.codigo', {}, ...bts)); };
    c.append(b, area); d(); const parar = relogio(tempo(s, 50), i, () => acaba(true));
  }, false) as Promise<number>;
}

const NOTAS = [50, 20, 10, 5, 2, 1];
export function jogoTroco(s: State): Promise<number> {
  const l = [0, 1, 2].map(() => { const it = mist(PRODUTOS).slice(0, 2 + Math.floor(R() * 2)), t = it.reduce((a, x) => a + x[1], 0), paga = [20, 50, 100].filter(n => n > t)[R() < .7 ? 0 : 1]; return { it, t, paga, quem: CLIENTES[tiraUm(CLIENTES, mP)] }; });
  return painel('Balcão da padaria', (c, fim) => {
    const [i, b] = barraTempo(), area = el('div.pistas'); let k = 0, erros = 0, ok = false, dado: number[] = [];
    const acaba = (foi = false) => { if (ok) return; ok = true; parar(); area.replaceChildren(); resultado(c, foi ? 0 : Math.max(0, 3 - erros), foi ? 'A fila desistiu e foi embora.' : erros ? 'Deu para o gasto. O seu Osmar viu, mas não falou nada.' : 'Troco certinho. O seu Osmar te deu um sonho.', fim); };
    const d = (msg = '') => { const q = l[k], soma = dado.reduce((a, x) => a + x, 0); area.replaceChildren(el('div.cartao', {}, el('small', {}, `Cliente ${k + 1} de ${l.length}`), el('h4', {}, q.quem), ...q.it.map(([t, v]) => el('div.conta', {}, el('span', {}, t), el('b', {}, reais(v)))), el('p', {}, `Pagou com ${reais(q.paga)}.`)), el('p.num', {}, 'Seu troco: ', el('b', {}, reais(soma))), el('div.opcoes', {}, ...NOTAS.map(n => botao('+ ' + reais(n), () => { dado.push(n); d(); }, 'pil'))), msg ? el('p.neg', {}, msg) : '', el('div.grade', {}, botao('Zerar', () => { dado = []; d(); }, 'op', !dado.length), botao('Entregar o troco', () => { const falta = q.paga - q.t - soma; if (falta) { erros++; som('errado'); if (erros > 3) return acaba(); dado = []; return d(falta > 0 ? '"Opa, faltou dinheiro aqui."' : '"Opa, veio a mais!" Ainda bem que avisaram.'); } som('certo'); dado = []; if (++k >= l.length) acaba(); else d(); }, 'forte', !dado.length))); };
    c.append(el('p', {}, 'Some o pedido e devolva o troco certo.'), b, area); d(); const parar = relogio(tempo(s, 60), i, () => acaba(true));
  }, false) as Promise<number>;
}
