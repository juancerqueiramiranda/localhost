// Estacionamento: o veículo de quem joga fica parado onde a pessoa foi com ele, e não só na frente de casa.
import { CARROS, type State } from './state';
import { carro, moveis } from './coisas';
import { cla, esc, folhas, madeira, Px, ruido, sprite } from './px';
import { guarda, HORA } from './lugares';
import type { Planta } from './planta';
import type { Mundo } from './world';
import { hash } from './empregos';

export type TemaEstac = 'estac-escola' | 'estac-firma' | 'estac-uflh' | 'estac-rua' | 'estac-parque';
const INOX = '#b9c0cc', AR = '#3b3643';
/** Junta o estacionamento embaixo de uma planta, com uma passagem na parede. */
export const comEstac = (P: Planta, tema: TemaEstac, arco: number): Planta => ({ W: P.W, H: P.H + 8, salas: [...P.salas, { id: 'estac', nome: 'Estacionamento', x: 0, y: P.H, w: P.W, h: 8, tema }], arcos: [...P.arcos, [arco, P.H]], vaos: P.vaos });

/** Calçada, vagas junto ao meio-fio e a pista. y é a linha da calçada, em pixels do desenho. */
export function pisoEstac(p: Px, y: number, neve: boolean, ondas = false) {
  const w = p.w, L = neve ? '#d5dbe2' : '#cbbfa8', A = neve ? '#8a90a0' : '#6b6880';
  for (let j = 0; j < 32; j++) for (let x = 0; x < w; x++) { if (ondas) { p.g(Math.sin(x / 9) * 4 + (j % 16) - 8 > 0 ? '#f3efe4' : '#4b4654', x, y + j); continue; } const f = Math.floor(j / 16), a = (x + f * 16) % 32, b = j % 16; p.g(b === 15 || a === 31 ? esc(L, .24) : b === 0 || a === 0 ? cla(L, .3) : ruido(Math.floor((x + f * 16) / 32), f, 3) > .7 ? esc(L, .07) : L, x, y + j); }
  p.g(cla(L, .4), 0, y + 27, w, 2); p.g(esc(L, .35), 0, y + 29, w, 4);
  for (let j = y + 33; j < p.h; j++) for (let x = 0; x < w; x++) { const k = ruido(x, j, 5); p.g(k > .95 ? cla(A, .14) : k < .06 ? esc(A, .16) : A, x, j); }
  for (let x = 24; x < w; x += 160) { p.g('#f3efe4', x, y + 34, 3, 32, .85); p.g('#f3efe4', x - 10, y + 66, 23, 3, .85); }
  for (let x = 12; x < w; x += 64) p.g('#f4c542', x, y + 92, 34, 3, .8);
  if (p.h > y + 140) { p.g(esc(L, .3), 0, p.h - 14, w, 4); p.g(L, 0, p.h - 10, w, 10); }
}
/** Colunas onde começa cada vaga, e a mais próxima da passagem. */
const vagasDe = (W: number, perto: number) => { const l: number[] = []; for (let x = 1; x + 4 <= W; x += 5) l.push(x); const minha = l.reduce((a, b) => (Math.abs(b + 2 - perto) < Math.abs(a + 2 - perto) ? b : a)), q = minha + 4; return { l, minha, poste: q === perto || q === perto + 1 ? perto + 2 : q }; };
export function desenhaEstac(W: number, H: number, tema: TemaEstac, h: number, neve: boolean, arco: number) {
  return guarda(['estac', W, H, arco, tema, HORA(h), neve].join('|'), () => {
    const w = W * 32, p = new Px(w, H * 32), luz = HORA(h) !== 'dia', V = luz ? '#ffd98a' : '#7fb8cf', V2 = luz ? '#fff0c4' : '#b9e0ea';
    if (tema === 'estac-parque') {
      p.f(neve ? '#dfe8ec' : '#3f9653', f => f.r(0, 0, w, 96), { plano: true, tex: folhas }); for (let x = 0; x < w; x += 46) p.f(neve ? '#eef4f6' : '#4aa55e', f => f.e(x + 20, 26 + ruido(x, 1) * 14, 27, 20), { tex: folhas, sombra: 0 });
      p.cx('#8a4b2c', 0, 58, w, 5); p.cx('#8a4b2c', 0, 78, w, 5); for (let x = 2; x < w; x += 16) p.cx('#c98a5a', x, 50, 9, 44, madeira);
    } else {
      const C = { 'estac-escola': '#c87850', 'estac-firma': '#9aa6bc', 'estac-uflh': '#cdc6b8', 'estac-rua': '#d9b48a' }[tema];
      p.f(C, f => f.r(0, 0, w, 96), { plano: true, tex: (x, y) => (tema === 'estac-escola' ? (y % 8 === 7 || (x + (Math.floor(y / 8) % 2) * 9) % 18 === 17 ? -1 : 0) : ruido(x >> 3, y >> 2, 6) > .93 ? -1 : 0) });
      p.cx(esc(C, .2), 0, 8, w, 7); p.g(esc(C, .28), 0, 82, w, 14); p.g(esc(C, .45), 0, 94, w, 2);
      // Nada na frente de janela: a passagem, a placa e o poste ficam em trechos de parede lisa
      const { minha, poste } = vagasDe(W, arco), livre = (x: number) => ([[arco * 32 - 8, 80], [minha * 32 - 26, 28], [poste * 32 + 2, 30]] as const).every(([a, l]) => x + 60 < a || x - 4 > a + l);
      for (let x = 14, i = 0; x < w - 64; x += 8, i++) { if (!livre(x)) continue; p.cx(esc(C, .35), x - 3, 25, 62, 38); p.g(V, x, 28, 56, 32); p.g(V2, x, 28, 56, 9); for (const a of [18, 37]) p.g(esc(C, .35), x + a, 28, 2, 32); if (luz && ruido(i, 3) > .4) { p.g('#8a5a3c', x + 24, 46, 9, 14); p.g('#8a5a3c', x + 25, 41, 7, 7); } if (tema === 'estac-uflh') for (let a = 0; a < 5; a++) { p.cx('#f3f6f4', x - 2 + a * 12, 66, 12, 12); p.f(a % 2 ? '#2f5fb0' : '#f4c542', f => f.e(x + 4 + a * 12, 72, 4, 4), { sombra: 0 }); } x += 96; }
      if (tema === 'estac-firma') p.g('#f4c542', 0, 84, w, 4); if (tema === 'estac-escola') p.g('#5a8f6a', 0, 80, w, 4);
    }
    pisoEstac(p, 96, neve); return p.tela();
  });
}
Object.assign(moveis, {
  placae: () => sprite(24, 66, p => { p.f(INOX, f => f.r(10, 20, 4, 45), { raio: 2 }); p.cx('#2f5fb0', 0, 0, 24, 24); p.g('#fff8ea', 2, 2, 20, 1); p.g('#fff8ea', 8, 6, 3, 13); for (const y of [6, 11, 16]) p.g('#fff8ea', 8, y, 9, 3); }),
  paraciclo: () => sprite(72, 30, p => { for (const x of [4, 28, 52]) p.f(INOX, f => f.c(x, 2, 16, 27, 5).c(x + 3, 5, 10, 26, 3, 0), { raio: 2 }); p.f(AR, f => f.r(0, 27, 72, 3)); }),
} as Record<string, (s: State) => HTMLCanvasElement>);

/** Foi andando pela rua de casa: o veículo ficou na frente de casa. */
export const aPe = (s: State) => s.local === 'escola' && !!s.flags.ape;
/** Põe os carros nas vagas. perto é a coluna da passagem: a vaga de quem joga é a mais próxima dela. */
export function poeEstac(m: Mundo, s: State, y0: number, perto: number, lugar: string) {
  const { l: vagas, minha, poste } = vagasDe(m.W, perto), base = (y0 + 5) * 16 + 2, cheio = s.h >= 7 && s.h < 22;
  const para = (k: string, c: HTMLCanvasElement, x: number) => { const X = x * 16 + 2; m.poe(k, c, X, base); m.fecha(x, y0 + 4, Math.ceil((c.width / 2 + 2) / 16), 1); m.chao(X + c.width / 4, base - 1, c.width / 2 + 4, 6); return X; };
  for (const x of vagas) { const r = hash(lugar + x); if (x === minha || !cheio || r > .72) continue; if (r < .16) { m.movel('paraciclo', x * 16 + 6, base - 4, [x, y0 + 4, 3, 1]); para('of' + x, carro(0), x); } else para('of' + x, carro([1, 2, 3, 4, 2][Math.floor(r * 97) % 5]), x); }
  m.movel('placae', minha * 16 - 12, base - 14, [minha - 1, y0 + 4, 1, 1]); const cx = minha * 16 + 34;
  if (s.carro >= 0 && !aPe(s)) { const c = carro(s.carro); if (CARROS[s.carro].tipo === 'bici') m.poe('paraciclo', moveis.paraciclo(s), minha * 16, base - 4); const X = para('carro', c, minha); m.alvos.push({ id: 'carro', nome: 'Seu veículo', tx: minha + 1, ty: y0 + 3, x: X + c.width / 4, y: base - c.height / 2 - 2 }); }
  else if (s.carro >= 0) m.alvos.push({ id: 'vaga', nome: 'Vaga livre', tx: minha + 1, ty: y0 + 3, x: cx, y: base - 24 });
  m.poe('pjestac', moveis.postejardim(s), poste * 16 + 2, (y0 + 4) * 16 - 4); m.fecha(poste, y0 + 3, 1, 1); m.lampada(poste * 16 + 9, (y0 + 4) * 16 - 54, (y0 + 4) * 16 - 4);
}
