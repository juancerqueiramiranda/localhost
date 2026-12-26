// Escolha de aparência: usada ao criar o personagem e depois, no Perfil do celular.
import { BARBAS, BATONS, CABELOS, CAMISAS, CORPOS, NCABELO, ORDEMCABELO, ORDEMCABELOF, PELES, retrato } from './art';
import type { Look, Sexo } from './state';
import { botao, el } from './ui';

export function opcoesVisual(L: Look, mudou: () => void, sexo: Sexo = 'm'): HTMLElement[] {
  const cores = (t: string, l: string[], v: number, f: (i: number) => void) => el('fieldset', {}, el('legend', {}, t), el('div.cores', {}, ...l.map((k, i) => { const b = botao('', () => { f(i); mudou(); }, 'cor' + (i === v ? ' on' : '')); b.style.background = k; b.setAttribute('aria-label', `${t} ${i + 1}`); b.setAttribute('aria-pressed', String(i === v)); return b; })));
  const lista = (t: string, l: string[], v: number, f: (i: number) => void) => el('fieldset', {}, el('legend', {}, t), el('div.opcoes', {}, ...l.map((n, i) => { const b = botao(n, () => { f(i); mudou(); }, 'pil' + (v === i ? ' on' : '')); b.setAttribute('aria-pressed', String(v === i)); return b; })));
  return [
    cores('Pele', PELES, L.pele, i => (L.pele = i)),
    el('fieldset', {}, el('legend', {}, 'Cabelo'), el('div.cabelos', {}, ...(sexo === 'f' ? ORDEMCABELOF : ORDEMCABELO).map(i => { const b = botao('', () => { L.cabelo = i; mudou(); }, 'corte' + (L.cabelo === i ? ' on' : '')); b.append(retrato({ ...L, cabelo: i, veste: { ...L.veste, cabeca: undefined } }), el('span', {}, NCABELO[i])); b.setAttribute('aria-pressed', String(L.cabelo === i)); return b; }))),
    lista('Corpo', CORPOS, L.corpo || 0, i => (L.corpo = i)), ...(sexo === 'm' || L.barba ? [lista('Barba', BARBAS, L.barba || 0, i => (L.barba = i))] : []),
    cores('Cor do cabelo', CABELOS, L.cor, i => (L.cor = i)), cores('Cor da camiseta básica', CAMISAS, L.camisa, i => (L.camisa = i)),
    ...(sexo === 'f' || L.batom ? [el('fieldset', {}, el('legend', {}, 'Batom'), el('div.cores', {}, ...BATONS.map((k, i) => { const b = botao(i ? '' : 'Sem', () => { L.batom = i; mudou(); }, 'cor' + (i === (L.batom || 0) ? ' on' : '')); if (i) b.style.background = k; b.setAttribute('aria-label', i ? `Batom ${i}` : 'Sem batom'); b.setAttribute('aria-pressed', String(i === (L.batom || 0))); return b; })))] : []),
    el('div.opcoes', {}, ...([['Óculos', L.oculos, () => (L.oculos = !L.oculos)], ['Cílios marcados', !!L.cilios, () => (L.cilios = !L.cilios)]] as [string, boolean, () => void][]).map(([t, on, f]) => { const b = botao(t, () => { f(); mudou(); }, 'pil' + (on ? ' on' : '')); b.setAttribute('aria-pressed', String(on)); return b; })),
  ];
}
