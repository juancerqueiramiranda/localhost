// Pessoas em 32x48: corpo, rosto, 21 cabelos, barba e tudo o que se veste.
import type { Look } from './state';
import { ITENS, type Slot } from './estilo';
import { canvas, cla, esc, mix, ruido, sprite, tecido, TINTA, type Forma, type Modo, type Px } from './px';

export const PELES = ['#f6cfae', '#e8b088', '#c98a5e', '#a0643f', '#6f4229', '#4c2c1d'];
export const CABELOS = ['#2a1f28', '#5a3322', '#9c5a2a', '#e0b152', '#c2452d', '#8d94a3', '#d8578a', '#2f8fb0', '#e9e4dc'];
export const CAMISAS = ['#e5483f', '#2f9e8f', '#3d7fd1', '#f4b942', '#6a4a8c', '#eee6d6', '#3b3643', '#e88a3c'];
// A posição na lista fica gravada no save: cortes novos entram sempre no fim.
export const NCABELO = ['Curto', 'Black power', 'Longo', 'Coque', 'Raspado', 'Tranças', 'Cacheado curto', 'Cacheado cheio', 'Cacheado longo', 'Cachos e lateral raspada', 'Ondulado', 'Dreads', 'Topete', 'Chanel', 'Rabo de cavalo', 'Moicano', 'Careca', 'Cacheado degradê', 'Longo com franja', 'Maria-chiquinha', 'Calvo no topo', 'Curtinho pixie', 'Médio nos ombros', 'Box braids', 'Trança lateral', 'Coquinhos', 'Cacheado com franja', 'Puff alto', 'Liso bem longo', 'Meio preso'];
export const BARBAS = ['Sem barba', 'Cavanhaque', 'Bigode', 'Barba cheia'];
export const CORPOS = ['Padrão', 'Cintura fina', 'Encorpado', 'Curvilíneo'];
/** Zero é a cor natural. */
export const BATONS = ['', '#d13a4a', '#8a2340', '#e87a9a', '#b8705a', '#7a4a9a', '#3a2630'];
/** Ordem em que aparecem na tela de criação. */
export const ORDEMCABELO = [17, 0, 6, 7, 8, 9, 10, 1, 11, 5, 12, 2, 18, 13, 14, 19, 3, 15, 4, 20, 16];
export const ORDEMCABELOF = [8, 26, 7, 27, 2, 18, 28, 22, 13, 10, 29, 23, 5, 24, 14, 3, 25, 19, 21, 1, 11, 6, 17, 9, 0, 12, 15, 4, 16];
ORDEMCABELO.push(21, 22, 23, 24, 25, 26, 27, 28, 29);
export type Dir = 'baixo' | 'cima' | 'lado';

const fio = (x: number, y: number) => ((x * 7 + ((y + x) >> 2) * 3) % 9 === 0 ? -1 : (x * 5 + (y >> 3)) % 11 === 0 ? 1 : 0);
const crespo = (x: number, y: number) => { const n = ruido(x >> 1, y >> 1, 2); return n > .76 ? 1 : n < .26 ? -1 : 0; };
const guardados = new Map<string, HTMLCanvasElement>();
export const copia = (c: HTMLCanvasElement) => { const n = canvas(c.width, c.height); n.getContext('2d')!.drawImage(c, 0, 0); return n; };
/** Quadro 0 parado, 1 e 2 andando. */
export function pessoa(l: Look, dir: Dir, q: number, kid = false) {
  const k = JSON.stringify([l, dir, q, kid]); let c = guardados.get(k); if (!c) { if (guardados.size > 900) guardados.clear(); c = desenha(l, dir, q, kid); guardados.set(k, c); } return copia(c);
}
function desenha(l: Look, dir: Dir, q: number, kid: boolean) {
  const P = PELES[l.pele], P2 = esc(P, .24), H = CABELOS[l.cor] || CABELOS[0], H2 = esc(H, .34), H3 = cla(H, .3), it = (k: Slot) => (kid ? undefined : ITENS[l.veste?.[k] || '']);
  const top = it('tronco'), cal = it('pernas'), pes = it('pes'), fone = it('fone'), rel = it('pulso'), ros = it('rosto'), cab = it('cabeca'), cor = it('pescoco'), bri = it('brinco'), bol = it('bolsa'), macac = top?.tipo === 'macacao', chapeu = cab && !['laco', 'tiara', 'faixa', 'flor'].includes(cab.tipo);
  const J = (macac ? top!.cor : cal?.cor) || '#41558c', S = pes?.cor || '#f3ead8', Sb = pes?.cor2 || esc(S, .3), pelado = ['torso', 'biquini', 'maio'].includes(top?.tipo || ''), C = pelado ? P : (macac ? top!.cor2 : top?.cor) || CAMISAS[l.camisa], C2 = esc(C, .3), C3 = cla(C, .3), r = l.cabelo;
  const L = dir === 'lado', tras = dir === 'cima', frente = dir === 'baixo', corpo = l.corpo || 0;
  return sprite(32, 48, p => {
    const ando = q ? 1 : 0, T0 = (kid ? 32 : 25) - ando, T1 = kid ? 40 : 36, B = 47, cy = T0 - 9, lar = kid ? 5.5 : corpo === 2 ? 8 : 7, ph = B - T1, vest = top?.tipo === 'vestido' || top?.tipo === 'vestidolongo', saia = !vest && !macac && (cal?.tipo === 'saia' || cal?.tipo === 'saialonga'), curva = L || kid ? 0 : corpo === 1 ? .4 : corpo === 3 ? 1.6 : 0;
    const Pele: Modo = { raio: 3 };
    // cabelo comprido que cai atrás do corpo
    const fundo = (y2: number, w: number) => { if (L) p.f(H2, m => m.g([6, cy - 2, 16, cy - 4, 16, y2 - 2, 8, y2, 5, y2 - 3]), { tex: fio }); else if (frente) p.f(H2, m => m.c(16 - w, cy - 3, w * 2 + 1, y2 - cy + 3, 2), { tex: fio }); };
    if (r === 2 || r === 18) fundo(T0 + 11, 10); if (r === 8 && !tras) fundo(T0 + 6, 10); if (r === 10) fundo(T0 + 3, 9); if (r === 26 && !tras) fundo(T0 + 8, 10); if (r === 28) fundo(T0 + 14, 10); if (r === 29) fundo(T0 + 8, 10); if (r === 22) fundo(T0 + 1, 10); if (r === 23) fundo(T0 + 12, 9);
    // pernas e pés
    const perna = (x: number, up: number, tom: number, w = 6) => {
      const curto = !vest && !macac && (cal?.tipo === 'short' ? 5 : cal?.tipo === 'banho' ? 7 : 0), nu: boolean = vest || !!saia || !!curto || (!macac && cal?.tipo === 'sunquini'), alt = ph - up; p.f(nu ? P : J, m => m.r(x, T1 - 1, w, alt - 1), { raio: 3, tom, tex: nu ? undefined : tecido });
      if (cal?.tipo === 'pantalona' && !vest && !macac) p.f(J, m => m.g([x, T1 + 3, x + w - 1, T1 + 3, x + w, B - 4 - up, x - 1, B - 4 - up]), { raio: 3, tom, tex: tecido });
      if (curto) { p.f(J, m => m.r(x, T1 - 1, w, curto), { raio: 3, tom }); if (cal!.tipo === 'banho') p.g(cal!.cor2!, x, T1 + 4, w, 1); }
      if (!nu && !kid && !macac) { if (cal?.tipo === 'cargo') { p.f(J, m => m.r(tom < 0 ? x + w - 3 : x - 1, T1 + 2, 4, 4), { tom: 1, raio: 2 }); p.g(esc(J, .45), tom < 0 ? x + w - 3 : x - 1, T1 + 3, 4, 1); } if (cal?.tipo === 'rasgada') { p.g(P, x + 1, T1 + 3, 3, 2); p.g(P2, x + 1, T1 + 4, 3, 1); p.g(P, x + 2, T1 + 7, 2, 1); } if (cal?.tipo === 'lisa' || !cal) p.g(esc(J, .32), x + (w >> 1), T1 + 1, 1, alt - 4); }
      const y = B - 4 - up; if (pes?.tipo === 'alto') p.f(S, m => m.r(x, y - 2, w, 3), { tom, raio: 2 });
      if (pes?.tipo === 'bota') { p.f(S, m => m.r(x, y - 5, w, 6), { tom, raio: 3 }); p.g(Sb, x, y - 5, w, 1); }
      if (pes?.tipo === 'sapatilha') { p.f(P, m => m.r(x, y - 1, w, 3), { tom, raio: 2 }); p.f(S, m => m.g([x, y + 1, x + 1, y + 2, x + w - 2, y + 2, x + w - 1, y + 1, x + w, y + 4, x - 1, y + 4]), { tom, raio: 2 }); p.g(Sb, x + (w >> 1), y + 2); return; }
      if (pes?.tipo === 'chinelo') { p.f(P, m => m.r(x, y, w, 3), { tom, raio: 2 }); p.g(S, x - 1, y + 3, w + 1, 1); p.g(S, x + 2, y + 1); return; }
      if (pes?.tipo === 'salto') { p.f(P, m => m.r(x + 1, y - 1, w - 2, 3), { tom }); p.f(S, m => m.g([x, y + 1, x + w - 1, y + 1, x + w - 1, y + 3, x, y + 3]), { tom, raio: 2 }); return; }
      p.f(S, m => m.c(x - (L ? 0 : tom < 0 ? 0 : 1), y, w + (L ? 2 : 1), 3, 1), { tom, raio: 2 }); p.g(Sb, x - (L ? 0 : tom < 0 ? 0 : 1), y + 3, w + (L ? 2 : 1), 1); if (pes?.cor2 || !pes) p.g(pes?.cor2 || '#c9bca6', x + 1, y + 1, 3, 1);
    };
    if (L) { const a = q === 1 ? 4 : q === 2 ? -3 : 0; perna(13 - a, q === 2 ? 1 : 0, -1); perna(13 + a, q === 1 ? 1 : 0, 0); } else { const w = kid ? 5 : 6, x = 16 - w; perna(x, q === 1 ? 3 : 0, 0, w); perna(17, q === 2 ? 3 : 0, -1, w); }
    if (saia) { const longa = cal!.tipo === 'saialonga', y2 = longa ? B - 6 : T1 + 5, a = L ? 10 : 9, b = L ? 21 : 23, e = longa ? 1.4 : 2, prega: Modo['tex'] = cal!.cor2 ? x => (x % 3 === 0 ? -1 : 0) : tecido; p.f(J, m => m.g([a, T1 - 2, b, T1 - 2, b + e, y2, a - e, y2]), { tex: prega, raio: 4 }); if (cal!.cor2) p.g(cal!.cor2, Math.round(a - e + 1), y2 - 2, Math.round(b - a + e * 2 - 1), 1); }
    // pescoço e braço de trás
    const braco = (x: number, dy: number, tom: number) => {
      const y = T0 + 1, h = T1 - T0 - 1, w = kid ? 3 : 4, manga = top?.tipo === 'regata' || pelado ? 0 : ['moletom', 'jaqueta', 'terno', 'puffer', 'xadrez', 'jaleco'].includes(top?.tipo || '') ? h - 2 : vest ? 3 : Math.min(6, h - 2);
      p.f(P, m => m.c(x, y + dy, w, h, 1), { raio: 3, tom }); if (manga) p.f(C, m => m.c(x, y + dy, w, manga, 1), { raio: 3, tom, tex: top?.tipo === 'puffer' ? (_, Y) => ((Y - y) % 3 === 0 ? -1 : 0) : tecido }); if (manga > 7 && top?.tipo === 'moletom') p.g(C2, x, y + dy + manga - 1, w, 1);
      if (rel && tom >= 0 === !tras) { p.g(rel.cor, x, y + dy + h - 4, w, 2); p.g(rel.cor2 || '#fff3dc', x + 1, y + dy + h - 4, 2, 2); }
      if (top?.tipo === 'bufante') p.f(C, m => m.e(x + w / 2 - .5, y + dy + 2, 3.2, 3.2), { raio: 3, tom });
    };
    if (L) braco(14 - (q === 1 ? -3 : q === 2 ? 3 : 0), 0, -2);
    if (!tras) p.f(P2, m => m.r(L ? 14 : 13, T0 - 3, L ? 6 : 7, 6), { raio: 2, tom: -1 });
    // tronco
    const xl = L ? 10 : 16.5 - lar, xr = L ? 21 : 15.5 + lar, ci = L ? 0 : corpo === 1 ? 1.6 : corpo === 3 ? 1.2 : 0, meio = (T0 + T1) / 2 + 1, tx: Modo['tex'] = top?.tipo === 'puffer' ? (_, y) => ((y - T0) % 3 === 0 ? -1 : 0) : top?.tipo === 'xadrez' ? (x, y) => ((x % 5 === 1 ? -1 : 0) + ((y - T0) % 4 === 2 ? -1 : 0)) : pelado ? undefined : tecido;
    p.f(C, m => m.g([xl + 2, T0, xr - 2, T0, xr, T0 + 2, xr - ci, meio, xr + curva, T1, xl - curva, T1, xl + ci, meio, xl, T0 + 2]), { tex: tx, raio: 4 });
    if (vest) p.f(C, m => { const y2 = top!.tipo === 'vestidolongo' ? B - 5 : T1 + 5; return m.g([xl + 1, T1 - 2, xr - 1, T1 - 2, xr + 2, y2, xl - 2, y2]); }, { tex: (x, y) => ((x + (y >> 2)) % 4 === 0 ? -1 : 0), raio: 4 });
    if (l.cilios && !L && !top && !kid) p.g(C2, 12, T0 + 6, 9, 1, .5);
    if (frente) {
      if (!top || top.tipo === 'regata' || top.tipo === 'camiseta' || vest) { p.g(P, 13, T0 - 1, 7, 1); p.g(P, 14, T0, 5, 1); p.g(P2, 15, T0 + 1, 3, 1); }
      if (!top) { p.g(C3, 11, T0 + 4, 3, 2); p.g(C2, 12, T0 + 4, 1, 1); }
    }
    if (top) {
      const D = top.cor2 || cla(C, .5), t = top.tipo, h = T1 - T0;
      if (t === 'xadrez' && !L) { for (const x of [11, 16, 21]) p.g(D, x, T0, 1, h, .5); p.g(D, 9, T0 + 4, 15, 1, .5); p.g(D, 9, T0 + 8, 15, 1, .5); if (frente) { p.g('#fff3dc', 14, T0 - 1, 5, 2); p.g(P, 15, T0 - 1, 3, 1); p.g(C2, 16, T0 + 2, 1, h - 2); } }
      if (t === 'moletom') { if (frente) { p.f(C, m => m.g([10, T0 - 2, 13, T0 - 2, 16, T0 + 2, 19, T0 - 2, 22, T0 - 2, 21, T0 + 2, 16, T0 + 4, 11, T0 + 2]), { tom: 1, raio: 2 }); p.g(D, 13, T0 + 3, 1, 5); p.g(D, 19, T0 + 3, 1, 5); p.f(C, m => m.g([11, T0 + 7, 21, T0 + 7, 23, T1 - 1, 9, T1 - 1]), { tom: 0, raio: 2 }); } else if (tras) p.f(C, m => m.e(16, T0 + 1, 6, 4), { tom: 1, raio: 3 }); else p.f(C, m => m.e(11, T0 + 1, 4, 3), { tom: 1, raio: 3 }); p.g(C2, L ? 11 : 10, T1, L ? 10 : 13, 1); }
      if (t === 'jaqueta' || t === 'jaleco') { if (frente) { p.g(t === 'jaleco' ? '#7fb8c9' : D, 14, T0, 5, h + 1); p.g(P, 14, T0 - 1, 5, 2); p.f(C, m => m.g([9, T0, 14, T0 - 1, 13, T0 + 5, 11, T0 + 3]), { tom: 1, raio: 2 }); p.f(C, m => m.g([23, T0, 19, T0 - 1, 20, T0 + 5, 22, T0 + 3]), { raio: 2 }); p.g(C2, 13, T0 + 5, 1, h - 5); p.g(C2, 19, T0 + 5, 1, h - 5); if (t === 'jaleco') { p.g('#3d7fd1', 10, T0 + 5, 2, 2); p.g(C2, 10, T0 + 7, 3, 1); } } if (t === 'jaleco') { p.f(C, m => (L ? m.r(10, T1 - 1, 11, 6) : m.r(9, T1 - 1, 5, 6).r(19, T1 - 1, 5, 6).r(tras ? 13 : 9, T1 - 1, tras ? 7 : 1, 6)), { raio: 3 }); } else p.g(C2, L ? 11 : 9, T1 - 1, L ? 10 : 15, 2); }
      if (t === 'terno') { if (frente) { p.g('#fff8ea', 14, T0 - 1, 5, 6); p.g('#fff8ea', 15, T0 + 5, 3, 2); p.g(D, 16, T0 + 1, 1, 6); p.g(D, 15, T0, 3, 1); p.g(cla(C, .25), 13, T0, 1, 5); p.g(cla(C, .25), 14, T0 + 5, 1, 2); p.g(cla(C, .12), 19, T0, 1, 5); p.g(cla(C, .12), 18, T0 + 5, 1, 2); p.g('#f4c542', 16, T0 + 9); p.g('#fff8ea', 20, T0 + 4, 2, 1); } else if (tras) p.g(C2, 16, T1 - 4, 1, 5); }
      if (t === 'puffer') { p.g(C3, L ? 11 : 11, T0 - 1, L ? 9 : 11, 2); if (frente) { p.g(C2, 16, T0 - 1, 1, h + 2); p.g('#e9e4d8', 16, T0 + 1); } }
      if (t === 'polo') { if (frente) { p.g(D, 13, T0 - 1, 3, 2); p.g(D, 17, T0 - 1, 3, 2); p.g(P, 16, T0 - 1, 1, 2); p.g('#3d7fd1', 12, T0 + 1, 1, 4); p.g('#fff8ea', 11, T0 + 5, 4, 5); p.g('#e5483f', 11, T0 + 5, 4, 1); p.g(P2, 12, T0 + 7, 2, 2); } else p.g(D, L ? 11 : 11, T0, L ? 9 : 11, 1); }
      if (t === 'avental') { if (!tras) { p.g(D, L ? 14 : 12, T0, 2, 4); p.g(D, L ? 17 : 19, T0, 2, 4); p.f(D, m => (L ? m.c(13, T0 + 3, 8, T1 - T0 + 3, 1) : m.c(10, T0 + 3, 13, T1 - T0 + 3, 1)), { raio: 3, tex: tecido }); p.g(esc(D, .3), L ? 14 : 12, T0 + 9, L ? 6 : 9, 1); p.g('#fff8ea', L ? 16 : 14, T0 + 5, L ? 3 : 5, 2); } else { p.g(D, 9, T0 + 6, 15, 1); p.g(D, 14, T0 + 6, 5, 3); p.g(D, 13, T0, 2, 6); p.g(D, 18, T0, 2, 6); } }
      if (t === 'camiseta') p.g(D, L ? 11 : 9, T0 + 5, L ? 10 : 15, 1);
      if (t === 'torso' && frente) { p.g(P2, 12, T0 + 5, 3, 1); p.g(P2, 18, T0 + 5, 3, 1); p.g(P2, 16, T1 - 3); }
      if (t === 'biquini' || t === 'maio') {
        const K = top.cor, a = L ? 11 : 10, b = L ? 10 : 13; if (t === 'maio') p.f(K, m => m.g([a + .6, T0 + 3, a + b - 1.6, T0 + 3, xr - ci - (L ? 0 : 1), meio, xr + curva, T1, xl - curva, T1, xl + ci + (L ? 0 : 1), meio]), { raio: 3, tex: tecido }); else p.f(K, m => m.r(a, T0 + 3, b, tras ? 2 : 3), { raio: 2 });
        if (L) p.g(K, 15, T0, 2, 3); else { p.g(K, 12, T0, 1, 3); p.g(K, 20, T0, 1, 3); } if (t === 'maio') p.g(D, L ? 11 : 11, meio, L ? 9 : 11, 1);
      }
      if (t === 'uniforme') { p.g(D, L ? 11 : 9, T0 + 4, L ? 10 : 15, 2); if (frente) { p.g(D, 13, T0 - 1, 7, 1); p.g(P, 14, T0 - 1, 5, 1); p.g(D, 11, T0 + 1, 2, 2); } }
      if (macac) { const M = top.cor, a = L ? 11 : 11, b = L ? 9 : 11; p.f(M, m => m.r(a, T0 + 4, b, h - 3), { raio: 3, tex: tecido }); if (!L) { p.g(M, 11, T0, 2, 5); p.g(M, 20, T0, 2, 5); if (frente) { p.g('#f4c542', 11, T0 + 4, 2, 1); p.g('#f4c542', 20, T0 + 4, 2, 1); p.g(esc(M, .3), 14, T0 + 6, 5, 1); p.g(esc(M, .3), 14, T0 + 7, 1, 3); p.g(esc(M, .3), 18, T0 + 7, 1, 3); } } else p.g(M, 14, T0, 2, 5); }
      if (t === 'bufante' && frente) { p.g(P, 13, T0 - 1, 7, 2); p.g(P, 14, T0 + 1, 5, 1); p.g(C2, 13, T0 + 1, 1, 1); p.g(C2, 19, T0 + 1, 1, 1); p.g(C3, 16, T0 + 4, 1, 5); }
      if (t === 'vestidolongo') { p.g(D, L ? 11 : 10, meio - 1, L ? 10 : 13, 1); if (frente) { p.g(cla(C, .25), 13, T1 + 1, 1, 7); p.g(C2, 19, T1 + 1, 1, 7); } }
      if (t === 'vestido') { p.g(D, L ? 11 : 10, meio - 1, L ? 10 : 13, 1); for (const [a, b] of [[11, 3], [20, 4], [14, 9], [21, 10], [9, 14], [17, 13]]) p.g(D, a, T0 + b); }
    }
    if (!vest && !macac && cal?.tipo === 'sunquini') p.f(J, m => m.r(L ? 10 : Math.round(xl - curva), T1 - 3, L ? 11 : Math.round(xr + curva) - Math.round(xl - curva), 6), { raio: 3 });
    if (cor && !tras) { const K = cor.cor, g = cor.tipo !== 'fina'; if (frente) { for (const [a, b] of [[12, 0], [13, 1], [14, 2], [15, 3], [16, 3], [17, 3], [18, 2], [19, 1], [20, 0]]) { p.g(K, a, T0 + b); if (g) p.g(esc(K, .25), a, T0 + b + 1); } if (cor.tipo === 'pingente') { p.f(cor.cor2 || K, m => m.e(16, T0 + 7, 2.4, 2.4), { raio: 2 }); p.g(K, 15, T0 + 4, 3, 1); p.g('#f4d35e', 15, T0 + 7); p.g('#f4d35e', 17, T0 + 7); } } else for (let i = 0; i < 4; i++) p.g(K, 17 + i, T0 + i - 1, 1, g ? 2 : 1); }
    if (L) braco(14 + (q === 1 ? -3 : q === 2 ? 3 : 0), 0, 0); else { const w = kid ? 3 : 4; braco(Math.round(xl) - w + 1, q === 1 ? 1 : q === 2 ? -1 : 0, 0); braco(Math.round(xr), q === 1 ? -1 : q === 2 ? 1 : 0, -1); }
    if (bol) { const K = bol.cor, K2 = bol.cor2 || esc(K, .3); if (bol.tipo === 'mochila') { if (tras) { p.f(K, m => m.c(10, T0 + 1, 13, 12, 3), { raio: 4, tex: tecido }); p.f(K, m => m.c(12, T0 + 7, 9, 5, 1), { raio: 2, tom: 1 }); p.g(K2, 12, T0 + 6, 9, 1); } else if (L) p.f(K, m => m.c(5, T0 + 1, 7, 11, 2), { raio: 4, tex: tecido }); else { p.g(K, 10, T0, 2, 8); p.g(K, 21, T0, 2, 8); p.g(K2, 10, T0 + 5, 2, 1); p.g(K2, 21, T0 + 5, 2, 1); } }
      else { if (!L) for (let i = 0; i < 12; i++) p.g(K2, tras ? 22 - i : 11 + i, T0 + i * .95, 1, 1); else for (let i = 0; i < 11; i++) p.g(K2, 16, T0 + i); const bx = L ? 13 : tras ? 5 : 21; p.f(K, m => m.c(bx, T1 - 2, 7, 6, 1), { raio: 3, tex: bol.tipo === 'xadrez' ? (x, y) => ((x + y) % 3 === 0 ? -1 : 0) : tecido }); p.g(K2, bx, T1 - 1, 7, 1); if (!tras) p.g('#f4c542', bx + 3, T1); } }
    // cabeça
    const jv = l.barba === 3 ? 1 : 0;
    p.f(P, m => { if (L) m.e(16, cy, 8, 7.8).e(17, cy + 3.4, 6.4, 5 + jv * .4).r(24, cy + 2, 1, 2); else m.e(16, cy, 8.4, 7.8).e(16, cy + 3.2, 6.8, 5.4); }, Pele);
    if (!L) { p.f(P, m => m.r(7, cy + 1, 2, 4), { raio: 2, sombra: 0 }); p.f(P2, m => m.r(24, cy + 1, 2, 4), { raio: 2, sombra: 0 }); }
    const olho = mix(TINTA, '#4a2f22', .3), boca = mix(P, '#8c2f3c', .6), blush = mix(P, '#e5483f', .26);
    if (frente) {
      p.g(blush, 9, cy + 5, 3, 1); p.g(blush, 21, cy + 5, 3, 1);
      for (const x of [11, 20]) { p.g('#fff8ea', x - (x < 16 ? 1 : 0), cy + 1, 3, 3); p.g(olho, x, cy + 1, 2, 3); p.g('#ffffff', x < 16 ? 12 : 20, cy + 1); p.g(TINTA, x - (x < 16 ? 1 : 0), cy, 3, 1); if (l.cilios) { p.g(TINTA, x < 16 ? 9 : 23, cy); p.g(TINTA, x < 16 ? 9 : 23, cy + 1, 1, 1); } }
      p.g(mix(H, P, .15), 10, cy - 2, 3, 1); p.g(mix(H, P, .15), 20, cy - 2, 3, 1); p.g(P2, 16, cy + 3, 1, 2); p.g(P2, 15, cy + 4);
      const bt = l.batom ? BATONS[l.batom] : ''; if (l.cilios || bt) { p.g(bt || '#c2455a', 15, cy + 7, 3, 1); p.g(bt ? cla(bt, .18) : '#e0707e', 15, cy + 6, 1, 1); p.g(bt ? cla(bt, .18) : '#e0707e', 17, cy + 6, 1, 1); if (bt) p.g(esc(bt, .3), 16, cy + 6); } else { p.g(boca, 14, cy + 6, 5, 1); p.g(P2, 15, cy + 7, 3, 1); }
    }
    if (L) { p.g('#fff8ea', 20, cy + 1, 3, 3); p.g(olho, 21, cy + 1, 2, 3); p.g('#ffffff', 22, cy + 1); p.g(TINTA, 20, cy, 3, 1); if (l.cilios) p.g(TINTA, 19, cy); p.g(mix(H, P, .15), 20, cy - 2, 3, 1); p.g(blush, 19, cy + 5, 2, 1); p.g(l.batom ? BATONS[l.batom] : l.cilios ? '#c2455a' : boca, 21, cy + 6, 2, 1); p.f(P, m => m.r(13, cy + 1, 3, 4), { raio: 2 }); p.g(P2, 14, cy + 2, 1, 2); }
    if (l.barba && !kid && !tras) {
      const Bc = mix(H, P, .16), pb: Modo = { raio: 2, sombra: 0, tex: crespo };
      if (l.barba === 1) { p.f(Bc, m => (L ? m.r(19, cy + 7, 4, 2) : m.c(14, cy + 7, 5, 3, 1)), pb); p.g(mix(H, P, .45), L ? 20 : 13, cy + 5, L ? 4 : 7, 1); p.g(boca, L ? 21 : 15, cy + 6, L ? 2 : 3, 1); }
      if (l.barba === 2) { p.g(Bc, L ? 19 : 12, cy + 5, L ? 5 : 9, 1); p.g(Bc, L ? 19 : 12, cy + 6, 2, 1); if (!L) p.g(Bc, 19, cy + 6, 2, 1); }
      if (l.barba === 3) { p.f(Bc, m => { if (L) m.g([14, cy + 3, 16, cy + 4, 19, cy + 5, 24, cy + 5, 23, cy + 9, 17, cy + 9, 13, cy + 5]); else m.g([8, cy + 2, 10, cy + 5, 13, cy + 5, 20, cy + 5, 23, cy + 5, 25, cy + 2, 24, cy + 6, 20, cy + 9, 13, cy + 9, 9, cy + 6]); }, pb); p.g(boca, L ? 21 : 14, cy + 6, L ? 2 : 5, 1); }
    }
    // cabelo; com chapéu, só aparece o que sobra embaixo dele
    if (chapeu) p.corte = cy - 1;
    const sol: Modo = { tex: fio, raio: 5 };
    const rosto = (m: Forma, dy = 0) => { if (L) { m.e(22.5, cy + 4.6 + dy, 7.4, 7.6, 0); m.r(13, cy + 1, 3, 12, 0); m.r(16, cy + 3, 14, 12, 0); } else if (frente) { m.e(16, cy + 5.4 + dy, 6.9, 8.4, 0); m.r(9, cy + 4, 15, 12, 0); } };
    const capa = (m: Forma, dx = 0, dy = 0) => { if (L) m.e(15.2, cy - 1.6 + dy, 9.4 + dx, 8.8 + dx); else m.e(16, cy - 1.4 + dy, 9.6 + dx, 9 + dx); };
    const nuca = (m: Forma, y2: number, w = 9) => { if (tras) m.c(16 - w, cy - 1, w * 2 + 1, y2 - cy + 1, 2); if (L) m.c(6, cy - 1, 8, y2 - cy + 1, 2); };
    const cacho = (x: number, y: number, e = 2.5) => { p.f(H, m => m.e(x, y, e, e), { raio: 2, sombra: .34 }); p.g(H3, x - 1, y - 1); p.g(H2, x, y + .4); };
    const cachos = (q: [number, number][], e = 2.5) => { for (const [x, y] of q) cacho(x, cy + y, e); };
    /** Espalha cachos dentro de uma área, em fileiras desencontradas. */
    const monte = (dentro: (x: number, y: number) => boolean, passo = 3.4, e = 2.4) => { let n = 0; for (let y = cy + 26; y > cy - 16; y -= passo) { n++; for (let x = 2 + (n % 2) * passo / 2; x < 31; x += passo) { const X = x + (ruido(n, x | 0) - .5) * 1.2, Y = y + (ruido(x | 0, n, 4) - .5) * 1.2; if (dentro(X, Y - cy)) cacho(X, Y, e); } } };
    const el = (x: number, y: number, a: number, b: number, rx: number, ry: number) => ((x - a) / rx) ** 2 + ((y - b) / ry) ** 2 <= 1;
    const semRosto = (x: number, y: number, f = 0) => (tras ? true : L ? !el(x, y, 23, 5.5, 7.8 - f, 8.6) && !(x > 12.4 && y > -1) : !el(x, y, 16, 5.8, 7.6 - f, 8.6));
    const fade = (y0: number, y1: number) => { for (let y = y0; y < y1; y++) { const t = (y - y0) / (y1 - y0), K = mix(H, P, .22 + t * .62); if (L) { p.g(K, 9 + (y < 0 ? 0 : 0), cy + y, 8 - (y > 1 ? 1 : 0), 1); } else if (tras) p.g(K, 8, cy + y, 17, 1); else { p.g(K, 7, cy + y, 2, 1); p.g(K, 24, cy + y, 2, 1); if (y < -1) { p.g(K, 9, cy + y, 1, 1); p.g(K, 23, cy + y, 1, 1); } } } };
    if (r === 0) { p.f(H, m => { capa(m); rosto(m, -1); nuca(m, cy + 6, 8); if (frente) m.g([9, cy - 5, 22, cy - 6, 21, cy - 3, 15, cy - 1, 9, cy - 1]); if (L) m.g([14, cy - 6, 23, cy - 5, 22, cy - 2, 16, cy - 1]); }, sol); }
    if (r === 1) p.f(H, m => { if (L) m.e(14, cy - 3, 12.4, 12); else m.e(16, cy - 3, 14, 12.4); if (!tras) { if (L) { m.e(23, cy + 5, 7.6, 8.4, 0); m.r(14, cy + 2, 14, 12, 0); } else { m.e(16, cy + 5.6, 7.4, 8.6, 0); m.r(9, cy + 5, 15, 9, 0); } } }, { tex: crespo, raio: 6 });
    if (r === 2 || r === 18) { p.f(H, m => { capa(m, .3); if (frente) { m.e(16, cy + 6, 7, 9, 0); m.r(9, cy + 5, 15, 12, 0); if (r === 18) m.r(9, cy - 4, 15, 4); else m.g([16, cy - 6, 24, cy - 3, 24, cy + 4, 21, cy - 1, 16, cy - 4, 11, cy - 1, 8, cy + 4, 8, cy - 3]); } else { rosto(m); nuca(m, T0 + 11, 9); if (L && r === 18) m.r(16, cy - 5, 8, 5); } }, sol); if (frente) { p.f(H, m => m.g([6, cy, 9, cy, 9, T0 + 9, 7, T0 + 11, 5, T0 + 8]), sol); p.f(H, m => m.g([23, cy, 26, cy, 27, T0 + 8, 25, T0 + 11, 23, T0 + 9]), { ...sol, tom: -1 }); } }
    if (r === 3) { p.f(H, m => m.e(L ? 10 : 16, cy - 11, 4.6, 4.2), sol); p.f(H, m => { capa(m); rosto(m, -1.4); nuca(m, cy + 6, 8); }, sol); p.g('#e5483f', L ? 9 : 14, cy - 8, L ? 4 : 5, 1); }
    if (r === 4) p.f(mix(H, P, .34), m => { capa(m, -1); rosto(m, -1); nuca(m, cy + 5, 8); }, { tex: (x, y) => ((x + y) % 2 ? 0 : -1), raio: 4, sombra: .1 });
    if (r === 5) { p.f(H, m => { capa(m); rosto(m); nuca(m, cy + 6, 8); }, { raio: 5, tex: x => (x % 4 === 0 ? -1 : 0) }); if (frente) p.g(H2, 16, cy - 9, 1, 6); const tr = (x: number) => { for (let i = 0; i < 7; i++) p.f(H, m => m.e(x + (i % 2 ? .6 : -.6), cy + 5 + i * 2.6, 2.3, 1.9), { raio: 2 }); p.g('#f4b942', x - 1, cy + 22, 4, 2); p.f(H, m => m.g([x - 1, cy + 24, x + 2, cy + 24, x, cy + 27]), { raio: 2 }); }; if (L) tr(9); else { tr(7); tr(25); } }
    if (r === 6) { p.f(H2, m => { capa(m); rosto(m); nuca(m, cy + 6, 8); }, { raio: 4 }); monte((x, y) => (L ? el(x, y, 14.6, -2.4, 9.4, 9) : el(x, y, 16, -2.6, 10, 9)) && semRosto(x, y) && y < 5); }
    if (r === 7) { p.f(H2, m => { capa(m, 1); rosto(m); nuca(m, cy + 9, 10); }, { raio: 4 }); monte((x, y) => (L ? el(x, y, 13, -1, 11, 11.5) : el(x, y, 16, -.6, 12.6, 12)) && semRosto(x, y) && y < 9, 3.6, 2.7); }
    if (r === 8) { p.f(H2, m => { capa(m, 1); rosto(m); nuca(m, T0 + 9, 10); }, { raio: 4 }); monte((x, y) => (L ? el(x, y, 13, -1, 11, 11) || (x < 12 && x > 3 && y > 0 && y < 18) : el(x, y, 16, -1, 12, 11) || (y > 0 && y < 18 && (tras ? Math.abs(x - 16) < 11 : Math.abs(x - 16) > 7.6 && Math.abs(x - 16) < 11.6))) && semRosto(x, y), 3.7, 2.7); }
    if (r === 9) { fade(-4, 4); p.f(H2, m => { capa(m, -1); rosto(m, -2); m.r(0, cy - 2, 32, 30, 0); }, { raio: 4 }); monte((x, y) => el(x, y, L ? 15 : 16, -7, 9, 5.6) && y < -2.5); }
    if (r === 10) { const on = (x: number, y: number) => (((x + Math.round(Math.sin(y / 2.4) * 2)) % 5 + 5) % 5 === 0 ? -1 : ((x + Math.round(Math.sin(y / 2.4) * 2)) % 5 + 5) % 5 === 2 ? 1 : 0); p.f(H, m => { capa(m, .4); if (frente) { m.e(16, cy + 6, 7, 9.4, 0); m.r(9, cy + 5, 15, 14, 0); m.g([18, cy - 7, 24, cy - 3, 25, cy + 3, 20, cy - 2, 12, cy, 8, cy + 3, 8, cy - 3]); } else { rosto(m); nuca(m, T0 + 3, 9); } }, { tex: on, raio: 4 }); if (frente) { p.f(H, m => { for (let y = 0; y < 13; y++) m.r(5 + Math.round(Math.sin(y / 2) * .9), cy + y, 4, 1); }, { tex: on }); p.f(H, m => { for (let y = 0; y < 13; y++) m.r(24 - Math.round(Math.sin(y / 2) * .9), cy + y, 4, 1); }, { tex: on, tom: -1 }); } }
    if (r === 11) { p.f(H, m => { capa(m, .4); rosto(m); nuca(m, cy + 6, 9); }, { raio: 4, tex: (x, y) => ((x + (y >> 1)) % 3 === 0 ? -1 : 0) }); const d = (x: number, n: number, y = 0) => { for (let i = 0; i < n; i++) p.f(H, m => m.r(x, cy + y + i * 3, 3, 3), { raio: 1, tom: i % 2 ? -1 : 0, sombra: .2 }); p.g('#f4b942', x, cy + y + n * 3 - 4, 3, 1); }; if (L) { d(5, 7); d(8, 7, 1); d(11, 6); } else if (tras) for (let i = 0; i < 6; i++) d(7 + i * 3.2, i % 2 ? 7 : 6, 2); else { d(5, 7); d(8, 2, -6); d(25, 7); d(12, 2, -8); d(18, 2, -8); d(22, 2, -6); } }
    if (r === 12) { fade(-5, 4); if (tras) p.f(H, m => { m.e(16, cy - 5, 9, 6); }, sol); p.f(H, m => (L ? m.g([8, cy - 4, 9, cy - 9, 15, cy - 12, 23, cy - 13, 26, cy - 10, 24, cy - 6, 18, cy - 4]) : m.g([8, cy - 4, 8, cy - 9, 12, cy - 13, 20, cy - 13, 25, cy - 9, 25, cy - 4, 21, cy - 5, 12, cy - 4])), { tex: (x, y) => ((x + y) % 5 === 0 ? -1 : (x + y) % 7 === 0 ? 1 : 0), raio: 4 }); }
    if (r === 13) { p.f(H, m => { capa(m, .5); if (frente) { m.r(9, cy, 15, 14, 0); m.r(6, cy, 3, 9); m.r(24, cy, 3, 9); } else { rosto(m); nuca(m, cy + 9, 10); if (L) m.r(15, cy - 5, 9, 5); } }, sol); if (frente) p.g(H2, 9, cy - 1, 15, 1); }
    if (r === 14) { const rabo = (x: number) => { p.f(H, m => m.g([x, cy - 5, x + 4, cy - 4, x + 5, cy + 6, x + 2, cy + 14, x - 1, cy + 8]), sol); p.g('#e5483f', x + 1, cy - 5, 3, 2); }; if (frente) p.f(H2, m => m.g([24, cy - 4, 29, cy - 1, 29, cy + 8, 26, cy + 13, 24, cy + 4]), sol); p.f(H, m => { capa(m); rosto(m, -1.2); nuca(m, cy + 6, 8); }, { ...sol, tex: (x, y) => ((x + y * 2) % 7 === 0 ? -1 : 0) }); if (L) rabo(4); if (tras) rabo(14); }
    if (r === 15) { fade(-6, 4); p.f(H, m => (L ? m.g([6, cy + 2, 6, cy - 7, 10, cy - 13, 18, cy - 15, 24, cy - 11, 23, cy - 6, 16, cy - 7, 10, cy - 4]) : m.g([13, cy - 4, 12, cy - 11, 16, cy - 16, 21, cy - 11, 20, cy - 4])), { tex: x => (x % 3 === 0 ? -1 : 0), raio: 4 }); if (tras) p.f(H, m => m.r(13, cy - 6, 7, 13), { tex: x => (x % 3 === 0 ? -1 : 0) }); }
    if (r === 16 && tras) p.g(P2, 12, cy + 7, 9, 1);
    if (r === 17) {
      // cachos miúdos: volume alto em cima e atrás, lateral em degradê até a pele
      if (L) { p.f(H2, m => m.e(13, cy - 3.6, 10, 8.6).e(9.5, cy + 1, 5, 7).e(22.5, cy + 4.6, 7, 9.6, 0).r(14, cy - 1, 16, 16, 0), { raio: 4 }); monte((x, y) => (el(x, y, 14, -5.4, 11, 7) && y < -2.4 && !el(x, y, 24, 4, 6, 8)) || (x < 10.6 && x > 3.6 && y > -4 && y < 7.4), 2.7, 1.9); for (let y = -3; y < 3; y++) p.g(mix(H, P, .2 + (y + 3) * .13), 11 + (y > 0 ? 0 : 0), cy + y, 4 + (y < -1 ? 1 : 0), 1); }
      else if (tras) { p.f(H2, m => m.e(16, cy - 2.6, 10.4, 9.6).c(8, cy, 17, 9, 2), { raio: 4 }); monte((x, y) => el(x, y, 16, -3, 11, 10) || (Math.abs(x - 16) < 8.4 && y > 0 && y < 9), 2.8, 1.9); }
      else { p.f(H2, m => m.e(16, cy - 5.6, 10.6, 6.6).e(16, cy + 4.6, 7.4, 8.6, 0).r(6, cy - 2, 22, 20, 0), { raio: 4 }); monte((x, y) => el(x, y, 16, -6.4, 11.4, 6.6) && y < -2 && !el(x, y, 16, 4.4, 7, 7.4), 2.7, 1.9); for (let y = -3; y < 3; y++) { const K = mix(H, P, .2 + (y + 3) * .14); p.g(K, 7, cy + y, 2, 1); p.g(K, 24, cy + y, 2, 1); } }
    }
    if (r === 19) { const ch = (x: number) => { p.f(H, m => m.e(x, cy + 3, 3.4, 6), sol); p.g('#e88a3c', x - 2, cy - 3, 4, 2); }; p.f(H, m => { capa(m); if (frente) { m.r(9, cy - 1, 15, 14, 0); m.r(6, cy + 1, 22, 9, 0); } else { rosto(m); nuca(m, cy + 6, 8); } }, sol); if (L) ch(8); else { ch(4.5); ch(27.5); } if (frente) p.g(H2, 16, cy - 9, 1, 5); }
    if (r === 20) { const K: Modo = { raio: 3, tex: crespo }; if (L) p.f(H, m => m.c(6, cy - 3, 9, 9, 2).r(13, cy + 1, 3, 9, 0), K); else if (tras) p.f(H, m => m.c(7, cy - 2, 19, 9, 2), K); else { p.f(H, m => m.c(6, cy - 3, 3, 6, 1), K); p.f(H, m => m.c(24, cy - 3, 3, 6, 1), K); } }
    if (r === 21) { p.f(H, m => { capa(m, -.2); rosto(m, -.6); nuca(m, cy + 5, 7); if (frente) m.g([9, cy - 5, 23, cy - 7, 24, cy + 1, 22, cy - 1, 18, cy - 2, 12, cy + 1, 8, cy + 2]); if (L) m.g([13, cy - 6, 24, cy - 6, 24, cy, 18, cy - 2, 13, cy + 5]); }, sol); if (frente) { p.g(H2, 15, cy - 4, 6, 1); p.g(H2, 12, cy - 2, 4, 1); } }
    if (r === 22) { p.f(H, m => { capa(m, .4); if (frente) { m.e(16, cy + 6, 7, 9.4, 0); m.r(9, cy + 5, 15, 12, 0); m.g([19, cy - 7, 25, cy - 3, 25, cy + 3, 21, cy - 1, 18, cy - 4, 12, cy - 1, 8, cy + 3, 7, cy - 3]); } else { rosto(m); nuca(m, T0 + 2, 10); } }, sol); if (frente) { p.f(H, m => m.g([5, cy, 9, cy, 9, T0 + 1, 6, T0 + 2]), sol); p.f(H, m => m.g([23, cy, 27, cy, 26, T0 + 2, 23, T0 + 1]), { ...sol, tom: -1 }); } }
    if (r === 23) { p.f(H, m => { capa(m, .5); rosto(m, -.4); nuca(m, cy + 5, 9); }, { raio: 4, tex: x => (x % 3 === 0 ? -1 : 0) }); if (frente) p.g(H2, 16, cy - 10, 1, 7); const d = (x: number, n: number) => { for (let i = 0; i < n; i++) p.f(H, m => m.r(x, cy + 1 + i * 3, 2, 3), { raio: 1, tom: i % 2 ? -1 : 0, sombra: .2 }); p.g('#f4b942', x, cy + n * 3 - 5, 2, 1); }; if (L) { d(4, 8); d(7, 8); d(10, 7); } else if (tras) for (let i = 0; i < 7; i++) d(7 + i * 2.8, i % 2 ? 8 : 7); else { d(4, 7); d(7, 8); d(24, 8); d(27, 7); } }
    if (r === 24) { p.f(H, m => { capa(m, .2); rosto(m, -.6); nuca(m, cy + 6, 8); if (frente) m.g([9, cy - 5, 23, cy - 7, 24, cy + 1, 20, cy - 2, 14, cy - 3, 8, cy + 2]); }, sol); const x0 = L ? 11 : tras ? 9 : 24; for (let i = 0; i < 7; i++) { p.f(H, m => m.e(x0 + (i % 2 ? 1 : -.4), cy + 6 + i * 2.5, 2.8 - i * .16, 2), { raio: 2 }); p.g(H2, x0, cy + 7 + i * 2.5, 2, 1); } p.g('#e5483f', x0 - 1, cy + 22, 3, 2); p.f(H, m => m.g([x0 - 1, cy + 24, x0 + 2, cy + 24, x0, cy + 27]), { raio: 2 }); }
    if (r === 25) { const b = (x: number) => { p.f(H, m => m.e(x, cy - 9, 4, 4), { raio: 3, tex: (X, Y) => ((X + Y) % 4 === 0 ? -1 : 0) }); p.g('#d8578a', x - 2, cy - 6, 4, 1); }; if (L) b(12); else { b(8); b(24); } p.f(H, m => { capa(m); rosto(m, -1); nuca(m, cy + 5, 8); }, sol); if (!L) p.g(H2, 16, cy - 10, 1, tras ? 14 : 6); if (frente) { p.f(H, m => m.g([8, cy - 1, 10, cy - 2, 9, cy + 7, 7, cy + 6]), sol); p.f(H, m => m.g([22, cy - 2, 25, cy - 1, 25, cy + 6, 23, cy + 7]), sol); } }
    if (r === 26) { p.f(H2, m => { capa(m, 1); rosto(m, .6); nuca(m, T0 + 10, 10); }, { raio: 4 }); monte((x, y) => (L ? el(x, y, 13, -1, 11, 11) || (x < 12 && x > 3 && y > 0 && y < 20) : el(x, y, 16, -1, 12, 11) || (y > 0 && y < 20 && (tras ? Math.abs(x - 16) < 11 : Math.abs(x - 16) > 7.6 && Math.abs(x - 16) < 12))) && semRosto(x, y, 0), 3.4, 2.4); if (frente) cachos([[10, -3.4], [13, -2.8], [16, -3.4], [19, -2.8], [22, -3.4]], 2); if (L) cachos([[17, -3.4], [20, -3], [23, -3.4]], 2); }
    if (r === 27) { const X = L ? 11 : 16; p.f(H, m => m.e(X, cy - 10, 8.4, 6.6), { tex: crespo, raio: 5 }); p.f(H, m => { capa(m, -.6); rosto(m, -1.2); nuca(m, cy + 5, 8); }, { raio: 4, tex: (x, y) => ((x + (y >> 1)) % 3 === 0 ? -1 : 0) }); p.f('#d8578a', m => (L ? m.g([8, cy - 8, 15, cy - 9, 15, cy - 7, 8, cy - 6]) : m.c(11, cy - 8, 11, 2, 0)), { raio: 1 }); }
    if (r === 28) { p.f(H, m => { capa(m, .3); if (frente) { m.e(16, cy + 6, 7, 9.4, 0); m.r(9, cy + 5, 15, 12, 0); m.g([15, cy - 7, 17, cy - 7, 25, cy - 2, 25, cy + 4, 21, cy, 16, cy - 6, 11, cy, 7, cy + 4, 7, cy - 2]); } else { rosto(m); nuca(m, T0 + 14, 9); } }, sol); if (frente) { p.g(H2, 16, cy - 10, 1, 4); p.f(H, m => m.g([5, cy, 9, cy, 10, T0 + 12, 8, T0 + 14, 5, T0 + 12]), sol); p.f(H, m => m.g([23, cy, 27, cy, 27, T0 + 12, 24, T0 + 14, 22, T0 + 12]), { ...sol, tom: -1 }); } }
    if (r === 29) { p.f(H, m => { capa(m, .3); if (frente) { m.e(16, cy + 6, 7, 9.4, 0); m.r(9, cy + 5, 15, 12, 0); m.g([9, cy - 5, 16, cy - 7, 24, cy - 5, 25, cy + 3, 22, cy - 1, 10, cy - 1, 7, cy + 3]); } else { rosto(m); nuca(m, T0 + 8, 9); } }, sol); p.f(H, m => m.e(L ? 11 : 16, cy - 10.4, 3.6, 3), { raio: 3 }); p.g('#2f9e8f', L ? 10 : 14, cy - 8, L ? 3 : 5, 1); if (tras) { p.f(H, m => m.g([13, cy - 7, 20, cy - 7, 19, cy + 6, 14, cy + 6]), { ...sol, tom: 1 }); } if (frente) { p.f(H, m => m.g([5, cy, 9, cy, 9, T0 + 6, 6, T0 + 8]), sol); p.f(H, m => m.g([23, cy, 27, cy, 26, T0 + 8, 23, T0 + 6]), { ...sol, tom: -1 }); } }
    if ((r === 16 || r === 20) && !tras) { p.g(cla(P, .6), L ? 13 : 12, cy - 6, 4, 1); p.g(cla(P, .6), L ? 12 : 11, cy - 5, 2, 1); }
    p.corte = -1;
    const alto = [1, 7, 8, 9, 12, 15, 17, 26].includes(r) ? -12 : r === 11 || r === 6 ? -11 : -10, larga = [1, 7, 8, 11, 13, 17, 22, 26, 28, 29].includes(r) ? 1 : 0;
    if (cab) {
      const K = cab.cor, K2 = cab.cor2 || esc(K, .3), cost = (x: number) => (x % 5 === 1 ? -1 : 0);
      if (cab.tipo === 'bone') { p.f(K, m => (L ? m.e(15, cy - 2.6, 9.6, 8) : m.e(16, cy - 2.6, 10, 8)).r(0, cy - 1, 32, 20, 0), { raio: 5, tex: cost }); if (L) p.f(K2, m => m.g([15, cy - 2, 25, cy - 3, 31, cy - 1, 31, cy, 15, cy]), { raio: 2 }); else if (!tras) { p.f(K2, m => m.g([7, cy - 2, 25, cy - 2, 27, cy, 24, cy + 1, 8, cy + 1, 5, cy]), { raio: 2 }); p.f(K2, m => m.e(16, cy - 6, 2.2, 2.2), { raio: 2 }); } else { p.g(esc(K, .4), 12, cy - 3, 9, 2); p.g(K2, 14, cy - 2, 5, 1); } }
      if (cab.tipo === 'gorro') { p.f(K, m => (L ? m.e(15, cy - 3, 10, 9) : m.e(16, cy - 3, 10.2, 9)).r(0, cy - 2, 32, 20, 0), { raio: 5, tex: x => (x % 3 === 0 ? -1 : 0) }); p.f(cla(K, .2), m => m.c(L ? 5 : 5, cy - 3, 22, 4, 1), { raio: 2, tex: x => (x % 3 === 0 ? -1 : 0) }); p.f(cla(K, .4), m => m.e(L ? 13 : 16, cy - 13, 3, 3), { raio: 2, tex: crespo }); }
      if (cab.tipo === 'bucket') { p.f(K, m => m.g([9, cy - 3, 11, cy - 11, 21, cy - 11, 23, cy - 3]), { raio: 5, tex: tecido }); p.f(K, m => m.g([8, cy - 4, 24, cy - 4, 29, cy + 1, 3, cy + 1]), { raio: 3, tex: (_, y) => (y % 2 ? -1 : 0) }); }
      if (cab.tipo === 'coroa') { p.f(K, m => m.g([7, cy - 4, 7, cy - 12, 11, cy - 8, 16, cy - 14, 21, cy - 8, 25, cy - 12, 25, cy - 4]), { raio: 3 }); p.g(esc(K, .3), 7, cy - 5, 19, 1); p.g(K2, 11, cy - 7, 2, 2); p.g('#3d9fe0', 16, cy - 7, 2, 2); p.g('#2fc0a8', 21, cy - 7, 2, 2); }
      if (cab.tipo === 'laco') { const X = L ? 11 : 22, Y = cy - 8; p.f(K, m => m.g([X, Y, X - 5, Y - 3, X - 5, Y + 3]).g([X, Y, X + 5, Y - 3, X + 5, Y + 3]), { raio: 2 }); p.g(K2, X - 1, Y - 1, 2, 3); }
      if (cab.tipo === 'flor') { const X = L ? 12 : 23, Y = cy - 5; for (const [a, b] of [[0, -2], [2, 0], [0, 2], [-2, 0]]) p.f(K, m => m.e(X + a, Y + b, 1.7, 1.7), { raio: 1 }); p.g(K2, X, Y, 1, 1); }
      if (cab.tipo === 'tiara' || cab.tipo === 'faixa') { const g = cab.tipo === 'faixa' ? 3 : 1; for (let x = L ? 7 : 7; x < (L ? 23 : 26); x++) { const y = cy - 6 - Math.round(3 * Math.sqrt(Math.max(0, 1 - ((x - 16) / 10) ** 2))) + (g > 1 ? 2 : 0); if (!tras || g > 1) { p.g(K, x, y, 1, g); if (g > 1) p.g(K2, x, y + 2); } } if (g === 1 && !tras) { p.g(K2, L ? 17 : 13, cy - 9, 1, 1); p.g(K2, L ? 19 : 16, cy - 10, 1, 1); if (!L) p.g(K2, 19, cy - 9, 1, 1); } }
      if (cab.tipo === 'chef') { p.f('#fff8ea', m => m.e(11, cy - 10, 5, 4).e(16, cy - 12, 5, 4).e(21, cy - 10, 5, 4).r(9, cy - 9, 15, 5), { raio: 3 }); p.f('#fff8ea', m => m.r(8, cy - 5, 17, 4), { raio: 2 }); }
    }
    if (fone) {
      const K = fone.cor, K2 = fone.cor2 || esc(K, .3), a = 6 - larga * 1, z = 26 + larga * 1, t = cy + (chapeu ? -12 : alto) - (r === 1 ? 3 : 0);
      if (fone.tipo === 'fio') { if (L) { p.g(K, 14, cy + 3, 2, 2); p.g(K, 15, cy + 5, 1, 13); } else if (!tras) { p.g(K, 8, cy + 3, 1, 2); p.g(K, 24, cy + 3, 1, 2); for (let i = 0; i < 8; i++) { p.g(K, 8 + i, cy + 5 + i * 1.6, 1, 2); p.g(K, 24 - i, cy + 5 + i * 1.6, 1, 2); } p.g(K, 16, T0 + 9, 1, 5); } }
      if (fone.tipo === 'mini') { if (L) { p.g(K, 13, cy + 2, 2, 2); p.g(K, 14, cy + 4, 1, 3); } else if (!tras) { p.g(K, 7, cy + 2, 2, 2); p.g(K, 7, cy + 4, 1, 2); p.g(K, 24, cy + 2, 2, 2); p.g(K, 25, cy + 4, 1, 2); } }
      if (fone.tipo === 'concha') { if (L) { p.f(K2, m => m.r(13, t, 3, cy + 1 - t), { raio: 2 }); p.f(K, m => m.e(14, cy + 2.4, 4, 4.6), { raio: 3 }); p.f(K2, m => m.e(14.4, cy + 2.4, 1.8, 2.2), { raio: 2 }); } else { p.f(K2, m => { m.e(16, cy + 2, (z - a) / 2 + 1, cy + 2 - t); m.e(16, cy + 2.6, (z - a) / 2 - .8, cy + .8 - t, 0); m.r(0, cy + 2, 32, 30, 0); }, { raio: 2 }); p.f(K, m => m.c(a - 2, cy - 1, 4, 8, 1), { raio: 2 }); p.f(K, m => m.c(z - 1, cy - 1, 4, 8, 1), { raio: 2, tom: -1 }); } }
    }
    if (bri && !tras) { const K = bri.cor, K2 = bri.cor2 || cla(K, .4); for (const x of L ? [14] : [7, 25]) { if (bri.tipo === 'argola') { p.g(K, x - 1, cy + 5, 1, 3); p.g(K, x + 1, cy + 5, 1, 3); p.g(K, x, cy + 8); p.g(K, x, cy + 4); } else if (bri.tipo === 'pendente') { p.g(K, x, cy + 4, 1, 3); p.g(K2, x - 1, cy + 7, 2, 2); p.g(K, x - 1, cy + 9, 1, 1); } else { p.g(K, x, cy + 4, 2, 2); p.g(K2, x, cy + 4); } } }
    if (ros && !tras) { const K = ros.cor, K2 = ros.cor2 || cla(K, .4); if (L) { p.g(TINTA, 14, cy, 6, 1); p.g(K, 19, cy, 6, 4); p.g(K2, 20, cy + 1, 2, 1); } else { p.g(TINTA, 8, cy, 17, 1); for (const x of [9, 18]) { p.g(K, x, cy, 6, 4); p.g(K, x + 1, cy + 4, 4, 1); p.g(K2, x + 1, cy + 1, 2, 1); p.g(K2, x + 1, cy + 2); } } }
    if (l.oculos && !ros && !tras) { const ar = '#3a2a40'; if (L) { p.g(ar, 15, cy, 4, 1); p.g(ar, 19, cy - 1, 6, 1); p.g(ar, 19, cy, 1, 4); p.g(ar, 24, cy, 1, 4); p.g(ar, 19, cy + 4, 6, 1); p.g('#dff4f6', 20, cy, 1, 1); p.g('#dff4f6', 23, cy + 3, 1, 1, .8); } else for (const x of [9, 18]) { p.g(ar, x, cy - 1, 6, 1); p.g(ar, x, cy, 1, 4); p.g(ar, x + 5, cy, 1, 4); p.g(ar, x + 1, cy + 4, 4, 1); p.g('#dff4f6', x + 4, cy, 1, 1); p.g(ar, 15, cy + 1, 3, 1); } }
  });
}
/** Rosto de perto, para conversas e listas. */
export function retrato(l: Look, kid = false) { const c = canvas(32, 32), p = pessoa(l, 'baixo', 0, kid); c.getContext('2d')!.drawImage(p, 1, kid ? 8 : 0, 32, 32, 0, 0, 32, 32); return c; }
/** Pele e cabelo de quem é da família, para os pais já nascerem parecidos com você. */
export const parente = (l: Look, r = Math.random): Look => ({ pele: Math.max(0, Math.min(5, l.pele + Math.round(r() * 2 - 1))), cor: r() < .3 ? 5 : l.cor === 6 || l.cor === 7 ? 0 : l.cor, cabelo: 0, camisa: Math.floor(r() * 8), oculos: r() < .4 });
