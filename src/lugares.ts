// Cenários: cômodos, rua, abertura e ícones do celular. 32px por bloco do mapa.
import { portico } from './campus';
import type { State } from './state';
import { bicho, carro, melancia, moveis } from './coisas';
import { pessoa } from './gente';
import { CORES } from './empresa';
import { doCentro, FIRMAS, hash, type Firma } from './empregos';
import { canvas, cla, esc, folhas, madeira, mix, Px, rgb, ruido, sprite, TINTA } from './px';

export interface Tema { piso: string; parede: string; rodape: string; jeito: 'taco' | 'ripa' | 'azulejo' | 'carpete'; papel?: 'liso' | 'listra' | 'flor' | 'tijolo' | 'ladrilho'; cortina?: string }
export const TEMASCASA: Record<number, Tema> = {
  [-1]: { piso: '#a8683c', parede: '#9dbb9a', rodape: '#f3ead8', jeito: 'ripa', papel: 'flor', cortina: '#e88a3c' },
  0: { piso: '#bf7a45', parede: '#e6a184', rodape: '#8a4b2c', jeito: 'taco', cortina: '#d8433b' }, 1: { piso: '#c98d57', parede: '#7fbcb0', rodape: '#f3ead8', jeito: 'ripa', papel: 'listra', cortina: '#f4b942' },
  2: { piso: '#d09a5e', parede: '#f0c66e', rodape: '#fff3dc', jeito: 'ripa', cortina: '#2f9e8f' }, 3: { piso: '#d8cfc4', parede: '#c65f58', rodape: '#fff3dc', jeito: 'azulejo', papel: 'listra', cortina: '#fff3dc' }, 4: { piso: '#e9e1d3', parede: '#3f7f86', rodape: '#f4b942', jeito: 'azulejo', papel: 'listra', cortina: '#c2455a' },
};
export const ESCRITORIO: Tema = { piso: '#4f8f92', parede: '#f0dcb8', rodape: '#e5483f', jeito: 'carpete', papel: 'tijolo' };
export const SUPORTE: Tema = { piso: '#7d8794', parede: '#b9c4c9', rodape: '#4b5a6b', jeito: 'azulejo' };
export const SALA: Tema = { piso: '#c98d57', parede: '#e9e3c4', rodape: '#5a8f6a', jeito: 'ripa' };
const cache = new Map<string, HTMLCanvasElement>();
export const guarda = (k: string, f: () => HTMLCanvasElement) => { let c = cache.get(k); if (!c) { if (cache.size > 60) cache.clear(); c = f(); cache.set(k, c); } return c; };
export const HORA = (h: number) => (h >= 18.5 || h < 6 ? 'noite' : h >= 16.5 ? 'tarde' : 'dia');
const CEU = { noite: ['#141b45', '#23305e', '#3d4a86'], tarde: ['#e0745f', '#f2a06b', '#fbd08a'], dia: ['#63b7dc', '#8fd3e8', '#cdeef2'] };
/** Céu em faixas com transição pontilhada. */
export function ceu(p: Px, x: number, y: number, w: number, h: number, hr: number) { const F = CEU[HORA(hr)].map(rgb); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const t = j / h * 2.2, k = Math.min(2, Math.floor(t)), f = t - k, a = Math.min(2, k + ((((x + i) % 2) * 2 + ((y + j) % 2)) / 4 + .12 < f ? 1 : 0)); p.set((y + j) * p.w + x + i, F[a]); } }
export const predinhos = (p: Px, x: number, y: number, w: number, base: number, hr: number, s: number) => { const n = HORA(hr) === 'noite', c = n ? '#1b2350' : HORA(hr) === 'tarde' ? '#b06a78' : '#7fa9c2'; for (let i = 0, a = 0; a < w; i++) { const l = 9 + Math.floor(ruido(i, s) * 9), h = 10 + Math.floor(ruido(i, s, 3) * 20), L = Math.min(l, w - a); p.g(i % 2 ? c : esc(c, .14), x + a, base - h, L, h); for (let j = 3; j < h - 2; j += 4) for (let k = 2; k < L - 2; k += 3) if (ruido(i * 9 + k, j, s) > .5) p.g(n ? '#f4d35e' : cla(c, .35), x + a + k, base - h + j, 1, 2); a += l; } void y; };

/** Quadros e enfeites de parede. */
const ENFEITES: Record<string, (p: Px, x: number, y: number) => void> = {
  ola: (p, x, y) => { p.cx(TINTA, x, y, 34, 26); p.g('#7fe3c8', x + 4, y + 6, 3, 1); p.g('#7fe3c8', x + 5, y + 7); p.g('#fff3dc', x + 9, y + 6, 18, 1); p.g('#f4b942', x + 4, y + 11, 12, 1); p.g('#f08a7a', x + 18, y + 11, 8, 1); p.g('#fff3dc', x + 4, y + 16, 9, 1); p.g('#7fe3c8', x + 4, y + 21, 4, 2); },
  banda: (p, x, y) => { p.cx('#c23a6d', x, y, 24, 32); p.f('#f4b942', f => f.e(x + 12, y + 12, 8, 8)); p.g(TINTA, x + 8, y + 10, 3, 2); p.g(TINTA, x + 13, y + 10, 3, 2); p.g(TINTA, x + 9, y + 15, 6, 1); p.g('#fff3dc', x + 3, y + 24, 18, 3); },
  familia: (p, x, y) => { p.cx('#c9995e', x, y, 38, 30); p.g('#8fd3e8', x + 3, y + 3, 32, 24); p.g('#7fc66b', x + 3, y + 20, 32, 7); for (const [a, c, h] of [[8, '#3d7fd1', 12], [17, '#e5483f', 9], [26, '#f4b942', 12]] as const) { p.g(c, x + a, y + 25 - h + 5, 6, h - 4); p.g('#c98a5e', x + a + 1, y + 25 - h, 4, 5); p.g(TINTA, x + a + 1, y + 24 - h, 4, 2); } },
  relogio: (p, x, y) => { p.f('#8a4b2c', f => f.e(x + 11, y + 11, 11, 11)); p.f('#fff8ea', f => f.e(x + 11, y + 11, 8.4, 8.4), { raio: 2 }); p.g(TINTA, x + 11, y + 5, 1, 7); p.g(TINTA, x + 11, y + 11, 5, 1); },
  mapa: (p, x, y) => { p.cx('#e9dcc4', x, y, 60, 34); p.g('#8fd3e8', x + 3, y + 3, 54, 28); p.f('#7fc66b', f => f.e(x + 16, y + 11, 8, 5).e(x + 20, y + 22, 5, 7).e(x + 36, y + 11, 6, 4).e(x + 37, y + 20, 5, 7).e(x + 48, y + 12, 8, 6).e(x + 52, y + 24, 4, 3), { raio: 2 }); p.g('#e5483f', x + 21, y + 22, 2, 2); },
  flamula: (p, x, y) => { for (let i = 0; i < 6; i++) p.f(['#e5483f', '#f4b942', '#2f9e8f'][i % 3], f => f.g([x + i * 13, y + (i % 5 ? 3 : 0), x + 10 + i * 13, y + (i % 5 ? 3 : 1), x + 5 + i * 13, y + 13])); },
  nuvem: (p, x, y) => { p.cx('#2f6fb0', x, y, 56, 28); p.f('#ffffff', f => f.e(x + 20, y + 16, 9, 6).e(x + 29, y + 11, 9, 7).e(x + 38, y + 16, 8, 6).r(x + 20, y + 16, 18, 6)); },
  aviso: (p, x, y) => { p.cx('#c9995e', x, y, 44, 30); for (const [a, b, c] of [[4, 4, '#fff8ea'], [18, 3, '#f7e08a'], [31, 5, '#f3b6c6'], [6, 17, '#7fd0c4'], [21, 16, '#fff8ea']] as const) { p.cx(c, x + a, y + b, 10, 10); p.g(esc(c, .5), x + a + 2, y + b + 3, 6, 1); p.g(esc(c, .5), x + a + 2, y + b + 6, 4, 1); p.g('#e5483f', x + a + 4, y + b, 2, 1); } },
};
export type Enfeite = [string, number, number];
/** Fundo de um cômodo: parede de 3 blocos, piso com veio, janelas com luz no chão. Medidas em blocos. */
export function comodo(W: number, H: number, t: Tema, janelas: [number, number][], h: number, enf: Enfeite[] = [], neve = false) {
  return guarda('c' + [W, H, t.parede, t.piso, janelas.join(), HORA(h), JSON.stringify(enf), neve].join('|'), () => {
    const w = W * 32, p = new Px(w, H * 32), pw = 96, C = t.parede, R3 = [esc(C, .22), esc(C, .1), C, cla(C, .1), cla(C, .22)].map(rgb), rod = 62;
    for (let y = 0; y < pw; y++) for (let x = 0; x < w; x++) {
      let k = 2; if (y < 7) k = 0; else if (y < 10) k = 1;
      if (y >= rod) { k = y < rod + 30 ? 1 : 2; if (x % 16 === 0) k = 0; if (x % 16 === 1) k = 2; } else if (t.papel === 'listra') k += x % 24 < 12 ? 1 : 0; else if (t.papel === 'tijolo') { const l = Math.floor(y / 6), a = (x + (l % 2) * 8) % 16; if (y % 6 === 5 || a === 15) k = Math.min(k, 1); else if (ruido(Math.floor((x + (l % 2) * 8) / 16), l, 4) > .8) k++; } else if (t.papel === 'ladrilho') { const X = x % 12, Y = y % 12; k = X === 11 || Y === 11 ? 1 : X === 0 || Y === 0 ? 4 : ruido(Math.floor(x / 12), Math.floor(y / 12), 6) > .86 ? 3 : 2; } else if (t.papel === 'flor') { const a = (x + (Math.floor(y / 16) % 2) * 12) % 24, b = y % 16; if ((a - 6) ** 2 + (b - 7) ** 2 < 5) k = 4; else if ((a - 6) ** 2 + (b - 7) ** 2 < 13 && (a + b) % 2) k = 3; } else if (ruido(x >> 1, y >> 1) > .97) k = 3;
      p.set(y * w + x, R3[k]);
    }
    p.cx(t.rodape, 0, rod - 3, w, 4); p.cx(t.rodape, 0, 87, w, 9); p.g(cla(t.rodape, .3), 0, 6, w, 1);
    const Q = t.piso, F = [esc(Q, .3), esc(Q, .15), Q, cla(Q, .1), cla(Q, .22)].map(rgb), tom = (x: number, y: number, k: number) => p.set(y * w + x, F[Math.max(0, Math.min(4, k))]);
    for (let y = pw; y < H * 32; y++) for (let x = 0; x < w; x++) {
      const i = x >> 5, j = y >> 5, X = x & 31, Y = y & 31;
      if (t.jeito === 'taco') { const dei = (i + j) % 2, a = dei ? Y : X, b = dei ? x : y, n = a >> 3; tom(x, y, (a & 7) === 7 ? 0 : (a & 7) === 0 ? 3 : 2 + (ruido(i * 4 + n, j, 7) > .66 ? 1 : ruido(i * 4 + n, j, 7) < .25 ? -1 : 0) + (ruido(b >> 3, i * 97 + j * 31 + a, 1) > .88 ? -1 : 0)); }
      if (t.jeito === 'ripa') { const l = y >> 4, off = Math.floor(ruido(l, 3) * 96), n = Math.floor((x + off) / 96), a = (x + off) % 96, b = y & 15; tom(x, y, b === 15 || a === 95 ? 0 : b === 0 ? 3 : 2 + (ruido(n, l, 6) > .62 ? 1 : ruido(n, l, 6) < .28 ? -1 : 0) + (ruido((x + off) >> 4, y, 2) > .87 ? -1 : 0)); if ((a === 3 || a === 92) && (b === 4 || b === 11)) tom(x, y, 0); }
      if (t.jeito === 'azulejo') { const e = (i + j) % 2; tom(x, y, X === 31 || Y === 31 ? 0 : X === 0 || Y === 0 ? 4 : (e ? 1 : 2) + (X + Y > 18 && X + Y < 24 && X > 5 && Y > 5 ? 1 : 0)); }
      if (t.jeito === 'carpete') { const n = ruido(x, y, 3); tom(x, y, (X === 0 || Y === 0) && n > .3 ? 1 : n > .82 ? 3 : n < .16 ? 1 : 2); }
    }
    const S = rgb('#2b1b40'); for (let y = pw; y < pw + 12; y++) for (let x = 0; x < w; x++) if (y < pw + 5 || (x + y) % 2 || y < pw + 8) p.set(y * w + x, S, .24 - (y - pw) * .016);
    for (let y = 0; y < H * 32; y++) for (let k = 0; k < 7; k++) { p.set(y * w + k, S, .16 - k * .02); p.set(y * w + w - 1 - k, S, .22 - k * .025); }
    const dia = HORA(h);
    for (const [tx, tw] of janelas) {
      const X = Math.round(tx * 32), l = tw * 32; p.g(esc(C, .3), X - 2, 12, l + 6, 50); p.cx('#fff3dc', X, 10, l, 48); ceu(p, X + 4, 14, l - 8, 38, h); if (dia === 'noite') { for (let i = 0; i < l / 7; i++) p.g('#fff3dc', X + 6 + Math.floor(ruido(i, 1) * (l - 14)), 16 + Math.floor(ruido(i, 2) * 14)); p.f('#fff3dc', f => f.e(X + l - 13, 21, 4, 4), { sombra: 0 }); } else { const n = (a: number, b: number) => p.f('#ffffff', f => f.e(X + a, b, 6, 2.6).e(X + a + 5, b - 2, 4, 2.6), { raio: 2, sombra: 0 }); n(l * .3, 22); if (l > 70) n(l * .7, 27); }
      predinhos(p, X + 4, 0, l - 8, 52, h, Math.round(tx * 10)); if (neve) for (let i = 0; i < l; i++) p.g('#ffffff', X + 5 + Math.floor(ruido(i, 7) * (l - 10)), 15 + Math.floor(ruido(i, 8) * 36));
      for (let a = 1; a < Math.max(2, Math.round(tw / 1.2)); a++) p.cx('#fff3dc', X + Math.round(l * a / Math.max(2, Math.round(tw / 1.2))) - 2, 14, 4, 38); p.cx('#fff3dc', X, 32, l, 3); p.cx('#f3e3c4', X - 3, 56, l + 6, 5); for (let j = 0; j < 12; j++) p.g('#ffffff', X + 14 - j, 18 + j, 3, 1, .3);
      if (tw < 4 && t.cortina) { p.cx('#8a4b2c', X - 10, 6, l + 20, 3); for (const a of [X - 9, X + l - 7]) p.f(t.cortina, f => f.g([a, 9, a + 16, 9, a + 13, 34, a + 16, 58, a, 58, a + 2, 34]), { tex: x => (x % 5 === 0 ? -1 : x % 5 === 2 ? 1 : 0), raio: 3 }); }
      if (dia !== 'noite') { const L = rgb(dia === 'dia' ? '#fff3c8' : '#ffb070'); for (let y = 0; y < 62; y++) for (let x = 0; x < l - 10; x++) { const q = Math.round(X + 26 + x + y * .5), yy = pw + 14 + y; if (q < w - 6 && yy < H * 32 && Math.abs(x - (l - 10) / 2) > 2 && Math.abs(y - 31) > 2) p.set(yy * w + q, L, dia === 'dia' ? .17 : .2); } }
    }
    for (const [k, x, y] of enf) { p.g(esc(C, .35), Math.round(x * 32) + 1, y + 3, 1, 1); ENFEITES[k]?.(p, Math.round(x * 32), y); }
    return p.tela();
  });
}
/** Texto sem suavização, para combinar com o resto dos pixels. */
export function letreiro(x: CanvasRenderingContext2D, t: string, a: number, b: number, c: string, cabe = 0, tam = 32) {
  const k = canvas(420, 40), y = k.getContext('2d', { willReadFrequently: true })!; y.fillStyle = c; y.font = tam + 'px VT323'; y.textBaseline = 'top'; let f = tam; while (cabe && y.measureText(t).width > cabe && f > 12) y.font = `${--f}px VT323`; if (cabe) a = Math.round(a - y.measureText(t).width / 2); y.fillText(t, 0, Math.round((tam - f) / 2));
  const d = y.getImageData(0, 0, 420, 40); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 100 ? 255 : 0; y.putImageData(d, 0, 0); x.drawImage(k, a, b);
}
const VITRINE = [{ tronco: 'puffer', cabeca: 'bone', pes: 'canoalto' }, { tronco: 'vestidoazul', pescoco: 'cordao', pes: 'salto' }, { tronco: 'couro', fone: 'concha', pernas: 'rasgada' }];
export const PAISES: Record<string, { nome: string; cidade: string; neve: boolean; padaria: string; info: string; auto: string; escola: string; sigla: string; facul: string }> = {
  br: { nome: 'Brasil', cidade: 'Brasil', neve: false, padaria: 'Padaria Osmar', info: 'Info da Esquina', auto: 'Auto Zé', escola: 'Instituto Ada', sigla: 'UFLH', facul: 'Universidade Federal de Localhost' },
  pt: { nome: 'Portugal', cidade: 'Lisboa', neve: false, padaria: 'Pastéis do Tó', info: 'Bué de Bytes', auto: 'Auto Manel', escola: 'Instituto Ada', sigla: 'ULH', facul: 'Universidade de Localhost' },
  ca: { nome: 'Canadá', cidade: 'Toronto', neve: true, padaria: 'Tim Rosquinhas', info: 'Maple Bytes', auto: 'Moose Motors', escola: 'Ada College', sigla: 'LHU', facul: 'Localhost University' },
  de: { nome: 'Alemanha', cidade: 'Berlim', neve: true, padaria: 'Brot & Bug', info: 'Kabel Haus', auto: 'Auto Fritz', escola: 'Ada Schule', sigla: 'ULH', facul: 'Universität Localhost' },
};
/** Parede de tijolo, reboco ou vidro para as fachadas. */
const parede = (p: Px, c: string, x: number, y: number, w: number, h: number, tij = false) => { p.f(c, f => f.r(x, y, w, h), { plano: true, tex: (X, Y) => (tij ? (Y % 6 === 5 || (X + (Math.floor(Y / 6) % 2) * 6) % 12 === 11 ? -1 : ruido(Math.floor((X + (Math.floor(Y / 6) % 2) * 6) / 12), Math.floor(Y / 6)) > .82 ? 1 : 0) : ruido(X >> 2, Y >> 1) > .96 ? -1 : 0) }); p.g(cla(c, .3), x, y, 1, h); for (let i = 0; i < 10; i++) p.g('#2b1b40', x + w - 1 - i, y, 1, h, .24 - i * .02); };
const janela = (p: Px, x: number, y: number, w: number, h: number, acesa: boolean, seed = 0) => { p.cx('#fff3dc', x - 2, y - 2, w + 4, h + 4); p.g(acesa ? '#ffd06a' : '#5f9fb8', x, y, w, h); if (acesa) { p.g('#ffe6a8', x, y, w, h * .4); if (seed % 3 === 0) { p.g('#c9803c', x + w * .5, y + h * .4, 4, h * .6); p.g('#c9803c', x + w * .5 - 1, y + h * .25, 6, 5); } } else { p.g('#8fcbdc', x, y, w, h * .35); for (let j = 0; j < h * .8; j++) p.g('#d8f2f5', x + w * .6 - j * .7, y + 1 + j, 3, 1, .6); } p.g('#fff3dc', x + w / 2 - 1, y, 2, h); p.cx('#e3cfa8', x - 4, y + h + 2, w + 8, 3); };
const vaso = (p: Px, x: number, y: number) => { p.f('#c2603a', f => f.g([x, y, x + 12, y, x + 10, y + 9, x + 2, y + 9])); p.f('#3b9158', f => f.e(x + 6, y - 4, 8, 6), { tex: folhas }); p.g('#e5483f', x + 2, y - 6, 2, 2); p.g('#f4b942', x + 8, y - 4, 2, 2); };
const DIGITOS: Record<string, string> = { 0: '.####.##..####..####..####..####..####..####..##.####.', 1: '..##...###..####....##....##....##....##....##..######', 3: '.####.##..##....##....##..###.....##....####..##.####.', 4: '...##...###..####.##.##.##.##.######...##....##....##.', 8: '.####.##..####..####..##.####.##..####..####..##.####.', r: '............##.######..###....##....##....##....##....', o: '.............####.##..####..####..####..####..##.####.', t: '..##....##..######..##....##....##....##....##.....###' };
/** Número da casa: plaquinha escura com parafusos e luminária, no vão entre a porta e a janela. */
const numero = (p: Px, s: string, x: number, y: number, solto: boolean, aceso: boolean) => {
  if (!solto) { p.cx('#26222e', x, y, 35, 16); for (const [a, b] of [[2, 2], [32, 2], [2, 13], [32, 13]]) p.g('#c5cbd5', x + a, y + b, 1, 1); p.cx('#3b3643', x + 14, y - 8, 7, 4); if (aceso) for (let j = 0; j < 9; j++) p.g('#ffd06a', x + 13 - j, y - 4 + j, 9 + j * 2, 1, .5 - j * .05); }
  [...s].forEach((d, i) => [...DIGITOS[d]].forEach((c, k) => { if (c === '#') { const a = x + (solto ? 0 : 4) + i * 7 + k % 6, b = y + 3 + Math.floor(k / 6); p.g(solto ? '#5a3a2a' : k < 24 ? '#ffffff' : '#d5dae3', a, b, 1, 1); } }));
};
export function moradia(t: number, n: boolean) {
  const c = canvas(232, 164), x = c.getContext('2d')!, k = sprite(230, 162, p => {
    const cor = t < 0 ? '#f0d9a8' : ['#e6a184', '#7fbcb0', '#f0c66e', '#d9d2c8', '#fff3dc'][t], alto = t < 0 ? 74 : [6, 22, 76, 0, 58][t];
    parede(p, cor, 8, alto, 210, 162 - alto, t === 0);
    if (t < 0 || t === 2 || t === 4) { p.f(t === 4 ? '#7a4a6a' : '#c2603a', f => f.g(t === 4 ? [0, alto + 4, 18, alto - 20, 208, alto - 20, 226, alto + 4] : [0, alto + 4, 113, alto - 62, 226, alto + 4]), { tex: (X, Y) => ((Y % 7 === 6 ? -1 : 0) + ((X + (Math.floor(Y / 7) % 2) * 5) % 10 === 0 ? -1 : 0)), raio: 6 }); p.cx('#fff3dc', 0, alto + 4, 227, 4); if (t !== 4) { p.f('#fff3dc', f => f.e(113, alto - 18, 11, 11)); p.f(n ? '#ffd06a' : '#5f9fb8', f => f.e(113, alto - 18, 8, 8), { raio: 3 }); } p.cx('#a84c2c', 168, alto - (t === 4 ? 44 : 56), 16, 28); } else { p.cx(esc(cor, .3), 2, alto - 2, 222, 8); }
    const lin = t < 0 ? 1 : t === 2 || t === 4 ? 1 : 3; for (let j = 0; j < lin; j++) for (let i = 0; i < 4; i++) { const Y = (t < 0 || t === 2 || t === 4 ? alto + 24 : alto + 14 + j * (t === 1 ? 34 : 36)), X = 24 + i * 52; if (Y + 26 > 104 && (i === 1 || i === 2) && lin > 1) continue; if (lin === 1 && (i === 1 || i === 2)) continue; janela(p, X, Y, 28, lin === 1 ? 34 : 22, n && (lin === 1 || (i + j * 2) % 3 > 0), i + j); if ((i * 2 + j) % 3 === 0 && t < 3) vaso(p, X + 8, Y + (lin === 1 ? 32 : 20)); if ((i + j) % 4 === 2 && t === 0) { p.cx('#e9e4d8', X + 6, Y + 14, 20, 12); p.f('#8d94a3', f => f.e(X + 16, Y + 20, 4, 4)); } }
    if (t === 3) for (let j = 0; j < 3; j++) p.g('#8fcbdc', 9, alto + 44 + j * 36, 200, 2, .6); if (t === 4) for (let i = 0; i < 6; i++) p.cx('#f0e6d2', 14 + i * 38, alto + 8, 10, 162 - alto - 8, X => (X % 3 === 0 ? -1 : 0));
    p.cx('#6d3b27', 92, 106, 44, 56, madeira); p.cx('#a55f38', 97, 111, 34, 51, madeira); p.cx('#8a4b2c', 101, 116, 11, 18); p.cx('#8a4b2c', 116, 116, 11, 18); p.f('#f4c542', f => f.e(127, 139, 2, 2)); p.f('#d8433b', f => f.g([84, 98, 144, 98, 150, 107, 78, 107]), { tex: X => (X % 12 < 6 ? 0 : 3) }); p.g('#c2b5a3', 88, 159, 52, 3); numero(p, t < 0 ? '3000' : ['3000', '3001', '8080', '0443', 'root'][t], 139, 119, t === 4, n); vaso(p, 68, 152); if (t < 0) { vaso(p, 28, 152); vaso(p, 190, 152); }
  }); x.drawImage(k, 0, 0); return c;
}
function comercio(w: number, cc: string, toldo: string, nome: string, tipo: number, n: boolean) {
  const c = canvas(w + 12, 146), x = c.getContext('2d')!, vw = w - 78, k = sprite(w + 8, 142, p => {
    parede(p, cc, 4, 6, w, 136, tipo === 0); p.cx(esc(cc, .35), 0, 0, w + 8, 8); p.cx(TINTA, 6, 12, w - 4, 38); for (let i = 0; i < w - 8; i += 8) p.g(n ? '#ffd76a' : '#6b5268', 9 + i, 14, 2, 1); for (let i = 0; i < w - 8; i += 8) p.g(n ? '#ffd76a' : '#6b5268', 9 + i, 47, 2, 1);
    p.cx('#fff3dc', 12, 78, vw + 4, 48); p.g(n ? '#ffe0a0' : '#8fcbdc', 14, 80, vw, 44); p.g(n ? '#fff0c8' : '#c8e8ee', 14, 80, vw, 12); p.cx('#6d3b27', w - 56, 76, 40, 66, madeira); p.g(n ? '#ffe0a0' : '#7fb8c9', w - 51, 81, 30, 58); p.g('#6d3b27', w - 51, 110, 30, 2); p.g('#d8f2f5', w - 46, 84, 3, 22, .7); p.f('#f4c542', f => f.r(w - 25, 112, 2, 8)); p.cx('#fff8ea', w - 43, 92, 15, 9); p.g('#2f9e5a', w - 41, 95, 11, 1); p.g('#2f9e5a', w - 41, 97, 8, 1);
    if (tipo === 0) { p.cx('#8a4b2c', 14, 110, vw, 3); for (let i = 0; i < vw / 15 - 1; i++) { p.f('#d08c3c', f => f.e(23 + i * 15, 106, 6, 4), { raio: 3 }); p.g('#f0c070', 20 + i * 15, 104, 1, 3); p.g('#f0c070', 24 + i * 15, 104, 1, 3); p.f(['#e8b45c', '#c9803c', '#f3d2a8'][i % 3], f => f.e(22 + i * 15, 120, 5, 3)); } }
    if (tipo === 1) { p.cx('#3b3643', 20, 86, 40, 26); p.g('#1b4f9c', 22, 88, 36, 21); p.g('#fff3dc', 25, 91, 16, 2); p.g('#7fe3c8', 25, 96, 24, 1); p.g('#7fe3c8', 25, 99, 18, 1); p.f('#3b3643', f => f.r(36, 112, 8, 4).r(30, 116, 20, 2)); p.cx('#2a2632', 68, 90, 18, 30); p.f('#2fc0a8', f => f.e(77, 99, 5, 5)); p.f('#d8578a', f => f.e(77, 111, 5, 5)); p.f('#e5483f', f => f.c(94, 108, 26, 9, 2)); }
    if (tipo === 4) { p.g(n ? '#fff6e0' : '#dff1f3', 14, 80, vw, 44); for (let i = 0; i < 3; i++) { p.cx('#c9995e', 20 + i * 38, 112, 32, 4, madeira); p.cx('#d7dbe2', 24 + i * 38, 95, 24, 15); p.g(['#3d9fe0', '#d8578a', '#2fc0a8'][i], 26 + i * 38, 97, 20, 11); p.g('#c5cbd5', 22 + i * 38, 110, 28, 2); } }
    p.f(toldo, f => f.g([2, 52, w + 6, 52, w + 8, 70, 0, 70]), { raio: 3, tex: X => (X % 20 < 10 ? 0 : 3) }); for (let i = 0; i < w / 10; i++) p.f(i % 2 ? '#fff3dc' : toldo, f => f.e(5 + i * 10, 70, 5, 4), { raio: 2, sombra: .2 });
  }); x.drawImage(k, 0, 0); letreiro(x, nome, w / 2 + 4, 16, '#fff3dc', w - 14);
  if (tipo === 2) { const v = carro(3); x.drawImage(v, 0, 0, v.width, v.height, 18, 78, v.width, v.height); } if (tipo === 3) VITRINE.forEach((v, i) => x.drawImage(pessoa({ pele: i + 1, cabelo: [17, 18, 16][i], cor: i, camisa: 5, oculos: false, cilios: i === 1, corpo: i === 1 ? 1 : 0, veste: v }, 'baixo', 0), 0, 0, 34, 47, 18 + i * 38, 78, 34, 47)); return c;
}
/** A loja da WeMelon: vidro, madeira clara e uma melancia mordida. */
function melon(n: boolean) {
  const c = canvas(200, 146), x = c.getContext('2d')!; x.drawImage(sprite(196, 142, p => { p.cx('#e9ecef', 0, 0, 196, 142); p.g(n ? '#fff3d6' : '#cfe6ec', 6, 40, 184, 98); for (let i = 0; i < 5; i++) p.cx('#c5cbd5', 6 + i * 45, 40, 4, 100); for (let j = 0; j < 90; j++) { p.g('#ffffff', 50 - j * .5, 42 + j, 6, 1, .4); p.g('#ffffff', 140 - j * .5, 42 + j, 9, 1, .4); } for (let i = 0; i < 2; i++) { p.cx('#c9995e', 16 + i * 46, 112, 34, 5, madeira); p.g('#8a5a34', 18 + i * 46, 117, 3, 20); p.g('#8a5a34', 45 + i * 46, 117, 3, 20); p.cx('#d7dbe2', 20 + i * 46, 98, 18, 12); p.g(['#d8578a', '#3d9fe0'][i], 22 + i * 46, 100, 14, 8); p.f('#2f2b36', f => f.c(41 + i * 46, 101, 6, 10, 1)); }
    p.f('#3b9158', f => f.e(44, 13, 22, 22).r(10, -20, 80, 33, 0), { raio: 1, sombra: 0 }); p.f('#f3f7e8', f => f.e(44, 13, 19, 19).r(10, -20, 80, 33, 0), { raio: 1, sombra: 0 }); p.f('#e5485a', f => f.e(44, 13, 17, 17).r(10, -20, 80, 33, 0), { raio: 6, sombra: 0 }); for (const [a, b] of [[36, 17], [44, 22], [50, 16]]) p.g(TINTA, a, b, 2, 3); p.f('#e9ecef', f => f.e(61, 12, 6, 6), { plano: true, sombra: 0 });
    p.cx('#8d94a3', 140, 62, 34, 78); p.g(n ? '#fff9e8' : '#e0f0f3', 143, 65, 28, 73); p.g('#8d94a3', 156, 65, 2, 73); }), 0, 0); letreiro(x, 'WeMelon', 126, 6, '#4b4654', 110, 32); return c;
}
function instituto(n: boolean, nome: string) {
  const c = canvas(300, 164), x = c.getContext('2d')!; x.drawImage(sprite(296, 160, p => { parede(p, '#b9614a', 4, 38, 288, 122, true); p.cx('#f0e6d2', 0, 32, 296, 8); p.f('#e9dcc4', f => f.g([84, 34, 148, 0, 212, 34]), { raio: 4 }); p.f('#8a4b2c', f => f.e(148, 21, 10, 10)); p.f('#fff8ea', f => f.e(148, 21, 8, 8), { raio: 2 }); p.g(TINTA, 148, 15, 1, 7); p.g(TINTA, 148, 21, 5, 1);
    for (const X of [18, 56, 226, 262]) for (const Y of [54, 106]) janela(p, X, Y, 20, 30, n && (X + Y) % 4 < 2, X); parede(p, '#e9dcc4', 90, 40, 116, 120); for (const X of [94, 118, 170, 194]) p.cx('#fff3dc', X, 72, 9, 88, a => (a % 3 === 0 ? -1 : 0)); p.cx('#2c5e4a', 96, 44, 104, 24); p.cx('#6d3b27', 130, 90, 38, 70, madeira); p.g(n ? '#ffe0a0' : '#7fb8c9', 134, 95, 13, 62); p.g(n ? '#ffe0a0' : '#7fb8c9', 151, 95, 13, 62); p.g('#d8f2f5', 137, 98, 3, 26, .7); p.g('#d8f2f5', 154, 98, 3, 26, .7); p.cx('#c2b5a3', 112, 156, 74, 4); for (const X of [10, 210, 250]) p.f('#3f9653', f => f.e(X + 14, 154, 17, 8), { tex: folhas }); }), 0, 0); letreiro(x, nome, 149, 44, '#fff3dc', 98, 24); return c;
}
/** Céu, calçada de pedra portuguesa, asfalto e praça, para qualquer rua. */
function cenario(s: State, blocos: number, faixas: number[], bueiros: number[]) {
  const pais = PAISES[s.pais || 'br'], noite = HORA(s.h) === 'noite', nv = pais.neve, W = blocos * 32, H = 15 * 32, p = new Px(W, H); ceu(p, 0, 0, W, 166, s.h); predinhos(p, 0, 0, W, 162, s.h, 5); { const c = HORA(s.h) === 'noite' ? '#1b2350' : HORA(s.h) === 'tarde' ? '#c97a78' : '#8fb7cc'; for (let i = 0, a = 0; a < W; i++) { const l = 34 + Math.floor(ruido(i, 41) * 34), h = 52 + Math.floor(ruido(i, 42) * 74), k = i % 2 ? c : cla(c, .1); p.g(k, a, 162 - h, l - 2, h); p.g(cla(k, .2), a, 162 - h, l - 2, 2); p.g(esc(k, .14), a + l - 9, 162 - h, 7, h); for (let y = 8; y < h - 4; y += 9) for (let q = 5; q < l - 12; q += 8) p.g(noite ? (ruido(a + q, y) > .45 ? '#f4c95e' : esc(k, .2)) : cla(k, .35), a + q, 162 - h + y, 4, 5); if (i % 3 === 0) { p.g(k, a + 8, 162 - h - 9, 8, 9); p.g(k, a + 11, 162 - h - 17, 1, 8); } a += l; } }
  if (!noite) for (let i = 0; i < W / 206; i++) { const X = 60 + i * 210, Y = 14 + Math.floor(ruido(i, 9) * 26); p.g('#ffffff', X, Y + 6, 46, 5, .85); p.g('#ffffff', X + 8, Y + 2, 26, 6, .85); p.g('#ffffff', X + 16, Y - 1, 12, 5, .85); } else for (let i = 0; i < W / 12; i++) p.g('#fff3dc', Math.floor(ruido(i, 1) * W), Math.floor(ruido(i, 2) * 60));
  const K = (c: string) => [esc(c, .3), esc(c, .14), c, cla(c, .14), cla(c, .3)].map(rgb), cal = K(nv ? '#dfe5ec' : '#d9cfbf'), asf = K('#5c5866'), gr = K(nv ? '#e6edf3' : '#69ad5c'), cam = K(nv ? '#cfd3d6' : '#dcc9a4');
  for (let y = 160; y < 222; y++) for (let x = 0; x < W; x++) { const o = Math.sin(x / 10.2) * 5, b = (((y + o) / 10) % 2 + 2) % 2 < 1; p.set(y * W + x, y > 217 ? cal[0] : y === 216 || y === 217 ? cal[4] : cal[Math.max(0, (b ? 3 : 1) + (ruido(x >> 1, y >> 1, 4) > .86 ? -1 : 0))]); }
  for (let y = 222; y < 320; y++) for (let x = 0; x < W; x++) { const n = ruido(x, y, 6); p.set(y * W + x, asf[y > 316 ? 0 : y < 226 ? 1 : n > .93 ? 3 : n < .1 ? 1 : 2]); } for (let i = 0; i < W / 64; i++) p.g('#f4d9a8', i * 64 + 8, 269, 34, 4, .92); for (const X of faixas) for (let i = 0; i < 6; i++) p.g('#f3ead8', X - 48 + i * 18, 229, 11, 84, .9); for (const X of bueiros) { p.f('#4b4756', f => f.e(X, 296, 11, 6)); p.g('#6d687a', X - 6, 295, 12, 1); }
  for (let y = 316; y < 322; y++) for (let x = 0; x < W; x++) p.set(y * W + x, cal[y > 319 ? 0 : 3]);
  const trilha = (x: number, y: number) => (y > 380 + Math.sin(x / 40) * 3 && y < 424 + Math.sin(x / 33) * 3 && x > 110 && x < W - 60) || faixas.some((X, i) => Math.abs(x - X) < (i ? 44 : 48) + Math.sin(y / 9) * 2);
  for (let y = 322; y < H; y++) for (let x = 0; x < W; x++) { const n = ruido(x, y, 11), t = trilha(x, y); if (t) p.set(y * W + x, cam[!trilha(x, y - 2) ? 1 : n > .92 ? 3 : n < .08 ? 1 : 2]); else { const m = Math.sin(x / 31 + Math.sin(y / 17) * 1.7) + Math.sin(y / 13 - x / 57) + (n - .5) * .7; p.set(y * W + x, gr[(m > .95 ? 3 : m < -1 ? 1 : 2) + (n > .96 ? 1 : n < .05 ? -1 : 0)]); } }
  for (let i = 0; i < W / 4.4; i++) { const x = Math.floor(ruido(i, 21) * (W - 8)), y = 328 + Math.floor(ruido(i, 22) * (H - 334)); if (trilha(x, y) || trilha(x + 6, y)) continue; const c = nv ? '#a9c0b4' : '#4a8f45'; p.g(c, x, y, 1, 3); p.g(c, x + 2, y - 1, 1, 4); p.g(cla(c, .3), x + 4, y, 1, 3); if (i % 9 === 0 && !nv) { const f = ['#fff3dc', '#e5483f', '#f4b942', '#d8578a'][i % 4]; p.g(f, x + 1, y - 4, 3, 1); p.g(f, x + 2, y - 5, 1, 3); p.g('#f4b942', x + 2, y - 4); } }
  return p;
}
/** Rua: prédios, calçada de pedra portuguesa, asfalto e praça. 72x15 blocos. */
export const LRUA = 72;
export function rua(s: State) {
  const pais = PAISES[s.pais || 'br'], noite = HORA(s.h) === 'noite', nv = pais.neve;
  return guarda('r' + [s.casa, HORA(s.h), s.pais].join('|'), () => {
    const p = cenario(s, LRUA, [520, 1690, 2110], [330, 900, 1430]);
    const c = p.tela(), x = c.getContext('2d')!; x.drawImage(moradia(s.casa, noite), -2, 0);
    x.drawImage(comercio(184, '#f4d9a8', '#e5483f', pais.padaria, 0, noite), 266, 18); x.drawImage(comercio(212, '#8fb7d8', '#2f6fb0', pais.info, 1, noite), 486, 18); x.drawImage(comercio(236, '#e9e4d8', '#2f9e8f', pais.auto, 2, noite), 746, 18); x.drawImage(comercio(208, '#4a4266', '#c23a6d', 'Drip.js', 3, noite), 1034, 18); x.drawImage(melon(noite), 1290, 18); x.drawImage(instituto(noite, pais.escola), 1530, 0); x.drawImage(portico(noite, pais.sigla), 1880, 2);
    if (nv) { x.fillStyle = '#ffffff'; for (const [a, b, l] of [[266, 17, 194], [486, 17, 222], [746, 17, 246], [1034, 17, 218], [1290, 17, 200], [1530, 32, 300], [2006, 14, 126]]) for (let i = 0; i < l; i++) x.fillRect(a + i, b, 1, 4 + Math.round(ruido(i >> 2, a) * 4)); }
    return c;
  });
}
/** O Centro: um prédio para cada empresa, com a recepção aberta em horário comercial. */
export interface Lote { e: string; /** Posição na lista de empresas da cidade. -1 é a sede de quem joga. */ i: number; x: number; w: number; porta: number }
const minhaFachada = (s: State): Firma => { const C = CORES[s.firma!.cor] || CORES[0]; return { traje: 'livre', cor: s.firma!.sede > 1 ? mix(C.c, '#dfe8f2', .45) : C.parede, placa: C.c, jeito: s.firma!.sede > 1 ? 'vidro' : 'tijolo', ramo: '', oi: '' }; };
export function lotes(s: State): { W: number; l: Lote[] } { let x = 34; const l = doCentro(s).map((e, i) => ({ e, i })); if (s.firma?.sede) l.splice(Math.floor(l.length / 2), 0, { e: s.empresa, i: -1 }); const m = l.map(({ e, i }) => { const w = LARG[(i < 0 ? minhaFachada(s) : FIRMAS[e]).jeito], o = { e, i, x, w, porta: Math.floor((x + w / 2) / 32) }; x += w + 18; return o; }); return { W: Math.ceil((x + 20) / 32), l: m }; }
const LARG: Record<Firma['jeito'], number> = { vidro: 186, tijolo: 200, coluna: 232, hospital: 236, colegio: 230, galpao: 214 };
/** Cada prédio é desenhado com a porta no meio e o nome bem grande em cima dela. */
function predio(e: string, n: boolean, F: Firma) {
  const w = LARG[F.jeito], m = w / 2, c = canvas(w + 6, 166), x = c.getContext('2d')!, ac = (i: number, j: number) => n && ruido(i, j, Math.floor(hash(e) * 50)) > .42;
  x.drawImage(sprite(w + 4, 162, p => {
    const porta = (cor: string, larg = 46) => { p.cx(cor, m - larg / 2, 112, larg, 48); p.g(n ? '#ffe0a0' : '#8fcbdc', m - larg / 2 + 4, 116, larg / 2 - 6, 42); p.g(n ? '#ffe0a0' : '#8fcbdc', m + 2, 116, larg / 2 - 6, 42); p.g('#d8f2f5', m - larg / 2 + 7, 119, 3, 22, .7); p.g('#d8f2f5', m + 5, 119, 3, 22, .7); p.f('#f4c542', f => f.r(m - 6, 134, 2, 9).r(m + 4, 134, 2, 9)); p.cx('#c2b5a3', m - larg / 2 - 9, 157, larg + 18, 4); };
    const placa = (y = 84) => { p.cx(F.placa, 14, y, w - 28, 24); }, vidro = (X: number, Y: number, l: number, h: number, a: boolean) => { p.g(a ? '#ffd98a' : '#7fb8cf', X, Y, l, h); p.g(a ? '#fff0c4' : '#b9e0ea', X, Y, l, Math.ceil(h * .3)); if (!a) for (let k = 0; k < h - 2; k++) p.g('#e4f5f7', X + l * .7 - k * .6, Y + 1 + k, 2, 1, .55); };
    if (F.jeito === 'vidro') {
      p.cx('#5b5666', 30, 4, 34, 12); p.g('#8d8779', 34, 0, 2, 6); p.g('#e5483f', 34, 0, 2, 2); p.cx(esc(F.cor, .25), 4, 14, w - 8, 8); p.f(F.cor, f => f.r(8, 22, w - 16, 138), { plano: true });
      for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) vidro(13 + i * ((w - 26) / 7), 26 + j * 19, (w - 26) / 7 - 4, 15, ac(i, j)); for (let i = 0; i < 2; i++) { p.cx('#fff3dc', i ? m + 34 : 16, 116, m - 50, 34); vidro(i ? m + 36 : 18, 118, m - 54, 30, n); vaso(p, i ? w - 32 : 22, 140); }
    } else if (F.jeito === 'tijolo') {
      p.cx(esc(F.cor, .35), 2, 10, w, 9); parede(p, F.cor, 6, 18, w - 8, 142, true); for (let i = 0; i < 5; i++) for (const Y of [28, 56]) janela(p, 17 + i * 36, Y, 22, 20, ac(i, Y), i + Y); for (let i = 0; i < 2; i++) janela(p, i ? w - 58 : 18, 118, 38, 28, n, i);
      p.cx('#6b6272', w - 60, 0, 22, 12); p.g('#4b4654', w - 56, 3, 14, 2); p.g('#4b4654', w - 56, 7, 14, 2);
    } else if (F.jeito === 'coluna') {
      p.f(cla(F.cor, .2), f => f.g([4, 34, m, 2, w - 2, 34]), { raio: 4 }); p.f(F.placa, f => f.e(m, 22, 9, 9)); p.f('#f4c542', f => f.e(m, 22, 6, 6)); p.g(TINTA, m - 1, 18, 2, 8); p.cx(F.cor, 0, 32, w, 8); parede(p, F.cor, 8, 40, w - 16, 120); for (let i = 0; i < 4; i++) janela(p, 24 + i * 52, 50, 26, 24, ac(i, 1), i); for (const X of [12, 46, w - 58, w - 24]) { p.cx('#fff8ea', X, 110, 13, 48, a => (a % 4 === 0 ? -1 : 0)); p.cx('#fff3dc', X - 3, 108, 19, 5); p.cx('#fff3dc', X - 3, 155, 19, 5); }
    } else if (F.jeito === 'hospital') {
      p.cx('#c5cbd5', 2, 24, w, 8); parede(p, F.cor, 6, 32, w - 8, 128); p.cx('#fff8ea', m - 22, 0, 44, 34); p.f('#e5483f', f => f.r(m - 4, 5, 9, 25).r(m - 12, 13, 25, 9)); for (let i = 0; i < 6; i++) if (i !== 2 && i !== 3) janela(p, 18 + i * 35, 44, 22, 26, ac(i, 2), i); p.g('#2f8f86', 6, 78, w - 8, 3); for (let i = 0; i < 2; i++) janela(p, i ? w - 72 : 20, 120, 50, 24, n, i + 1); p.f('#e5483f', f => f.g([m - 40, 108, m + 40, 108, m + 46, 116, m - 46, 116]), { raio: 2 });
    } else if (F.jeito === 'colegio') {
      p.f('#a8452f', f => f.g([0, 40, 22, 14, w - 22, 14, w, 40]), { raio: 3, tex: (X, Y) => (Y % 6 === 0 ? -1 : 0) }); parede(p, F.cor, 8, 40, w - 14, 120); p.cx('#fff8ea', m - 14, 2, 28, 28); p.f('#8a4b2c', f => f.e(m, 16, 10, 10)); p.f('#fff8ea', f => f.e(m, 16, 8, 8)); p.g(TINTA, m, 10, 1, 7); p.g(TINTA, m, 16, 5, 1); for (let i = 0; i < 5; i++) janela(p, 20 + i * 42, 50, 24, 24, ac(i, 3), i); for (let i = 0; i < 2; i++) { const X = i ? w - 74 : 22; p.cx('#c9995e', X, 116, 50, 32); p.g('#2c5e4a', X + 3, 119, 44, 26); for (let k = 0; k < 3; k++) p.g('#e9f2e6', X + 8, 124 + k * 6, 26 + k * 5, 1); }
    } else {
      p.f(esc(F.cor, .25), f => f.g([2, 34, 2, 22, 36, 6, 36, 22, 72, 6, 72, 22, 108, 6, 108, 22, 144, 6, 144, 22, 180, 6, 180, 22, w, 22, w, 34]), { raio: 3 }); parede(p, F.cor, 4, 32, w - 6, 128); for (let X = 10; X < w - 8; X += 8) p.g(esc(F.cor, .12), X, 34, 1, 124); for (let i = 0; i < 4; i++) { p.cx('#fff3dc', 16 + i * 48, 44, 38, 30); vidro(18 + i * 48, 46, 34, 26, ac(i, 4)); } for (let i = 0; i < 2; i++) { const X = i ? w - 72 : 18; p.cx('#8d8779', X, 116, 52, 42); for (let k = 0; k < 6; k++) p.g('#b5ae9e', X + 3, 119 + k * 6, 46, 3); }
    }
    placa(); porta(F.jeito === 'coluna' || F.jeito === 'colegio' ? '#6d3b27' : '#4b4654');
  }), 0, 0); letreiro(x, e, m + 1, 85, ['#fff3dc', '#f4c542', '#f0c23c'].includes(F.placa) ? '#c2262d' : '#fff3dc', w - 40, 26); return c;
}
export function centro(s: State) {
  return guarda('c' + [HORA(s.h), s.pais, s.firma?.sede ? s.empresa + s.firma.sede + s.firma.cor : ''].join('|'), () => {
    const { W, l } = lotes(s), n = HORA(s.h) === 'noite', p = cenario(s, W, [Math.round(W * 7), Math.round(W * 23)], [W * 4, W * 15, W * 27]), c = p.tela(), x = c.getContext('2d')!; for (const o of l) x.drawImage(predio(o.e, n, o.i < 0 ? minhaFachada(s) : FIRMAS[o.e]), o.x, 2);
    if (PAISES[s.pais || 'br'].neve) { x.fillStyle = '#ffffff'; for (const o of l) for (let i = 0; i < o.w; i++) x.fillRect(o.x + i, 162, 1, 2 + Math.round(ruido(i >> 2, o.x) * 3)); } return c;
  });
}
export function escuro() { return guarda('escuro', () => { const p = new Px(128, 96); p.g('#33203f', 0, 0, 128, 96); for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) { const c = ['#3d2849', '#412b4e', '#392545'][Math.floor(ruido(i % 4, j) * 3)]; p.g(c, i * 32 - (j % 2) * 16, j * 16, 30, 14); p.g(cla(c, .06), i * 32 - (j % 2) * 16, j * 16, 30, 1); } return p.tela(); }); }
export function brilho(cor: string) { const c = canvas(192, 192), x = c.getContext('2d')!; for (let r = 96; r > 0; r -= 10) { x.globalAlpha = .085; x.fillStyle = cor; for (let y = -r; y < r; y += 2) { const w = Math.round(Math.sqrt(r * r - y * y) / 2) * 2; x.fillRect(96 - w, 96 + y, w * 2, 2); } } return c; }
/** Sombra macia no chão, debaixo de móveis e gente. */
export function sombra(w: number, h: number) { return guarda('s' + w + ',' + h, () => { const p = new Px(w, h), T = rgb('#2b1b40'); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = ((x - w / 2 + .5) / (w / 2)) ** 2 + ((y - h / 2 + .5) / (h / 2)) ** 2; if (d <= .72 || (d <= 1 && (x + y) % 2)) p.set(y * w + x, T, .3); } return p.tela(); }); }

let fundoCapa: HTMLCanvasElement | null = null, chaveCapa = '';
/** Abertura: fachada do prédio de madrugada, com uma única janela acordada. */
export function capa(w: number, h: number, t: number) {
  const cx = Math.round(w / 2), bw = Math.min(380, w - 40), bx = Math.round(cx - bw / 2), by = Math.round(h * .47), cols = Math.max(3, Math.floor(bw / 76)), cw = bw / cols, meio = Math.floor(cols / 2), jx = Math.round(bx + meio * cw + (cw - 68) / 2), jy = by + 26;
  if (chaveCapa !== w + 'x' + h) {
    chaveCapa = w + 'x' + h; const p = new Px(w, h), F = ['#141b45', '#1f2a5c', '#33387a', '#5b4a96', '#9a5f98', '#dc8088', '#f5ae84'].map(rgb);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = Math.min(5.99, y / h * 7.4), k = Math.floor(v), f = v - k, d = ((x % 2) * 2 + (y % 2) + ((x >> 1) % 2) * .5) / 4.2; p.set(y * w + x, F[Math.min(6, k + (f > d ? 1 : 0))]); }
    for (let i = 0; i < 130; i++) p.g(i % 4 ? '#8f9ad0' : '#fff3dc', Math.floor(ruido(i, 1) * w), Math.floor(ruido(i, 2) * h * .5)); p.f('#fff3dc', f => f.e(w - 52, 46, 17, 17), { raio: 9, sombra: 0 }); p.f('#e3d5c4', f => f.e(w - 58, 41, 3, 3).e(w - 46, 52, 4, 3).e(w - 50, 38, 2, 2), { sombra: 0 });
    for (let l = 0; l < 2; l++) for (let i = 0, a = -10; a < w; i++) { const n = 34 + Math.floor(ruido(i, l + 3) * 30), hh = Math.floor(h * (l ? .16 : .3) + ruido(i, l + 5) * h * .2), c = l ? '#4a3c74' : '#6d5590'; p.g(c, a, h - hh, n - 2, hh); p.g(cla(c, .18), a, h - hh, n - 2, 1); p.g(esc(c, .18), a + n - 9, h - hh, 7, hh); for (let y = 8; y < hh; y += 11) for (let q = 5; q < n - 12; q += 9) if (ruido(a + q, y, l) > .7) p.g(ruido(q, y) > .5 ? '#f4b97a' : '#ffd98a', a + q, h - hh + y, 4, 6); a += n; }
    const P = '#cf6f57'; p.f('#3d7fd1', f => f.r(bx + 28, by - 34, 46, 30), { raio: 6 }); p.f('#2c5e9e', f => f.r(bx + 24, by - 38, 54, 6), { raio: 2 }); p.g('#8d8779', bx + 32, by - 6, 5, 8); p.g('#8d8779', bx + 66, by - 6, 5, 8); p.g('#3b3643', bx + bw - 56, by - 52, 2, 52); p.g('#3b3643', bx + bw - 70, by - 48, 28, 2); p.g('#3b3643', bx + bw - 66, by - 40, 20, 2); p.g('#e5483f', bx + bw - 57, by - 54, 4, 3);
    p.f(P, f => f.r(bx, by, bw, h - by), { plano: true, tex: (x, y) => (y % 6 === 5 || (x + (Math.floor(y / 6) % 2) * 6) % 12 === 11 ? -1 : ruido(Math.floor((x + (Math.floor(y / 6) % 2) * 6) / 12), Math.floor(y / 6)) > .84 ? 1 : 0) }); for (let i = 0; i < 24; i++) p.g('#2b1b40', bx + bw - 1 - i, by, 1, h, .3 - i * .012); p.cx('#f3d2a8', bx - 6, by - 2, bw + 12, 10); p.g(esc(P, .4), bx, by + 8, bw, 3);
    for (let j = 0; by + 26 + j * 74 < h; j++) for (let i = 0; i < cols; i++) { if (j === 0 && i === meio) continue; const X = Math.round(bx + i * cw + (cw - 44) / 2), Y = by + 26 + j * 74, ac = (i * 5 + j * 7) % 6 === 0; p.cx('#f3d2a8', X - 4, Y - 4, 52, 46); p.g(ac ? '#ffc877' : '#2f2f62', X, Y, 44, 38); if (ac) { p.g('#ffe0a0', X, Y, 44, 12); p.f('#e5984f', f => f.g([X, Y, X + 16, Y, X + 11, Y + 38, X, Y + 38]), { tex: a => (a % 4 === 0 ? -1 : 0) }); } else { p.g('#454687', X, Y, 44, 12); for (let k = 0; k < 24; k++) p.g('#6a6bb0', X + 26 - k * .6, Y + 4 + k, 4, 1, .7); } p.g('#f3d2a8', X + 20, Y, 4, 38); p.cx('#e0b98a', X - 8, Y + 42, 60, 5); if ((i + j * 2) % 5 === 1) { p.cx('#e9e4d8', X + 4, Y + 26, 30, 19); p.f('#8d8779', f => f.e(X + 14, Y + 35, 6, 6)); p.f('#5b5666', f => f.e(X + 14, Y + 35, 4, 4)); } if ((i * 2 + j) % 5 === 2) { vaso(p, X + 4, Y + 34); vaso(p, X + 24, Y + 34); } }
    p.f('#2a1f3a', f => f.r(24, Math.round(h * .58), 9, h), { raio: 3 }); p.g('#2a1f3a', 4, Math.round(h * .64), 52, 5); p.g('#2a1f3a', 4, Math.round(h * .7), 52, 5); p.g('#2a1f3a', 40, Math.round(h * .71), 14, 26); const T = Math.max(300, w * .55); for (let k = 0; k < 3; k++) for (let i = 0; i < w; i++) { const q = ((i + T - 30) % T) / T; p.g('#2a1f3a', i, Math.round(h * .645 + k * 9 + 36 * (4 * q * (1 - q))), 1, 2); }
    fundoCapa = p.tela();
  }
  const c = canvas(w, h), x = c.getContext('2d')!; x.drawImage(fundoCapa!, 0, 0); for (let i = 0; i < 14; i++) if ((i + t) % 5 === 0) { x.fillStyle = '#141b45'; x.fillRect(Math.floor(ruido(i * 9, 1) * w), Math.floor(ruido(i * 9, 2) * h * .5), 1, 1); }
  x.drawImage(sprite(76, 52, p => { p.cx('#fff3dc', 0, 0, 76, 52); p.g(t % 2 ? '#ffd98a' : '#ffd07a', 4, 4, 68, 42); p.g('#fff0c4', 4, 4, 68, 9); p.cx('#c9718f', 8, 8, 13, 16); p.g('#f4b942', 11, 11, 7, 7); p.cx('#3b3643', 40, 17, 26, 18); p.g('#0f3340', 42, 19, 22, 14); for (let k = 0; k < 4; k++) p.g(['#7fe3c8', '#f4b942', '#f08a7a', '#9fc4ff'][k], 44 + (k % 2) * 3, 21 + k * 3, 6 + ((k * 5 + t * 3) % 11), 1); p.cx('#8a4b2c', 4, 37, 68, 9, madeira); p.f('#3b3643', f => f.r(42, 35, 22, 2)); p.g('#f4f0e6', 32, 31, 5, 6); }, false), jx - 4, jy - 4);
  const eu = pessoa({ pele: 1, cabelo: 17, cor: 0, camisa: 0, oculos: false, veste: { fone: 'concha' } }, 'lado', 0); x.drawImage(eu, 0, 0, 34, 34, jx + 6, jy + 5 + (t % 4 === 0 ? 1 : 0), 34, 34); x.fillStyle = '#8a4b2c'; x.fillRect(jx, jy + 38, 68, 4); x.fillStyle = '#fff3dc'; x.fillRect(jx - 4, jy + 42, 76, 6); x.drawImage(bicho({ tipo: 'gato', nome: '', cor: 0 }, t % 6 < 3 ? 0 : 3), jx + 74, jy + 18 + (t % 6 < 3 ? 0 : 3)); return c;
}
/** Ícones do celular. */
const icones: Record<string, (p: Px) => void> = {
  zap: p => { p.f('#fff3dc', f => f.c(3, 4, 26, 19, 6).g([7, 20, 16, 21, 6, 29])); for (const x of [10, 16, 22]) p.f('#2f9e8f', f => f.e(x, 13.4, 2.2, 2.2), { sombra: 0 }); },
  tuto: p => { p.f('#fff3dc', f => f.c(2, 6, 28, 20, 4)); p.f('#e5483f', f => f.g([12, 10, 23, 16, 12, 22])); p.g('#f4b942', 5, 23, 14, 1); },
  social: p => { p.f('#fff3dc', f => f.c(3, 4, 26, 18, 4).g([8, 20, 16, 20, 8, 28])); p.f('#e5483f', f => f.e(12.4, 11, 3.6, 3.6).e(19.4, 11, 3.6, 3.6).g([9, 12, 23, 12, 16, 20])); },
  loja: p => { p.f('#fff3dc', f => f.g([5, 10, 27, 10, 29, 29, 3, 29])); p.f(TINTA, f => f.e(16, 10, 6, 7).e(16, 10, 4, 5, 0).r(0, 11, 32, 20, 0), { plano: true }); p.f('#f4b942', f => f.r(4, 19, 24, 5)); },
  garagem: p => { p.f('#e5483f', f => f.g([7, 14, 11, 6, 21, 6, 25, 14])); p.f('#8fd0e4', f => f.g([10, 13, 12, 8, 20, 8, 22, 13]), { sombra: 0 }); p.f('#e5483f', f => f.c(3, 13, 26, 11, 2)); p.f('#f7e08a', f => f.e(7, 18, 2.4, 2.4).e(25, 18, 2.4, 2.4)); p.g(TINTA, 11, 18, 10, 2); p.f(TINTA, f => f.r(5, 23, 5, 5).r(22, 23, 5, 5)); },
  casas: p => { p.f('#fff3dc', f => f.r(6, 14, 20, 15)); p.f('#c2603a', f => f.g([1, 16, 16, 3, 31, 16])); p.f('#8a4b2c', f => f.r(13, 20, 6, 9)); p.f('#8fd0e4', f => f.r(8, 18, 4, 4).r(21, 18, 4, 4)); },
  amor: p => p.f('#fff3dc', f => f.e(10, 11, 7, 7).e(21, 11, 7, 7).g([3, 13, 28, 13, 16, 28])),
  projetos: p => { // Um caramelo de óculos, de frente
    p.f('#a9642c', f => f.g([3, 9, 10, 5, 11, 17, 5, 20]).g([29, 9, 22, 5, 21, 17, 27, 20])); p.f('#e2a051', f => f.e(16, 15, 9.4, 10)); p.f('#fff0d2', f => f.e(16, 21.4, 6, 5), { sombra: 0 });
    p.f('#fff3dc', f => f.c(8, 11, 7, 6, 1).c(17, 11, 7, 6, 1)); p.g(TINTA, 15, 13, 2, 1); p.g(TINTA, 11, 13, 2, 3); p.g(TINTA, 20, 13, 2, 3); p.f(TINTA, f => f.e(16, 19, 2.2, 1.6), { plano: true }); p.g(TINTA, 16, 21, 1, 2); p.f('#f08a7a', f => f.r(15, 23, 3, 4), { sombra: 0 });
  },
  banco: p => { p.f('#fff3dc', f => f.g([2, 12, 16, 3, 30, 12])); for (const x of [5, 11, 18, 24]) p.f('#fff3dc', f => f.r(x, 14, 4, 11)); p.f('#fff3dc', f => f.r(3, 26, 26, 4)); p.g('#6a3fa0', 14, 8, 4, 3); },
  firma: p => { p.f('#fff3dc', f => f.r(6, 4, 14, 26).r(20, 13, 8, 17)); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) p.g('#2f6fb0', 9 + i * 5, 7 + j * 5, 3, 3); for (let j = 0; j < 2; j++) p.g('#f4b942', 22, 16 + j * 5, 4, 3); p.f('#c2383f', f => f.r(11, 25, 5, 5)); },
  perfil: p => { p.f('#fff3dc', f => f.e(16, 10, 6.4, 6.4)); p.f('#fff3dc', f => f.c(5, 19, 22, 11, 4)); },
  estilo: p => { p.f('#fff3dc', f => f.g([9, 4, 23, 4, 31, 11, 27, 16, 23, 13, 23, 29, 9, 29, 9, 13, 5, 16, 1, 11])); p.f(TINTA, f => f.e(16, 3, 4, 3), { plano: true }); melancia(p, 13, 14); },
  metas: p => { p.f('#f4b942', f => f.g([8, 3, 24, 3, 22, 16, 17, 20, 15, 20, 10, 16])); p.f('#f4b942', f => f.e(6, 8, 4.4, 4.4).e(6, 8, 2.4, 2.4, 0).e(26, 8, 4.4, 4.4).e(26, 8, 2.4, 2.4, 0)); p.f('#f4b942', f => f.r(14, 20, 5, 4)); p.f('#fff3dc', f => f.r(9, 24, 15, 5)); },
  ajustes: p => { p.f('#fff3dc', f => { f.e(16, 16, 9.4, 9.4); for (let a = 0; a < 8; a++) f.e(16 + Math.cos(a * .785) * 11, 16 + Math.sin(a * .785) * 11, 3, 3); }); p.f(TINTA, f => f.e(16, 16, 4, 4), { plano: true }); },
  vagas: p => { p.f('#c9803c', f => f.c(3, 10, 26, 18, 2)); p.f(TINTA, f => f.c(11, 5, 10, 6, 1).r(13, 7, 6, 4, 0), { plano: true }); p.g('#fff3dc', 3, 18, 26, 2); p.f('#f4c542', f => f.r(14, 16, 5, 6)); },
  rede: p => { p.f('#fff3dc', f => f.c(3, 3, 26, 26, 4)); p.g('#2f6fb0', 8, 8, 5, 17); p.g('#2f6fb0', 8, 20, 13, 5); p.f('#e5483f', f => f.g([15, 11, 21, 11, 21, 7, 28, 13.5, 21, 20, 21, 16, 15, 16])); },
  estudos: p => { p.f('#fff3dc', f => f.g([1, 12, 16, 5, 31, 12, 16, 19])); p.f('#fff3dc', f => f.g([8, 16, 24, 16, 24, 24, 16, 28, 8, 24])); p.g('#f4b942', 27, 12, 2, 12); p.f('#f4b942', f => f.r(26, 23, 4, 5)); },
};
export const icone = (k: string) => sprite(32, 32, icones[k]);
void moveis; void mix;
