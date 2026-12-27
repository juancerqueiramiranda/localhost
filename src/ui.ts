// Camada de texto e botões por cima do mapa.
import { retrato } from './art';
import { anos, ATTRS, expPara, hora, reais, semana, type Chip, type Look, type State } from './state';
import { som } from './audio';
import { BUGS, EQUIVALENTES, ORDENS } from './data';

let mulher = false;
/** Diz ao jogo como tratar quem joga. Nos textos, ‹masculino|feminino› vira a forma certa. */
export const tratar = (f: boolean) => { mulher = f; };
export const txt = (t: string) => (t.includes('‹') ? t.replace(/‹([^|›]*)\|([^›]*)›/g, mulher ? '$2' : '$1') : t);
export const $ = <T extends HTMLElement = HTMLElement>(q: string) => document.querySelector(q) as T;
type Filho = Node | string | null | false | undefined;
/** Cria elementos sempre com texto puro: nome digitado pelo jogador nunca vira HTML. */
export function el(tag: string, props: Record<string, unknown> = {}, ...f: Filho[]): HTMLElement {
  const [t, ...cls] = tag.split('.'), e = document.createElement(t || 'div'); if (cls.length) e.className = cls.join(' ');
  for (const [k, v] of Object.entries(props)) { if (k.startsWith('on')) e.addEventListener(k.slice(2), v as EventListener); else if (k === 'style') e.style.cssText = String(v); else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : String(v)); }
  e.append(...f.filter((x): x is Node | string => !!x || x === '').map(x => (typeof x === 'string' ? txt(x) : x))); return e;
}
export const botao = (t: Filho, f: () => void, cls = '', dis = false) => { const b = el('button' + (cls ? '.' + cls : ''), { type: 'button', disabled: dis }, typeof t === 'string' ? t.replace(/R\$ /g, 'R$\u00a0') : t) as HTMLButtonElement; b.onclick = () => { som('toque'); f(); }; return b; };
export const barra = (v: number, cls: string, rot: string) => el('div.barra.' + cls, { role: 'img', 'aria-label': `${rot}: ${Math.round(v)}%` }, el('i', { style: `width:${Math.max(0, Math.min(100, v))}%` }));

export function hud(s: State) {
  $('#dia').textContent = `Dia ${s.dia}, ${semana(s.dia)}, ${anos(s)} anos`; $('#hora').textContent = hora(s.h); $('#grana').textContent = reais(s.grana); $('#grana').classList.toggle('neg', s.grana < 0);
  $('#nivel').textContent = 'Nível ' + s.nivel; ($('#bxp i') as HTMLElement).style.width = s.exp / expPara(s.nivel) * 100 + '%';
  ($('#ben i') as HTMLElement).style.width = s.energia + '%'; ($('#bes i') as HTMLElement).style.width = s.estresse + '%'; $('#ven').textContent = String(s.energia); $('#ves').textContent = String(s.estresse); $('#bes').classList.toggle('perigo', s.estresse >= 75); $('#ben').classList.toggle('perigo', s.energia <= 20);
}
export function chips(c: Chip[]) { const a = $('#chips'); for (const k of c.slice(0, 7)) { const e = el('span.chip' + (k.bom ? '' : '.ruim'), {}, k.t); a.append(e); setTimeout(() => e.remove(), 3400); } while (a.children.length > 8) a.firstChild!.remove(); }

export interface Escolha { t: string; sub?: string; aviso?: string; dis?: boolean }
let numeros: ((n: number) => void) | null = null;
addEventListener('keydown', e => { if (numeros && /^[1-9]$/.test(e.key) && !(e.target as HTMLElement).matches?.('input')) numeros(+e.key - 1); });
/** Caixa de conversa. Devolve o índice escolhido, ou -1 se fechou. */
export function fala(quem: string, texto: string, ops: Escolha[], cara?: Look | HTMLCanvasElement | null, fechar = false): Promise<number> {
  return new Promise(res => {
    const cx = $('#caixa'); cx.replaceChildren(); let foi = false;
    const fim = (i: number) => { if (foi || (i >= 0 && ops[i]?.dis)) return; foi = true; numeros = null; removeEventListener('keydown', esc); cx.hidden = true; res(i); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && fechar) fim(-1); }; addEventListener('keydown', esc);
    const c = cara instanceof HTMLCanvasElement ? cara : cara ? retrato(cara) : null; if (c) { c.className = 'cara'; c.setAttribute('aria-hidden', 'true'); }
    cx.append(el('div.cab', {}, c, el('div', {}, el('h2', {}, quem), texto && el('p', {}, texto)), fechar && botao('Fechar', () => fim(-1), 'fechar')),
      el('div.ops', {}, ...ops.map((o, i) => { const b = botao('', () => fim(i), 'op', o.dis); b.append(el('span', {}, o.t)); if (o.sub) b.append(el('small', {}, o.sub)); if (o.aviso) b.append(el('small.aviso', {}, o.aviso)); return b; })));
    cx.hidden = false; cx.scrollTop = 0; numeros = i => { if (i < ops.length) fim(i); }; (cx.querySelector('.op:not([disabled])') as HTMLElement)?.focus({ preventScroll: true });
  });
}
export const aviso = (quem: string, t: string, cara?: Look | HTMLCanvasElement | null, ok = 'Continuar') => fala(quem, t, [{ t: ok }], cara);
/** Painel grande no centro. A função recebe o corpo e o fechar. */
export function painel(titulo: string, monta: (c: HTMLElement, fim: (v?: unknown) => void) => void, fechavel = true, cls = ''): Promise<unknown> {
  if (!fechavel) $('#chips').replaceChildren();
  return new Promise(res => {
    const v = $('#veu'), c = el('div.corpo'), fim = (x?: unknown) => { removeEventListener('keydown', k); v.hidden = true; v.replaceChildren(); res(x); };
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && fechavel) fim(); }; addEventListener('keydown', k);
    v.replaceChildren(el('section.painel' + (cls ? '.' + cls : ''), { role: 'dialog', 'aria-label': titulo }, el('header', {}, el('h2', {}, titulo), fechavel && botao('Fechar', () => fim(), 'fechar')), c)); monta(c, fim); v.hidden = false;
  });
}

// Minigames: todos devolvem de 0 a 3 estrelas.
export const tiraUm = <T,>(a: T[], mem: number[]) => { if (mem.length >= a.length - 3) mem.splice(0, mem.length - 2); let i: number; do i = Math.floor(Math.random() * a.length); while (mem.includes(i)); mem.push(i); return i; };
const memB: number[] = [], memO: number[] = [];
export const relogio = (seg: number, b: HTMLElement, fim: () => void) => { const t0 = performance.now(); let vivo = true; const f = () => { if (!vivo) return; const r = 1 - (performance.now() - t0) / 1000 / seg; b.style.width = Math.max(0, r * 100) + '%'; if (r <= 0) { vivo = false; fim(); } else requestAnimationFrame(f); }; f(); return () => { vivo = false; return 1 - (performance.now() - t0) / 1000 / seg; }; };
const estrelas = (n: number) => ['Não foi dessa vez', 'Passou raspando', 'Mandou bem', 'Perfeito!'][n];
export const resultado = (c: HTMLElement, n: number, porque: string, fim: (v: unknown) => void) => { som(n ? 'certo' : 'errado'); const b = botao('Continuar', () => fim(n), 'forte'); c.append(el('div.res' + (n ? '' : '.ruim'), {}, el('b', {}, estrelas(n)), el('p', {}, porque), b)); b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest' }); };
export const tempo = (s: State, base: number) => base + s.attr.foco * 2 + s.setup.monitor * 3 - (s.energia < 30 ? 6 : 0);

export function jogoBug(s: State): Promise<number> {
  const b = BUGS[tiraUm(BUGS, memB)];
  return painel('Ache o bug', (c, fim) => {
    const t = el('i'), linhas = b.linhas.map((l, i) => botao(el('code', {}, l || ' '), () => toca(i), 'linha')); let vidas = 2, ok = false;
    const elim = Math.min(b.linhas.length - 2, Math.floor(s.attr.logica / 4)), fora = b.linhas.map((_, i) => i).filter(i => i !== b.bug).sort(() => Math.random() - .5).slice(0, elim); fora.forEach(i => { linhas[i].disabled = true; });
    const acaba = (n: number) => { if (ok) return; ok = true; parar(); linhas.forEach(l => (l.disabled = true)); linhas[b.bug].classList.add('achou'); resultado(c, n, b.porque, fim); };
    const toca = (i: number) => { if (i === b.bug) { const r = parar(); acaba(vidas === 2 ? (r > .3 ? 3 : 2) : 1); } else { linhas[i].disabled = true; linhas[i].classList.add('errou'); som('errado'); if (!--vidas) acaba(0); else dica.textContent = 'Não é essa. Você tem mais uma chance.'; } };
    const dica = el('p.dica', {}, 'Toque na linha com erro.' + (elim ? ` Sua lógica já descartou ${elim}.` : ''));
    c.append(el('p', {}, el('b', {}, b.arq + ': '), b.obj), el('div.barra.tempo', {}, t), el('div.codigo', {}, ...linhas), dica); const parar = relogio(tempo(s, 24), t, () => acaba(0));
  }, false) as Promise<number>;
}
export function jogoOrdem(s: State): Promise<number> {
  const id = tiraUm(ORDENS, memO), o = ORDENS[id], n = o.linhas.length;
  return painel('Monte a lógica', (c, fim) => {
    const certas = [o.linhas.map((_, i) => i), ...(EQUIVALENTES[id] || [])]; let mist = certas[0].slice(); do mist.sort(() => Math.random() - .5); while (certas.some(q => q.join() === mist.join()));
    const esc: number[] = []; let erros = 0, acabou = false; const t = el('i'), A = el('div.codigo.vazio'), B = el('div.pecas'), dica = el('p.dica', {}, 'Toque nos blocos na ordem em que devem rodar.');
    const acaba = (q: number) => { if (acabou) return; acabou = true; parar(); A.replaceChildren(...o.linhas.map(l => el('div.linha.achou', {}, el('code', {}, l)))); B.remove(); roda.remove(); resultado(c, q, !q ? 'Acima está a ordem certa.' : erros ? `Funcionou depois de ${erros} ${erros === 1 ? 'erro' : 'erros'}.` : 'Rodou de primeira.', fim); };
    const roda = botao('Executar', () => { const ok = certas.some(q => q.join() === esc.join()); if (ok) { const r = parar(); acaba(erros === 0 ? (r > .25 ? 3 : 2) : 1); } else { erros++; som('errado'); if (erros >= 3) return acaba(0); let i = 0; while (certas.some(q => q.slice(0, i + 1).join() === esc.slice(0, i + 1).join())) i++; dica.textContent = `Travou na linha ${i + 1}. Tire os blocos dali para baixo e tente de novo.`; } }, 'forte');
    const d = () => { A.replaceChildren(...(esc.length ? esc.map((i, k) => botao(el('code', {}, o.linhas[i]), () => { esc.splice(k, 1); d(); }, 'linha')) : [el('p', {}, 'Seu programa aparece aqui.')])); B.replaceChildren(...mist.filter(i => !esc.includes(i)).map(i => botao(el('code', {}, o.linhas[i].trim()), () => { esc.push(i); d(); }, 'linha'))); roda.disabled = esc.length < n; };
    c.append(el('p', {}, el('b', {}, 'Objetivo: '), o.obj), el('div.barra.tempo', {}, t), A, B, dica, roda); d(); const parar = relogio(tempo(s, 44), t, () => acaba(0));
  }, false) as Promise<number>;
}
export function jogoFlow(s: State, passos = ['Pensar', 'Escrever', 'Testar'], extra = 0, tema?: { t: string; f: string[] }): Promise<number> {
  return painel(tema?.t || (extra < 0 ? 'Publicar' : 'Entre no flow'), (c, fim) => {
    const larg = 15 + s.attr.foco * 1.3 + s.setup.mouse * 3 + extra - (s.energia < 30 ? 5 : 0); let i = 0, acertos = 0, pos = 0, vivo = true, ini = 0;
    const alvo = el('div.alvo'), mar = el('div.marca'), trilho = el('div.trilho', {}, alvo, mar), et = el('ol.etapas', {}, ...passos.map(p => el('li', {}, p))); let z = 0;
    const nova = () => { z = 8 + Math.random() * (84 - larg); alvo.style.left = z + '%'; alvo.style.width = larg + '%'; ini = performance.now(); et.children[i].className = 'ja'; };
    const f = () => { if (!vivo) return; const v = 1500 - i * 260, q = ((performance.now() - ini) % v) / v; pos = (q < .5 ? q * 2 : 2 - q * 2) * 100; mar.style.left = pos + '%'; requestAnimationFrame(f); };
    const bate = () => { if (!vivo) return; const ok = pos >= z - 1 && pos <= z + larg + 1; if (ok) acertos++; som(ok ? 'certo' : 'errado'); et.children[i].className = ok ? 'ok' : 'nao'; if (++i >= 3) { vivo = false; removeEventListener('keydown', k); b.remove(); resultado(c, acertos, (tema?.f || ['O pensamento fugiu pela janela.', 'Saiu, mas aos trancos.', 'Boa sessão. Quase sem distração.', 'Você nem viu o tempo passar.'])[acertos], fim); } else nova(); };
    const k = (e: KeyboardEvent) => { if (e.code === 'Space' && !e.repeat) { e.preventDefault(); bate(); } }; addEventListener('keydown', k);
    const b = el('button.forte.bater', { type: 'button' }, 'Agora!') as HTMLButtonElement; b.addEventListener('pointerdown', e => { e.preventDefault(); bate(); });
    c.append(el('p', {}, 'Pare o marcador dentro da faixa, três vezes. Toque no botão ou aperte espaço.'), et, trilho, b); nova(); f();
  }, false) as Promise<number>;
}
export const attrLinha = (s: State) => el('div.attrs', {}, ...(Object.keys(ATTRS) as (keyof typeof ATTRS)[]).map(a => el('div', {}, el('span', {}, ATTRS[a][0]), barra(s.attr[a] * 10, 'agua', ATTRS[a][0]), el('b', {}, String(s.attr[a])))));
