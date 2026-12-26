// Motor de pixel art: cada forma vira volume sozinha, com luz vindo de cima e da esquerda.
export const TINTA = '#2b1b34';
export function canvas(w: number, h: number) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
const memo = new Map<string, [number, number, number]>();
export const rgb = (s: string): [number, number, number] => { let v = memo.get(s); if (!v) { v = [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)]; memo.set(s, v); } return v; };
const hx = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
export const mix = (a: string, b: string, t: number) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => hx(v + (q[i] - v) * t)).join(''); };
export const esc = (c: string, t = .25) => mix(c, '#2b1b40', t), cla = (c: string, t = .25) => mix(c, '#fff3d0', t);
/** Ruído estável: o mesmo ponto sempre dá o mesmo valor, de 0 a 1. */
export const ruido = (x: number, y: number, s = 0) => { let n = (x * 374761393 + y * 668265263 + s * 1274126177) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
/** Rampa de 7 tons: sombras puxam para o roxo e luzes para o amarelo. */
const rampas = new Map<string, [number, number, number][]>();
export const rampa = (c: string) => { let r = rampas.get(c); if (!r) { r = [esc(c, .58), esc(c, .4), esc(c, .2), c, cla(c, .2), cla(c, .42), cla(c, .68)].map(rgb); rampas.set(c, r); } return r; };

export class Forma {
  m: Uint8Array; x0 = 1e9; y0 = 1e9; x1 = -1; y1 = -1;
  constructor(public w: number, public h: number, public corte = -1) { this.m = new Uint8Array(w * h); }
  p(x: number, y: number, v = 1) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= this.w || y >= this.h || (v && y < this.corte)) return; this.m[y * this.w + x] = v; if (v) { if (x < this.x0) this.x0 = x; if (x > this.x1) this.x1 = x; if (y < this.y0) this.y0 = y; if (y > this.y1) this.y1 = y; } }
  r(x: number, y: number, w: number, h: number, v = 1) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, v); return this; }
  /** Retângulo de cantos chanfrados. */
  c(x: number, y: number, w: number, h: number, k = 1, v = 1) { for (let j = 0; j < h; j++) { const d = Math.max(0, k - j, k - (h - 1 - j)); for (let i = d; i < w - d; i++) this.p(x + i, y + j, v); } return this; }
  e(cx: number, cy: number, rx: number, ry: number, v = 1) { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.p(x, y, v); return this; }
  /** Polígono: x,y,x,y... */
  g(q: number[], v = 1) {
    const n = q.length / 2; let a = 1e9, b = -1e9; for (let i = 0; i < n; i++) { a = Math.min(a, q[i * 2 + 1]); b = Math.max(b, q[i * 2 + 1]); }
    for (let y = Math.floor(a); y <= Math.ceil(b); y++) { const s: number[] = [], Y = y + .001; for (let i = 0; i < n; i++) { const x1 = q[i * 2], y1 = q[i * 2 + 1], k = ((i + 1) % n) * 2, x2 = q[k], y2 = q[k + 1]; if ((y1 <= Y && y2 > Y) || (y2 <= Y && y1 > Y)) s.push(x1 + (Y - y1) / (y2 - y1) * (x2 - x1)); } s.sort((m, o) => m - o); for (let i = 0; i + 1 < s.length; i += 2) for (let x = Math.round(s[i]); x <= Math.round(s[i + 1]); x++) this.p(x, y, v); } return this;
  }
  l(x1: number, y1: number, x2: number, y2: number, e = 1, v = 1) { const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 1.5)); for (let i = 0; i <= n; i++) { const x = x1 + (x2 - x1) * i / n, y = y1 + (y2 - y1) * i / n; if (e <= 1) this.p(x, y, v); else if (e <= 2) this.r(Math.round(x - .5), Math.round(y - .5), 2, 2, v); else this.e(x, y, e / 2, e / 2, v); } return this; }
}
export interface Modo { raio?: number; plano?: boolean; tex?: (x: number, y: number) => number; sombra?: number; alfa?: number; tom?: number; suave?: boolean }
export class Px {
  d: Uint8ClampedArray; corte = -1;
  constructor(public w: number, public h: number) { this.d = new Uint8ClampedArray(w * h * 4); }
  set(i: number, c: [number, number, number], a = 1) { const d = this.d, k = i * 4; if (a >= 1 || !d[k + 3]) { d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = a >= 1 ? 255 : 255 * a; } else { for (let j = 0; j < 3; j++) d[k + j] += (c[j] - d[k + j]) * a; } }
  /** Retângulo chapado, para detalhe miúdo. */
  g(c: string, x: number, y: number, w = 1, h = 1, a = 1) { const k = rgb(c); x = Math.round(x); y = Math.round(y); for (let j = Math.max(0, y, this.corte); j < Math.min(this.h, y + h); j++) for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) this.set(j * this.w + i, k, a); }
  /** Forma com volume: calcula o tom de cada pixel pela distância até a borda. */
  f(cor: string, desenha: (m: Forma) => void, o: Modo = {}) {
    const m = new Forma(this.w, this.h, this.corte); desenha(m); if (m.x1 < 0) return m; const { w, h } = this, M = m.m, R = rampa(cor);
    const maior = Math.min(m.x1 - m.x0, m.y1 - m.y0) + 1, raio = o.raio ?? Math.max(2, Math.min(7, Math.round(maior * .34))), tem = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && M[y * w + x];
    if (o.sombra !== 0) { const s = o.sombra ?? .26, T = rgb('#2b1b40'); for (let y = m.y0; y <= Math.min(h - 1, m.y1 + 1); y++) for (let x = Math.max(0, m.x0 - 1); x <= Math.min(w - 1, m.x1 + 1); x++) { const i = y * w + x; if (M[i] || !this.d[i * 4 + 3]) continue; if (tem(x, y - 1)) this.set(i, T, s); else if (tem(x - 1, y) || tem(x - 1, y - 1)) this.set(i, T, s * .7); else if (tem(x + 1, y)) this.set(i, T, s * .45); } }
    for (let y = m.y0; y <= m.y1; y++) for (let x = m.x0; x <= m.x1; x++) {
      const i = y * w + x; if (!M[i]) continue; let t = 3 + (o.tom || 0);
      if (!o.plano) {
        let a = 1, b = 1, c = 1; while (a <= raio && tem(x - a, y - a)) a++; while (b <= raio && tem(x + b, y + b)) b++; while (c <= raio && tem(x, y - c)) c++;
        const v = ((raio + 1 - Math.min(a, c)) - (raio + 1 - b) * 1.05) / raio + (o.suave ? 0 : ((x + y) % 2 ? .07 : -.07));
        t += v > .82 ? 2 : v > .36 ? 1 : v < -.86 ? -2 : v < -.4 ? -1 : 0;
      }
      if (o.tex) t += o.tex(x, y); this.set(i, R[Math.max(0, Math.min(6, Math.round(t)))], o.alfa ?? 1);
    } return m;
  }
  /** Caixa de quina: aresta clara em cima e à esquerda, escura embaixo e à direita. */
  cx(c: string, x: number, y: number, w: number, h: number, tex?: Modo['tex']) { this.f(c, m => m.r(x, y, w, h), { plano: true, tex }); this.g(cla(c, .34), x, y, w, 1); this.g(cla(c, .16), x, y + 1, 1, h - 1); this.g(esc(c, .3), x + w - 1, y + 1, 1, h - 1); this.g(esc(c, .42), x, y + h - 1, w, 1); }
  contorno(f = .74) {
    const { w, h, d } = this, pts: [number, [number, number, number]][] = [], T = rgb(TINTA), op = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 200;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!op(x, y)) { const v = op(x, y - 1) ? [x, y - 1] : op(x - 1, y) ? [x - 1, y] : op(x + 1, y) ? [x + 1, y] : op(x, y + 1) ? [x, y + 1] : null; if (v) { const k = (v[1] * w + v[0]) * 4, q = f; pts.push([y * w + x, [0, 1, 2].map(j => d[k + j] + (T[j] - d[k + j]) * q) as [number, number, number]]); } }
    for (const [i, c] of pts) { d[i * 4 + 3] = 0; this.set(i, c); } return this;
  }
  tela() { const c = canvas(this.w, this.h); c.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(this.d), this.w, this.h), 0, 0); return c; }
}
/** Sprite com 1px de folga em volta para o contorno. */
export function sprite(w: number, h: number, f: (p: Px) => void, contorno = true) { const p = new Px(w + 2, h + 2), q = new Proxia(p); f(q as unknown as Px); if (contorno) p.contorno(); return p.tela(); }
/** Desloca tudo 1px, para quem desenha poder contar a partir do zero. */
class Proxia {
  constructor(public p: Px) {}
  get corte() { return this.p.corte < 0 ? -1 : this.p.corte - 1; } set corte(v: number) { this.p.corte = v < 0 ? -1 : v + 1; }
  g(c: string, x: number, y: number, w = 1, h = 1, a = 1) { this.p.g(c, x + 1, y + 1, w, h, a); }
  cx(c: string, x: number, y: number, w: number, h: number, tex?: Modo['tex']) { this.p.cx(c, x + 1, y + 1, w, h, tex); }
  f(cor: string, d: (m: Forma) => void, o?: Modo) {
    return this.p.f(cor, m => { const k = { p: (x: number, y: number, v = 1) => m.p(x + 1, y + 1, v), r: (x: number, y: number, w: number, h: number, v = 1) => (m.r(x + 1, y + 1, w, h, v), k), c: (x: number, y: number, w: number, h: number, q = 1, v = 1) => (m.c(x + 1, y + 1, w, h, q, v), k), e: (x: number, y: number, a: number, b: number, v = 1) => (m.e(x + 1, y + 1, a, b, v), k), g: (q: number[], v = 1) => (m.g(q.map(n => n + 1), v), k), l: (a: number, b: number, c: number, e: number, s = 1, v = 1) => (m.l(a + 1, b + 1, c + 1, e + 1, s, v), k) }; d(k as unknown as Forma); }, o);
  }
}
// Texturas: devolvem quantos tons subir ou descer em cada ponto.
export const madeira = (x: number, y: number) => { const n = ruido(x >> 4, y, 3); return n > .86 ? -1 : n < .1 ? 1 : ruido(x, y, 9) > .985 ? -1 : 0; };
export const tecido = (x: number, y: number) => ((x + y) % 4 === 0 && ruido(x, y) > .55 ? -1 : 0);
export const folhas = (x: number, y: number) => { const n = ruido(x >> 1, y >> 1, 5); return n > .8 ? 1 : n < .22 ? -1 : 0; };
