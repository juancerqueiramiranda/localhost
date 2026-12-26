// Som feito na hora com WebAudio: efeitos curtos e uma trilha lo-fi simples.
let ac: AudioContext | null = null, mudo = false, passo = 0;
try { mudo = localStorage.getItem('localhost.mudo') === '1'; } catch { /* sem armazenamento */ }
const nota = (f: number, t0: number, d: number, v: number, tipo: OscillatorType) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + d + .02); };
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);
export function ligar() { if (!ac) { try { ac = new AudioContext(); setInterval(trilha, 420); } catch { return; } } if (ac.state === 'suspended') void ac.resume().catch(() => {}); }
const ACORDES = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]], MEL = [76, 0, 74, 72, 0, 69, 0, 0, 72, 0, 74, 0, 67, 0, 0, 0, 69, 71, 72, 0, 76, 0, 74, 0, 71, 0, 0, 67, 0, 0, 0, 0];
function trilha() { if (!ac || mudo || document.hidden || ac.state !== 'running') return; const t = ac.currentTime + .02, a = ACORDES[Math.floor(passo / 8) % 4]; if (passo % 8 === 0) a.forEach((n, i) => nota(hz(n), t + i * .03, 2.6, .012, 'triangle')); if (passo % 4 === 0) nota(hz(a[0] - 12), t, .7, .03, 'triangle'); const m = MEL[passo % 32]; if (m && Math.floor(passo / 32) % 2 === 0) nota(hz(m), t, .5, .008, 'square'); passo++; }
export type Som = 'toque' | 'passo' | 'certo' | 'errado' | 'grana' | 'nivel' | 'post' | 'porta';
export function som(k: Som) {
  if (!ac || mudo) return; const t = ac.currentTime, s: Record<Som, [number, number, number][]> = { toque: [[520, 0, .05]], passo: [[130, 0, .03]], certo: [[660, 0, .08], [880, .08, .14]], errado: [[220, 0, .12], [165, .1, .2]], grana: [[990, 0, .06], [1320, .06, .16]], nivel: [[523, 0, .1], [659, .1, .1], [784, .2, .1], [1047, .3, .3]], post: [[784, 0, .05], [988, .05, .1]], porta: [[180, 0, .08], [240, .08, .1]] };
  for (const [f, d, l] of s[k]) nota(f, t + d, l, k === 'passo' ? .012 : .035, 'square');
}
export const estaMudo = () => mudo;
export function alternar() { mudo = !mudo; try { localStorage.setItem('localhost.mudo', mudo ? '1' : '0'); } catch { /* sem armazenamento */ } return mudo; }
