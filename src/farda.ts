// Farda e roupa de praia: conforme o lugar a roupa muda sozinha, e volta ao normal na saída.
import type { Veste } from './estilo';
import { anos, tarefas, trilha, util, type Look, type State } from './state';

export interface Farda { nome: string; v: Veste }
export const ESCOLAR: Farda = { nome: 'uniforme da escola', v: { tronco: 'uniforme' } };
/** Quem não aparece aqui deixa cada um ir com a própria roupa. */
export const FIRMAS: Record<string, Farda> = {
  'RedeBoa Suporte': { nome: 'polo da RedeBoa', v: { tronco: 'polo' } }, 'Hospital Santa Tecla': { nome: 'jaleco do hospital', v: { tronco: 'jaleco' } }, 'Banco Itaúba': { nome: 'social do banco', v: { tronco: 'bancario', pernas: 'calcasocial' } },
  'Mercado Livrinho': { nome: 'polo do Mercado Livrinho', v: { tronco: 'pololivrinho' } }, 'Colégio Dona Cida': { nome: 'polo do colégio', v: { tronco: 'polocolegio' } }, iFome: { nome: 'camisa do iFome', v: { tronco: 'poloifome' } },
  'Nubanco Roxinho': { nome: 'camisa roxinha', v: { tronco: 'poloroxinho' } }, 'Thunder Motors': { nome: 'jaqueta da Thunder', v: { tronco: 'jaquetathunder' } }, 'Padaria do Osmar': { nome: 'avental da padaria', v: { tronco: 'avental', cabeca: 'chef' } },
};
/** Roupa de praia. Biquíni, maiô e sem camisa são só para quem já tem 18 anos; antes disso é short com camiseta ou vestido leve. */
export function traje(l: Look, sexo: 'f' | 'm', idade: number): Farda {
  const c = (l.camisa || 0) % 3, f = sexo === 'f', solto: Veste = { pes: 'chinelo', fone: '', bolsa: '', pulso: '', cabeca: '' };
  if (!(idade >= 18)) return { nome: 'roupa leve de praia', v: { ...solto, ...(f && c === 1 ? { tronco: 'vestidopraia', pernas: '' } : { tronco: 'camisapraia' + ((l.camisa || 0) + l.pele + l.cabelo) % 3, pernas: 'banho' + c }) } };
  return { nome: 'roupa de praia', v: { ...solto, ...(f ? { tronco: ['biquini0', 'biquini1', 'maio'][c], pernas: 'baixo' + c } : { tronco: 'semcamisa', pernas: 'banho' + c }) } };
}
export const naPraia = (s: State) => s.local === 'passeio' && s.passeio?.lugar === 'praia';
export const veste = (l: Look, f?: Farda | null): Look => (f ? { ...l, veste: { ...l.veste, ...f.v } } : l);
/** À noite a escola vira faculdade, e lá ninguém usa farda. */
export const faculdade = (s: State) => s.h >= 14 && (s.h >= 17.5 || s.matriculas.some(m => m.id === 'cc' || m.id === 'ads'));
export function farda(s: State): Farda | null {
  if (naPraia(s)) return traje(s.look, s.sexo === 'f' ? 'f' : 'm', anos(s));
  if (s.local === 'escola') return !faculdade(s) && !s.diplomas.includes('medio') ? ESCOLAR : null; if (!s.emprego || s.emprego.remoto) return null; const f = FIRMAS[s.emprego.empresa] || null;
  if (s.local === 'escritorio') return f; return s.local === 'rua' && trilha(s) === 'outro' && util(s.dia) && s.emprego.desde <= s.dia && s.h >= 6 && s.h < 16 && s.hoje.tickets < tarefas(s) ? f : null;
}
/** Como você aparece agora. O guarda-roupa de verdade continua em s.look. */
export const visto = (s: State): Look => veste(s.look, farda(s));
