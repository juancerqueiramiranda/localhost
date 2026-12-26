// Loja de roupas e guarda-roupa: a mesma tela serve para o celular e para a loja da rua.
import { pessoa } from './art';
import { ITENS, nomeFama, pontosEstilo, proxFama, SLOTS, type Slot } from './estilo';
import { bonusEstilo, comprarRoupa, reais, type State } from './state';
import { farda } from './farda';
import { som } from './audio';
import { botao, chips, el } from './ui';

let aba: Slot = 'tronco';
const n = (x: number) => x.toLocaleString('pt-BR');
export function guarda(s: State, c: HTMLElement, mudou: () => void) {
  const v = (s.look.veste ??= {}), px = proxFama(s.seguidores), pts = pontosEstilo(v);
  const usar = (id: string) => { const w = { ...v }; if (id) w[aba] = id; else delete w[aba]; s.look.veste = w; som('toque'); mudou(); };
  const carta = (id: string) => {
    const k = ITENS[id], meu = !id || s.armario.includes(id), on = (v[aba] || '') === id, fama = !!k && s.seguidores < k.fama && !meu, caro = !!k && !meu && s.grana < k.preco;
    const w = { ...v }; if (id) w[aba] = id; else delete w[aba];
    const b = botao('', () => { if (meu) return usar(id); som('grana'); chips(comprarRoupa(s, id)); mudou(); }, 'corte peca' + (on ? ' on' : ''), fama || caro);
    b.append(pessoa({ ...s.look, veste: w }, 'baixo', 0), el('span', {}, k ? k.nome : SLOTS[aba][1]), el('small', {}, on ? 'Usando' : meu ? 'Usar' : fama ? `${n(k.fama)} seguidores` : reais(k.preco)), k ? el('small', {}, `Estilo +${k.est}`) : ''); b.setAttribute('aria-pressed', String(on)); return b;
  };
  c.append(el('div.vitrine', {}, el('div.espelho', {}, pessoa(s.look, 'baixo', 0), pessoa(s.look, 'lado', 0), pessoa(s.look, 'cima', 0)), el('div', {}, el('b', {}, nomeFama(s.seguidores)), el('p', {}, `${n(s.seguidores)} seguidores, ${reais(s.grana)}`), el('p', {}, `Estilo ${pts}: seus posts e publis rendem +${Math.round(bonusEstilo(s) * 100)}%`), px ? el('small', {}, `Peças novas com ${n(px[0])} seguidores`) : '')), ...(farda(s) ? [el('p.dica', {}, `Agora você está de farda (${farda(s)!.nome}). A sua roupa volta quando você sair.`)] : []),
    el('div.opcoes', { role: 'tablist' }, ...(Object.keys(SLOTS) as Slot[]).map(k => { const b = botao(SLOTS[k][0], () => { aba = k; mudou(); }, 'pil' + (k === aba ? ' on' : '')); b.setAttribute('aria-pressed', String(k === aba)); return b; })),
    el('div.cabelos', {}, carta(''), ...Object.keys(ITENS).filter(k => ITENS[k].slot === aba && (ITENS[k].fama >= 0 || s.armario.includes(k))).map(carta)));
}
