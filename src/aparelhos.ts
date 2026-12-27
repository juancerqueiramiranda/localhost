// A cara de cada celular: moldura, barra de cima, papel de parede, ícones e botões. Os apps são os mesmos em todos.
import { aparelho, icone, melancia } from './art';
import { canvas, cla, esc, Px, rgb, ruido } from './px';
import * as R from './state';
import type { State } from './state';
import { $, botao, el } from './ui';

export interface Comandos { inicio: () => void; volta: () => void; ultimo: () => void; app: (id: string) => void }
export const MARCAS = ['NÓKIO', 'redmeio', 'SAMSÔNICO', 'WePhone', 'WePhone Ultra'];
const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
const COR: Record<string, string> = { zap: '#2f9e8f', tuto: '#e5483f', social: '#c23a6d', amor: '#c23a6d', projetos: '#2f4a6b', firma: '#2f8f6a', ajustes: '#6a4a8c', loja: '#3d7fd1', casas: '#3d7fd1', rede: '#3d7fd1', garagem: '#8a94b8', banco: '#2f9e8f', perfil: '#e88a3c', metas: '#d63c34', vagas: '#2f6fb0', estudos: '#3f8f5a', estilo: '#c2455a' };
const guardados = new Map<string, HTMLCanvasElement>();
const copia = (k: string, f: () => HTMLCanvasElement) => { let o = guardados.get(k); if (!o) guardados.set(k, o = f()); const c = canvas(o.width, o.height); c.getContext('2d')!.drawImage(o, 0, 0); return c; };
/** Troca cada pixel do desenho por um dos tons, do escuro para o claro. */
function tons(o: HTMLCanvasElement, T: [number, string][]) { const c = canvas(o.width, o.height), x = c.getContext('2d')!; x.drawImage(o, 0, 0); const i = x.getImageData(0, 0, c.width, c.height), d = i.data; for (let k = 0; k < d.length; k += 4) if (d[k + 3]) { const l = d[k] * .3 + d[k + 1] * .59 + d[k + 2] * .11, [r, g, b] = rgb((T.find(t => l < t[0]) || T[T.length - 1])[1]); d[k] = r; d[k + 1] = g; d[k + 2] = b; } x.putImageData(i, 0, 0); return c; }
/** Ícone no jeito do aparelho: cristal líquido, bolha brilhante, quadrado macio, vidro ou grafite. */
export const iconeCel = (k: string, n: number) => copia(k + n, () => {
  if (n === 0) return tons(icone(k), [[72, '#1f2a14'], [165, '#5c7340'], [256, '#e3efc0']]);
  const p = new Px(36, 36), cor = n === 4 ? esc(COR[k], .38) : COR[k], q = [0, 3, 6, 9, 9][n];
  for (let y = 0; y < 36; y++) for (let x = 0; x < 36; x++) {
    const dx = Math.max(0, q - x - .5, x + .5 - (36 - q)), dy = Math.max(0, q - y - .5, y + .5 - (36 - q)); if (dx * dx + dy * dy > q * q) continue;
    const borda = n < 3 && (x < 1 || y < 1 || x > 34 || y > 34 || (dx > 0 && dy > 0 && dx * dx + dy * dy > (q - 1.2) ** 2)), t = y / 36;
    p.set(y * 36 + x, rgb(borda ? esc(cor, .45) : n === 1 ? (y < 16 - ((x - 18) / 9) ** 2 ? cla(cor, .34) : esc(cor, .06)) : n === 2 ? cor : n === 3 ? cla(cor, .26 - Math.round(t * 6) * .05) : y < 2 ? cla(cor, .4) : cla(cor, .12 - Math.round(t * 6) * .02)));
  }
  const c = p.tela(); c.getContext('2d')!.drawImage(icone(k), 1, 1); return c;
});
/** Papéis de parede em pixel, um por aparelho. O tijolo só tem o verde da tela. */
const papel = (n: number) => copia('papel' + n, () => {
  const W = 190, H = 350, p = new Px(W, H), pinta = (F: string[], f: (x: number, y: number) => number) => { const C = F.map(rgb); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = Math.max(0, Math.min(C.length - 1.01, f(x, y))), k = Math.floor(v), d = ((x % 2) * 2 + (y % 2) + ((x >> 1) % 2) * .5) / 4.2; p.set(y * W + x, C[k + (v - k > d ? 1 : 0)]); } };
  if (n === 1) { // Pôr do sol que veio de fábrica, comprimido demais. O sol fica embaixo, longe dos nomes dos apps
    pinta(['#5f1c4e', '#7a2250', '#932c50', '#a63a4b', '#b04a45'], (x, y) => Math.floor(y / 5) * 5 / H * 5 + (ruido(x >> 3, y >> 3) - .5) * .3);
    p.f('#f8bd62', f => f.e(118, 314, 24, 24), { plano: true, sombra: 0 }); p.g('#5a1c4a', 0, 316, W, 34); for (let i = 0; i < 8; i++) p.g('#f3934a', 100 + Math.round(ruido(i, 1) * 24), 319 + i * 4, 8 + Math.round(ruido(i, 2) * 20), 1);
    p.f('#3a1440', f => { for (let j = 292; j < 326; j++) f.r(34 + Math.round(Math.sin((j - 292) / 24) * 4), j, 3, 1); }, { plano: true, sombra: 0 }); for (let a = 0; a < 7; a++) for (let r = 0; r < 19; r++) { const g = Math.PI + a * .523; p.g('#3a1440', 35 + Math.cos(g) * r, 292 + Math.sin(g) * r * .7 + r * r / 26, 2, 2); }
    p.f('#3a1440', f => f.e(30, 330, 60, 10), { plano: true, sombra: 0 });
  } else if (n === 2) { // Galáxia, para justificar o nome, ao lado do relógio
    pinta(['#0d1030', '#141742', '#232460', '#4f3f9c', '#8a5bb8', '#d88ac0', '#ffd9c8'], (x, y) => { const dx = x - 146, dy = (y - 50) * 1.35 + dx * .5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), b = Math.cos(a * 2 - r / 9); return 6.4 * Math.exp(-r / 15) + Math.max(0, b) * 3.2 * Math.exp(-r / 30) + .5 + .5 * Math.max(0, Math.sin((x + y * .7) / 60)) + (ruido(x, y) - .5) * .4; });
    for (let i = 0; i < 90; i++) { const x = ruido(i, 5) * W, y = ruido(i, 6) * H, g = ruido(i, 7) > .9; p.g(g ? '#fff6dc' : '#7486c4', x, y); if (g) for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) p.g('#7f8fd0', x + a, y + b); }
  } else if (n === 3) { // Casca de melancia, bem de perto
    pinta(['#14402d', '#184b34', '#1f5b3d', '#27694a', '#2f7852'], (x, y) => { const d = (x + y * .42 + Math.sin(y / 17) * 5 + Math.sin(y / 7 + x / 23) * 2.4) % 46; return d < 21 ? .3 + Math.abs(d - 10) * .05 : 2 + (1 - Math.abs(d - 33) / 13) * 1.9; });
  } else { // Fitas de metal escovado, com um fio de ouro
    pinta(['#101116', '#16181f', '#1d2029', '#272b36', '#343a47', '#454c5b'], (x, y) => { let v = .5 + y / H * .5; for (let i = 0; i < 4; i++) { const c = 120 + i * 62 + (i > 2 ? 32 : 0) + Math.sin(x / 48 + i * .9) * 34 - x * .35, d = y - c; if (d > 0 && d < 58) v = Math.max(v, 1.1 + i * .25 + (1 - d / 58) ** 2 * 2.4); } return v + (ruido(x >> 2, y) - .5) * .25; });
    for (let x = 0; x < W; x++) { const y = Math.round(152 + 62 * 3 + Math.sin(x / 48 + 2.7) * 34 - x * .35); p.g('#d9b36a', x, y); p.g('#7d6740', x, y + 1); }
  }
  return p.tela();
});
/** O tijolo caiu no chão umas quatro vezes. */
const trinca = () => copia('trinca', () => { const p = new Px(60, 24); const risco = (x: number, y: number, a: number, n: number, s: number) => { for (let i = 0; i < n; i++) { p.g('#1f2a14', x, y, 1, 1, .8); p.g('#eef6cf', x + 1, y, 1, 1, .7); x += Math.cos(a); y += Math.sin(a); if (i % 7 === 6) { a += ruido(i, s) - .5; if (i % 14 === 13 && n > 20) risco(x, y, a + (ruido(i, s + 3) > .5 ? .8 : -.8), Math.floor(n / 3), s + 9); } } }; risco(59, 20, 3.3, 46, 1); risco(59, 21, 3.05, 40, 2); risco(59, 18, 3.75, 24, 4); return p.tela(); });
/** A marca da WeMelon, pequena. A do Ultra não tem caroço nenhum. */
const fatia = () => copia('fatia', () => { const p = new Px(14, 10); melancia(p, 1, 1, 2); p.g('#e5485a', 5, 3, 1, 1); return p.tela(); });
/** Quanto de bateria sobra a esta hora do dia. */
export const bateria = (n: number, h: number) => Math.max(1, Math.round(99 - Math.max(0, h - 6) * [.1, 7.6, 4, 3.2, 1.2][n]));
const PROPAGANDA = ['Super Limpeza fechou 14 apps. Todos eram importantes.', 'Parabéns! Você é o visitante número 1.000.000 deste celular.', 'Bateria fraca? Compre uma bateria que não seja esta.', 'Lanterna Grátis quer acessar seus contatos e a sua geladeira.', 'Seu celular está 3% mais rápido do que amanhã.', 'Atualização disponível: agora com mais propaganda.'];

/** Veste o painel do celular conforme o aparelho e devolve o que refazer a cada tela. */
export function vestir(c: HTMLElement, s: State, cmd: Comandos, nomes: [string, string][]) {
  const p = c.closest('.painel') as HTMLElement, topo = p.querySelector('header')!, fechar = topo.querySelector('.fechar')!, h2 = topo.querySelector('h2')!;
  let n = -1, propaganda = true; const relogio = el('b.cel-hora'), carga = el('i.cel-carga'), ilha = el('span.cel-ilha'), pilha = el('span.cel-bat', {}, carga), pe = el('nav.cel-pe', { 'aria-label': 'Botões do celular' }), fundo = el('div.cel-fundo'), extra = el('div.cel-extra');
  topo.replaceChildren(h2, relogio, ilha, el('span.cel-info', {}, el('i.cel-sinal'), pilha), fechar); p.prepend(fundo); p.append(pe, extra);
  const bt = (cls: string, nome: string, f: () => void, txt = '') => { const b = botao(txt, f, cls); b.setAttribute('aria-label', nome); return b; };
  const troca = (novo: number) => {
    const tinha = n >= 0 ? n : s.flags.cel ?? novo; p.classList.remove('c' + n); n = novo; p.classList.add('c' + n); s.flags.cel = n; extra.replaceChildren(); fundo.replaceChildren(...(n ? [papel(n)] : []));
    pe.replaceChildren(...(n === 0 ? TECLAS.map((t, i) => { const [id, nome] = nomes[i]; return bt(t === '*' ? 'tecla.estrela' : 'tecla', `Tecla ${t}: ${nome}`, () => cmd.app(id), t); }) : n < 3 ? [bt('nav n-ult', 'Último app', cmd.ultimo), bt('nav n-ini', 'Tela inicial', cmd.inicio), bt('nav n-vol', 'Uma tela para trás', cmd.volta)] : [bt('nav n-risco', 'Tela inicial', cmd.inicio)]));
    if (n === 0) extra.append(el('div.cel-trinca', {}, trinca()));
    if (tinha !== n) { const l = el('div.cel-liga', {}, aparelho('celular', n), el('b', {}, MARCAS[n]), el('span', {}, 'Suas coisas já estão no aparelho novo')); extra.append(l); setTimeout(() => l.remove(), 2200); }
  };
  return {
    get n() { return n; },
    /** Refaz a barra de cima; com id vazio, está na tela inicial. */
    tela(id: string) { if (s.setup.celular !== n) troca(s.setup.celular); p.classList.toggle('emcasa', !id); relogio.textContent = R.hora(s.h); const b = bateria(n, s.h); carga.style.width = b + '%'; pilha.classList.toggle('fraca', b <= 20); pilha.title = `Bateria em ${b}%`; ilha.textContent = n === 4 ? `Energia ${Math.round(s.energia)}` : n === 0 ? 'Alôu' : ''; },
    /** O que aparece na tela inicial antes dos apps. */
    abertura(): HTMLElement {
      const agora = $('#obj').textContent || '', dia = `${R.semana(s.dia)}, dia ${s.dia}`;
      if (n === 0) return el('div.cel-lcd', {}, el('b', {}, R.hora(s.h)), el('span', {}, dia));
      if (n === 1) { if (!propaganda) return el('div.cel-prop.vazia', {}, el('span', {}, dia)); const d = el('div.cel-prop', {}, el('small', {}, 'Propaganda do sistema'), el('span', {}, PROPAGANDA[(s.dia * 3 + Math.floor(s.h)) % PROPAGANDA.length]), botao('Agora não', () => { propaganda = false; d.replaceWith(el('div.cel-prop.vazia', {}, el('span', {}, dia))); }, 'pil')); return d; }
      if (n === 2) return el('div.cel-relogio', {}, el('b', {}, R.hora(s.h)), el('span', {}, dia), el('small', {}, agora));
      if (n === 3) return el('div.cel-quadros', {}, el('div', {}, el('small', {}, R.semana(s.dia)), el('b', {}, String(s.dia)), el('span', {}, 'dia de vida')), el('div', {}, el('small', {}, 'Na conta'), el('b', {}, R.reais(s.grana)), el('span', {}, `${s.seguidores.toLocaleString('pt-BR')} seguidores`)));
      return el('div.cel-agora', {}, fatia(), el('small', {}, dia), el('b', {}, agora), el('div', {}, el('span', {}, R.reais(s.grana)), el('span', {}, `${s.seguidores.toLocaleString('pt-BR')} seguidores`)));
    },
  };
}
