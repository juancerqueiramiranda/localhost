// Plantas com vários cômodos: casa, escola e trabalho. Cada sala tem parede de 3 blocos e as passagens ficam abertas.
import { canvas, cla, esc, folhas, Px, ruido } from './px';
import { ceu, comodo, ESCRITORIO, guarda, HORA, predinhos, SALA, SUPORTE, TEMASCASA, type Enfeite, type Tema } from './lugares';
import { patioCampus } from './campus';
import { desenhaEstac, type TemaEstac } from './estac';
import type { State } from './state';

export interface Sala { id: string; nome: string; x: number; y: number; w: number; h: number; tema: Tema | 'grama' | 'deck' | 'campus' | TemaEstac; jan?: [number, number][]; enf?: Enfeite[] }
/** arcos: passagem de 2 blocos na parede do fundo. vaos: passagem na parede do lado, a partir de uma linha. */
export interface Planta { W: number; H: number; salas: Sala[]; arcos: [number, number][]; vaos: [number, number, number][] }
const COZINHA = (t: Tema): Tema => ({ piso: '#d9d3c6', parede: esc(cla(t.parede, .45), .06), rodape: '#fff3dc', jeito: 'azulejo', papel: 'ladrilho', cortina: t.cortina }), BANHO: Tema = { piso: '#c9dadc', parede: '#8fc4cf', rodape: '#f3f7f8', jeito: 'azulejo', papel: 'ladrilho' };
const QUARTO = (p: string, papel: Tema['papel'] = 'liso', piso = '#b97a48'): Tema => ({ piso, parede: p, rodape: '#fff3dc', jeito: 'ripa', papel });

export function plantaCasa(casa: number): Planta {
  const T = TEMASCASA[casa], a = 9, b = 8, y = a, S = (id: string, nome: string, x: number, yy: number, w: number, h: number, tema: Sala['tema'], jan?: Sala['jan'], enf?: Enfeite[]): Sala => ({ id, nome, x, y: yy, w, h, tema, jan, enf });
  if (casa < 0) return { W: 29, H: 17, salas: [S('cozinha', 'Cozinha', 0, 0, 11, a, COZINHA(T), [[2.2, 1.8], [6.6, 1.8]]), S('sala', 'Sala', 11, 0, 18, a, T, [[8, 2.4]], [['relogio', 7.1, 16], ['familia', 11.4, 14]]), S('quarto', 'Seu quarto', 0, y, 12, b, QUARTO('#8f9fd0', 'listra'), [], [['ola', .6, 18], ['banda', 3, 14]]), S('banho', 'Banheiro', 12, y, 6, b, BANHO), S('pais', 'Quarto dos pais', 18, y, 11, b, QUARTO('#d9a0a0', 'flor', '#a8683c'), [], [])], arcos: [[4, y], [14, y], [22, y]], vaos: [[11, 5, 3]] };
  if (casa === 0) return { W: 17, H: 17, salas: [S('sala', 'Sala e cozinha', 0, 0, 17, a, T, [[3.6, 1.8], [9.1, 1.8]], [['flamula', 5.7, 6]]), S('quarto', 'Seu quarto', 0, y, 11, b, QUARTO('#7fbcb0', 'liso', '#bf7a45'), [], [['ola', .6, 18], ['banda', 3, 14]]), S('banho', 'Banheiro', 11, y, 6, b, BANHO)], arcos: [[4, y], [13, y]], vaos: [] };
  if (casa === 1) return { W: 27, H: 17, salas: [S('cozinha', 'Cozinha', 0, 0, 9, a, COZINHA(T), [[2.2, 1.8]]), S('sala', 'Sala', 9, 0, 18, a, T, [[7.4, 2.6]], [['banda', 3.1, 14]]), S('quarto', 'Seu quarto', 0, y, 11, b, QUARTO('#e6a184'), [], [['ola', .6, 18]]), S('banho', 'Banheiro', 11, y, 6, b, BANHO), S('crianca', 'Quartinho', 17, y, 10, b, QUARTO('#f0c66e', 'listra'), [], [['mapa', 2, 14]])], arcos: [[4, y], [13, y], [21, y]], vaos: [[9, 5, 3]] };
  if (casa === 2) return { W: 35, H: 17, salas: [S('cozinha', 'Cozinha', 0, 0, 9, a, COZINHA(T), [[2.2, 1.8], [5.8, 1.8]]), S('sala', 'Sala', 9, 0, 18, a, T, [[7.4, 2.6]], [['banda', 3.1, 14]]), S('quintal', 'Quintal', 27, 0, 8, 17, 'grama'), S('quarto', 'Seu quarto', 0, y, 11, b, QUARTO('#7fbcb0', 'listra'), [], [['ola', .6, 18]]), S('banho', 'Banheiro', 11, y, 6, b, BANHO), S('crianca', 'Quarto das crianças', 17, y, 10, b, QUARTO('#9fc4e8', 'flor'), [], [['mapa', 2, 14]])], arcos: [[4, y], [13, y], [21, y]], vaos: [[9, 5, 3], [27, 5, 3]] };
  if (casa === 3) return { W: 46, H: 17, salas: [S('cozinha', 'Cozinha', 0, 0, 13, a, COZINHA(T), [[2.2, 1.8], [6.6, 2.6]]), S('sala', 'Sala', 13, 0, 22, a, T, [[8, 6.6], [16, 3]], [['mapa', 3, 14]]), S('quintal', 'Terraço', 35, 0, 11, 17, 'deck'), S('quarto', 'Seu quarto', 0, y, 11, b, QUARTO('#6a5a9c', 'listra', '#8a5a3c'), [], [['banda', .7, 14]]), S('banho', 'Banheiro', 11, y, 6, b, BANHO), S('crianca', 'Quarto das crianças', 17, y, 10, b, QUARTO('#9fc4e8', 'flor'), [], [['mapa', 2, 14]]), S('escritorio', 'Escritório', 27, y, 8, b, QUARTO('#3f7f86', 'listra', '#7a4a34'), [], [['ola', .6, 18]])], arcos: [[4, y], [13, y], [21, y], [31, y]], vaos: [[13, 5, 3], [35, 5, 3]] };
  return { W: 49, H: 17, salas: [S('cozinha', 'Cozinha', 0, 0, 13, a, COZINHA(T), [[2.2, 1.8], [6.6, 3.4]]), S('sala', 'Salão', 13, 0, 23, a, T, [[8, 8.6], [17.4, 2.6]], [['mapa', 3, 14]]), S('quintal', 'Jardim', 36, 0, 13, 17, 'grama'), S('quarto', 'Sua suíte', 0, y, 12, b, QUARTO('#c2455a', 'listra', '#8a5a3c'), [], [['banda', .7, 14]]), S('banho', 'Banheiro', 12, y, 6, b, BANHO), S('crianca', 'Quarto das crianças', 18, y, 10, b, QUARTO('#9fc4e8', 'flor'), [], [['mapa', 2, 14]]), S('escritorio', 'Sala do servidor', 28, y, 8, b, QUARTO('#2f4a6e', 'listra', '#5a4a5c'), [], [['ola', .6, 18]])], arcos: [[4, y], [14, y], [22, y], [32, y]], vaos: [[13, 5, 3], [36, 5, 3]] };
}
export const PLANTAESCOLA: Planta = { W: 26, H: 18, salas: [
  { id: 'aula', nome: 'Sala de aula', x: 0, y: 0, w: 16, h: 10, tema: SALA, enf: [['mapa', 8.2, 14], ['relogio', 12.4, 16]] },
  { id: 'lab', nome: 'Laboratório', x: 16, y: 0, w: 10, h: 10, tema: { piso: '#8fa3b4', parede: '#cfdde4', rodape: '#2f6fb0', jeito: 'azulejo' }, jan: [[.8, 3.4]], enf: [['nuvem', 5.4, 18]] },
  { id: 'patio', nome: 'Pátio e cantina', x: 0, y: 10, w: 16, h: 8, tema: { piso: '#c9b79a', parede: '#e0a878', rodape: '#5a8f6a', jeito: 'azulejo', papel: 'tijolo' }, enf: [['flamula', 11.4, 6]] },
  { id: 'biblioteca', nome: 'Biblioteca', x: 16, y: 10, w: 10, h: 8, tema: { piso: '#8a5a3c', parede: '#8fae8a', rodape: '#fff3dc', jeito: 'taco', papel: 'listra' } },
], arcos: [[7, 10], [20, 10]], vaos: [[16, 5, 3], [16, 14, 3]] };
export const PLANTADEV: Planta = { W: 28, H: 18, salas: [
  { id: 'mesas', nome: 'Escritório', x: 0, y: 0, w: 19, h: 10, tema: ESCRITORIO, jan: [[1, 4], [13, 2.6]] },
  { id: 'copa', nome: 'Copa', x: 19, y: 0, w: 9, h: 10, tema: { piso: '#d9d3c6', parede: '#f0c66e', rodape: '#e5483f', jeito: 'azulejo', papel: 'ladrilho' }, jan: [[5.4, 2.6]] },
  { id: 'reuniao', nome: 'Sala de reunião', x: 0, y: 10, w: 13, h: 8, tema: { piso: '#5b6478', parede: '#b9c4d9', rodape: '#fff3dc', jeito: 'carpete' }, enf: [['nuvem', .8, 16]] },
  { id: 'folga', nome: 'Sala de descompressão', x: 13, y: 10, w: 15, h: 8, tema: { piso: '#6a4a8c', parede: '#e6a184', rodape: '#f4b942', jeito: 'carpete', papel: 'listra' }, enf: [['banda', 1, 14], ['flamula', 9.8, 6]] },
], arcos: [[8, 10], [20, 10]], vaos: [[19, 5, 3], [13, 14, 3]] };
export const PLANTATI: Planta = { W: 26, H: 18, salas: [
  { id: 'mesas', nome: 'Suporte', x: 0, y: 0, w: 17, h: 10, tema: SUPORTE, jan: [[1, 2.6]], enf: [['aviso', 5.4, 18], ['relogio', 13, 16]] },
  { id: 'copa', nome: 'Copa', x: 17, y: 0, w: 9, h: 10, tema: { piso: '#d9d3c6', parede: '#9dbb9a', rodape: '#fff3dc', jeito: 'azulejo', papel: 'ladrilho' }, jan: [[5.4, 2.6]] },
  { id: 'servidores', nome: 'Sala dos servidores', x: 0, y: 10, w: 13, h: 8, tema: { piso: '#4b5a6b', parede: '#6d7f94', rodape: '#2f6fb0', jeito: 'azulejo' }, enf: [['nuvem', 10, 16]] },
  { id: 'estoque', nome: 'Estoque', x: 13, y: 10, w: 13, h: 8, tema: { piso: '#a58a6a', parede: '#c9b79a', rodape: '#6d5a4a', jeito: 'carpete', papel: 'tijolo' }, enf: [['aviso', .7, 18]] },
], arcos: [[7, 10], [19, 10]], vaos: [[17, 5, 3]] };

const TOPO = '#3a2546', BEIRA = '#5e4570';
/** Quintal e terraço: céu, muro baixo e chão de grama ou de madeira. */
function externo(W: number, H: number, jeito: 'grama' | 'deck', h: number, neve: boolean) {
  return guarda(['ext', W, H, jeito, HORA(h), neve].join('|'), () => {
    const w = W * 32, p = new Px(w, H * 32); ceu(p, 0, 0, w, 70, h); predinhos(p, 0, 0, w, 62, h, 9); const g = neve ? '#e4ecf0' : '#6fb45c';
    if (jeito === 'grama') { p.f('#c98a5a', f => f.r(0, 44, w, 52), { plano: true, tex: (x, y) => (x % 18 === 0 ? -2 : x % 18 === 1 ? 1 : ruido(Math.floor(x / 18), y >> 2) > .85 ? -1 : 0) }); p.g(cla('#c98a5a', .35), 0, 44, w, 2); p.cx('#8a4b2c', 0, 58, w, 4); p.cx('#8a4b2c', 0, 80, w, 4); } else { for (let x = 0; x < w; x += 12) p.cx('#c5cbd5', x, 40, 3, 54); p.g('#a9d6de', 0, 46, w, 42, .35); p.cx('#e8edf0', 0, 38, w, 5); p.cx('#8d94a3', 0, 88, w, 8); }
    for (let y = 96; y < H * 32; y++) for (let x = 0; x < w; x++) { const n = ruido(x >> 1, y >> 1, 4), c = jeito === 'grama' ? (n > .9 ? cla(g, .2) : n < .12 ? esc(g, .14) : (((x >> 5) + (y >> 5)) % 2 ? g : esc(g, .05))) : (y % 16 === 15 ? '#7a4a30' : y % 16 === 0 ? '#d9a878' : ruido(x >> 4, y >> 4, 2) > .7 ? '#c08a5c' : '#b87f52'); p.g(c, x, y); }
    if (jeito === 'grama') for (let i = 0; i < W * H / 3; i++) { const x = Math.floor(ruido(i, 1) * (w - 8)), y = 100 + Math.floor(ruido(i, 2) * (H * 32 - 112)); if (i % 3) p.f(g, f => f.g([x, y + 5, x + 1, y, x + 3, y + 5, x + 5, y + 1, x + 6, y + 5]), { plano: true, tex: () => -1, sombra: 0, tom: neve ? 1 : 0 }); else { p.g(i % 2 ? '#fff8ea' : '#f4b942', x, y, 3, 3); p.g('#e5483f', x + 1, y + 1); } }
    void folhas; return p.tela();
  });
}
export function desenhaPlanta(P: Planta, h: number, neve: boolean) {
  return guarda(['pl', P.W, P.H, JSON.stringify(P.salas.map(s => [s.id, typeof s.tema === 'string' ? s.tema : s.tema.parede])), HORA(h), neve].join('|'), () => {
    const c = canvas(P.W * 32, P.H * 32), x = c.getContext('2d')!; x.fillStyle = TOPO; x.fillRect(0, 0, c.width, c.height);
    for (const s of P.salas) x.drawImage(s.tema === 'campus' ? patioCampus(s.w, s.h, h, neve) : s.tema === 'grama' || s.tema === 'deck' ? externo(s.w, s.h, s.tema, h, neve) : typeof s.tema === 'string' ? desenhaEstac(s.w, s.h, s.tema, h, neve, P.arcos.find(a => a[1] === s.y)![0]) : comodo(s.w, s.h, s.tema, s.jan || [], h, s.enf || [], neve), s.x * 32, s.y * 32);
    const f = (cor: string, a: number, b: number, w: number, k: number) => { x.fillStyle = cor; x.fillRect(a, b, w, k); };
    // Topo da parede entre os cômodos de cima e os de baixo.
    for (const s of P.salas) if (s.y) { f(TOPO, s.x * 32, s.y * 32 - 2, s.w * 32, 9); f(BEIRA, s.x * 32, s.y * 32 + 7, s.w * 32, 1); }
    for (const [ax, ay] of P.arcos) {
      const X = ax * 32, Y = ay * 32, deCima = P.salas.find(s => ax >= s.x && ax < s.x + s.w && s.y + s.h === ay)!; x.drawImage(c, X, Y - 96, 64, 96, X, Y, 64, 96); if (!deCima) continue;
      for (let i = 0; i < 6; i++) { f(`rgba(43,27,64,${.34 - i * .05})`, X + i * 2, Y, 2, 96); f(`rgba(43,27,64,${.22 - i * .03})`, X + 62 - i * 2, Y, 2, 96); }
      f(TOPO, X - 4, Y - 2, 5, 98); f(TOPO, X + 63, Y - 2, 5, 98); f(BEIRA, X + 1, Y - 2, 1, 98); f(BEIRA, X + 62, Y - 2, 1, 98); f('#d9a066', X + 2, Y + 92, 60, 3); f('#8a4b2c', X + 2, Y + 95, 60, 2);
    }
    // Paredes do lado, vistas de cima, com a passagem aberta.
    for (const [bx, y0, y1] of divisas(P)) {
      const v = P.vaos.filter(q => q[0] === bx && q[1] >= y0 && q[1] < y1), cortes = v.length ? [[y0 * 32, v[0][1] * 32], [(v[0][1] + v[0][2]) * 32, y1 * 32]] : [[y0 * 32, y1 * 32]];
      for (const [i, [a, b]] of cortes.entries()) { f('rgba(43,27,64,.22)', bx * 32 + 5, a, 5, b - a); f(TOPO, bx * 32 - 5, a, 10, b - a); f(BEIRA, bx * 32 - 5, a, 1, b - a); f(BEIRA, bx * 32 + 4, a, 1, b - a); if (v.length && !i) { f('#f3ead8', bx * 32 - 5, b, 10, 16); f('#cbb9a0', bx * 32 + 3, b, 2, 16); f('#8a6a52', bx * 32 - 5, b + 14, 10, 2); } if (v.length && i) f(BEIRA, bx * 32 - 5, a, 10, 1); }
    }
    f(TOPO, 0, 0, 4, c.height); f(TOPO, c.width - 4, 0, 4, c.height); f(TOPO, 0, c.height - 4, c.width, 4); f(BEIRA, 4, 0, 1, c.height); f(BEIRA, 4, c.height - 5, c.width - 8, 1);
    return c;
  });
}
/** Divisas entre salas vizinhas: coluna, linha de cima e linha de baixo. */
export function divisas(P: Planta): [number, number, number][] {
  const l: [number, number, number][] = []; for (const a of P.salas) for (const b of P.salas) if (a.x + a.w === b.x) { const y0 = Math.max(a.y, b.y), y1 = Math.min(a.y + a.h, b.y + b.h); if (y1 > y0) l.push([b.x, y0, y1]); } return l;
}
/** Blocos de parede e divisas que não dá para atravessar. */
export function colide(P: Planta) {
  const bloq = new Set<string>(), muro = new Set<string>();
  for (const s of P.salas) for (let x = s.x; x < s.x + s.w; x++) for (let y = s.y; y < s.y + 3; y++) if (!P.arcos.some(([a, b]) => b === s.y && x >= a && x < a + 2)) bloq.add(x + ',' + y);
  for (const [x, y0, y1] of divisas(P)) for (let y = y0; y < y1; y++) if (!P.vaos.some(v => v[0] === x && y >= v[1] && y < v[1] + v[2])) muro.add(x + ',' + y); return { bloq, muro };
}
export const plantaDe = (s: State) => (s.local === 'casa' ? plantaCasa(s.casa) : plantaCasa(-1));
