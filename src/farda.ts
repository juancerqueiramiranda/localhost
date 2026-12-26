// Farda: na escola de manhã e em algumas empresas a roupa muda sozinha, e volta ao normal na saída.
import type { Veste } from './estilo';
import { tarefas, trilha, util, type Look, type State } from './state';

export interface Farda { nome: string; v: Veste }
export const ESCOLAR: Farda = { nome: 'uniforme da escola', v: { tronco: 'uniforme' } };
/** Quem não aparece aqui deixa cada um ir com a própria roupa. */
export const FIRMAS: Record<string, Farda> = {
  'RedeBoa Suporte': { nome: 'polo da RedeBoa', v: { tronco: 'polo' } }, 'Hospital Santa Tecla': { nome: 'jaleco do hospital', v: { tronco: 'jaleco' } }, 'Banco Itaúba': { nome: 'social do banco', v: { tronco: 'bancario', pernas: 'calcasocial' } },
  'Mercado Livrinho': { nome: 'polo do Mercado Livrinho', v: { tronco: 'pololivrinho' } }, 'Colégio Dona Cida': { nome: 'polo do colégio', v: { tronco: 'polocolegio' } }, iFome: { nome: 'camisa do iFome', v: { tronco: 'poloifome' } },
  'Nubanco Roxinho': { nome: 'camisa roxinha', v: { tronco: 'poloroxinho' } }, 'Thunder Motors': { nome: 'jaqueta da Thunder', v: { tronco: 'jaquetathunder' } }, 'Padaria do Osmar': { nome: 'avental da padaria', v: { tronco: 'avental', cabeca: 'chef' } },
};
export const veste = (l: Look, f?: Farda | null): Look => (f ? { ...l, veste: { ...l.veste, ...f.v } } : l);
/** À noite a escola vira faculdade, e lá ninguém usa farda. */
export const faculdade = (s: State) => s.h >= 14 && (s.h >= 17.5 || s.matriculas.some(m => m.id === 'cc' || m.id === 'ads'));
export function farda(s: State): Farda | null {
  if (s.local === 'escola') return !faculdade(s) && !s.diplomas.includes('medio') ? ESCOLAR : null; if (!s.emprego || s.emprego.remoto) return null; const f = FIRMAS[s.emprego.empresa] || null;
  if (s.local === 'escritorio') return f; return s.local === 'rua' && trilha(s) === 'outro' && util(s.dia) && s.emprego.desde <= s.dia && s.h >= 6 && s.h < 16 && s.hoje.tickets < tarefas(s) ? f : null;
}
/** Como você aparece agora. O guarda-roupa de verdade continua em s.look. */
export const visto = (s: State): Look => veste(s.look, farda(s));
