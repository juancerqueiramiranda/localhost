// Rotina: onde cada pessoa está e o que está fazendo em cada hora do dia. Sem nada de tela, dá para testar em Node.
import { criadas, ocupacao, pessoaDe } from './amor';
import { ANO, anos, podem, RECREIO, util, type Pid, type PidRua, type State } from './state';

export type Trampo = 'hospital' | 'escola' | 'onibus' | 'mercado' | 'obra' | 'costura' | 'contas' | 'cozinha' | 'eletrica' | 'salao' | 'aposentado';
/** Trabalhos do pai e da mãe: hora de sair, hora de voltar e se trabalha no sábado. */
export const TRAMPOS: Record<Trampo, { f: string; m: string; sai: number; volta: number; sab: boolean; faz: string; conta: string[] }> = {
  hospital: { f: 'Enfermeira', m: 'Enfermeiro', sai: 6.5, volta: 16, sab: false, faz: 'no hospital, de plantão', conta: ['Hoje medi a pressão de um senhor que jurava que era sono. Era pressão.', 'Nasceram três bebês no meu plantão. Um deles gritou mais que o seu avô.'] },
  escola: { f: 'Professora', m: 'Professor', sai: 6.5, volta: 14, sab: false, faz: 'na escola, dando aula', conta: ['Corrigi quarenta provas. Em uma, a resposta era um desenho de um cachorro. Dei meio ponto.', 'A turma perguntou se eu também tenho lição de casa. Tenho. São eles.'] },
  onibus: { f: 'Motorista de ônibus', m: 'Motorista de ônibus', sai: 6, volta: 15, sab: true, faz: 'no volante, na linha 404', conta: ['Uma senhora me deu bolo no ponto final. Melhor linha da cidade.', 'O GPS mandou virar onde não tem rua. Eu virei. Mentira.'] },
  mercado: { f: 'Gerente de mercado', m: 'Gerente de mercado', sai: 7.5, volta: 17, sab: true, faz: 'no mercado, conferindo estoque', conta: ['Chegou uma carga só de pepino. Ninguém pediu pepino.', 'Um cliente devolveu uma melancia porque "não combinou com a cozinha".'] },
  obra: { f: 'Mestra de obras', m: 'Mestre de obras', sai: 6.5, volta: 16.5, sab: false, faz: 'na obra', conta: ['A parede ficou reta. Chamei todo mundo para ver.', 'O engenheiro perguntou onde estava a planta. Estava segurando a porta.'] },
  costura: { f: 'Costureira', m: 'Alfaiate', sai: 0, volta: 0, sab: false, faz: 'costurando em casa', conta: ['Entreguei um vestido de noiva. Chorei mais que a noiva.', 'Tem uma calça aqui que já foi ajustada quatro vezes. Quem mudou foi o dono.'] },
  contas: { f: 'Contadora', m: 'Contador', sai: 8, volta: 18, sab: false, faz: 'no escritório de contabilidade', conta: ['Achei a diferença de dois centavos. Levou o dia inteiro. Valeu.', 'Um cliente guarda nota fiscal em pote de margarina. Está tudo em ordem, acredita?'] },
  cozinha: { f: 'Cozinheira', m: 'Cozinheiro', sai: 9, volta: 17.5, sab: true, faz: 'na cozinha do restaurante', conta: ['Fiz cento e doze pratos feitos. Em casa hoje é ovo.', 'Mudaram o cardápio. Tiraram a minha farofa. Eu vou lutar.'] },
  eletrica: { f: 'Eletricista', m: 'Eletricista', sai: 7.5, volta: 16.5, sab: false, faz: 'atendendo na rua, com a caixa de ferramentas', conta: ['O problema era a tomada. O problema é sempre a tomada.', 'Achei uma gambiarra tão bonita que tirei foto antes de desfazer.'] },
  salao: { f: 'Cabeleireira', m: 'Barbeiro', sai: 9, volta: 18, sab: true, faz: 'no salão', conta: ['Hoje eu sei a vida de sete pessoas. Não posso contar nenhuma.', 'Pediram o corte do jogador. O cabelo não ajudou, mas a intenção era boa.'] },
  aposentado: { f: 'Aposentada', m: 'Aposentado', sai: 0, volta: 0, sab: false, faz: 'aproveitando a aposentadoria', conta: ['Fui ao banco, à feira e à farmácia. Conheço todo mundo da fila.', 'Ganhei no dominó. Eles pediram revanche. Todo dia pedem.'] },
};
/** spot é um lugar da casa ou da sala. t é o bloco na rua: onde a pessoa fica e de onde se fala com ela. */
export interface Agora { onde: 'casa' | 'rua' | 'escola' | 'trabalho' | 'fora'; faz: string; spot?: string; dorme?: boolean; t?: [number, number, number, number]; ate?: number }
const hash = (t: string) => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
const sabado = (d: number) => (d - 1) % 7 === 5, domingo = (d: number) => (d - 1) % 7 === 6;
/** Pai e mãe: acordam cedo, saem para trabalhar, dividem a cozinha e dormem no quarto deles. */
export function agendaPais(s: State, q: 'mae' | 'pai'): Agora {
  const h = s.h, d = s.dia, T = TRAMPOS[(q === 'mae' ? s.familia.tmae : s.familia.tpai) || (q === 'mae' ? 'hospital' : 'onibus')], mae = q === 'mae', cozinha = (d % 2 === 0) === mae, n = mae ? 1 : 2, casa = (spot: string, faz: string, dorme = false): Agora => ({ onde: 'casa', spot, faz, dorme });
  if (h < 5.5 || h >= 23) return casa('camapais', 'dormindo', true);
  const trabalha = T.sai > 0 && (util(d) || (sabado(d) && T.sab));
  if (trabalha && h >= T.sai && h < T.volta) return { onde: 'fora', faz: T.faz, ate: T.volta };
  if (h >= 21.5) return casa('sofa' + n, 'vendo a novela, com um olho fechado');
  if (h >= 20) return casa('sofa' + n, 'vendo TV na sala');
  if (h >= 19) return casa('mesa' + n, 'jantando');
  if (h >= 18) return cozinha ? casa('fogao', 'fazendo a janta') : casa('pia', 'lavando a louça');
  if (trabalha) return h < T.sai ? (cozinha ? casa('fogao', 'passando o café') : casa('mesa' + n, 'tomando café da manhã')) : h < T.volta + 1 ? casa('banho', 'no banho, cantando') : casa(mae ? 'estante' : 'sofa2', mae ? 'lendo um livro' : 'descansando no sofá');
  if (h < 8) return cozinha ? casa('fogao', 'passando o café') : casa('mesa' + n, 'tomando café da manhã');
  if (T.sai === 0 && util(d)) return h < 12 ? (mae ? casa('mesa1', T.faz) : casa('sala2', T.faz)) : h < 13.5 ? casa('mesa' + n, 'almoçando') : h < 17 ? casa(mae ? 'mesa1' : 'sala2', T.faz) : { onde: 'rua', faz: 'comprando pão', t: mae ? [12, 6, 12, 5] : [14, 6, 14, 5] };
  if (h < 11) return mae ? { onde: 'rua', faz: domingo(d) ? 'na feira de domingo' : 'fazendo compras', t: [12, 6, 12, 5] } : casa('sala2', 'consertando alguma coisa que funcionava');
  if (h < 12) return cozinha ? casa('fogao', 'fazendo o almoço') : casa('pia', 'lavando a salada');
  if (h < 13.5) return casa('mesa' + n, domingo(d) ? 'no almoço de domingo' : 'almoçando');
  if (h < 15.5) return casa('sofa' + n, 'tirando um cochilo sentado');
  return mae ? casa('estante', 'arrumando as fotos') : { onde: 'rua', faz: 'jogando dominó na praça', t: [10, 12, 10, 13] };
}
type Faixa = [number, number, [number, number, number, number], string];
/** Quem mora no bairro: horários em dia útil, no fim de semana e onde fica no resto do tempo. */
const BAIRRO: Record<PidRua, { idade: number; u: Faixa[]; f: Faixa[]; ocup: string }> = {
  lia: { idade: 24, u: [[7, 9.5, [9, 12, 9, 13], 'desenhando os pombos na praça'], [16, 21, [9, 12, 9, 13], 'desenhando na praça']], f: [[9, 20, [9, 12, 9, 13], 'desenhando na praça']], ocup: 'no estúdio, desenhando telas' },
  bia: { idade: 26, u: [[6.5, 8.5, [19, 12, 19, 13], 'passeando com os cachorros'], [16.5, 21, [19, 12, 19, 13], 'na praça, com os cachorros']], f: [[8, 20.5, [19, 12, 19, 13], 'na praça, com os cachorros']], ocup: 'na clínica, atendendo um papagaio' },
  duda: { idade: 23, u: [[6, 10, [13, 13, 13, 12], 'treinando na praça'], [15.5, 20.5, [11, 5, 11, 6], 'em frente à padaria']], f: [[8, 12, [13, 13, 13, 12], 'treinando na praça'], [12, 20, [11, 5, 11, 6], 'em frente à padaria']], ocup: 'na academia, dando aula' },
  teo: { idade: 25, u: [[14, 22, [24, 12, 24, 13], 'tocando violão na praça']], f: [[11, 22, [24, 12, 24, 13], 'tocando violão na praça']], ocup: 'dormindo até tarde e chamando de ensaio' },
  rafa: { idade: 27, u: [[6, 7.5, [28, 6, 27, 6], 'esperando o ônibus'], [16.5, 20, [28, 6, 27, 6], 'no ponto de ônibus, lendo']], f: [[10, 19, [36, 13, 36, 12], 'lendo na praça']], ocup: 'na escola, explicando a Revolução' },
  malu: { idade: 24, u: [[9, 12, [44, 13, 44, 12], 'fotografando a praça'], [16, 21, [47, 6, 47, 7], 'fotografando a rua']], f: [[8, 11, [44, 13, 44, 12], 'fotografando a praça'], [11, 21, [47, 6, 47, 7], 'fotografando a rua']], ocup: 'num ensaio de fotos' },
  breno: { idade: 28, u: [[7, 10, [36, 13, 36, 12], 'correndo na praça'], [16, 21.5, [39, 5, 39, 6], 'na calçada, com o gato da árvore']], f: [[9, 21, [39, 5, 39, 6], 'na calçada, com o gato da árvore']], ocup: 'no quartel, de plantão' },
};
/** Pontos da rua para as pessoas criadas pelo jogador. */
const PONTOS: [number, number, number, number][] = [[33, 6, 33, 5], [28, 13, 28, 12], [4, 12, 4, 13], [50, 13, 50, 12], [43, 6, 43, 7], [17, 13, 18, 13]];
export const idadeDe = (s: State, p: Pid) => { const a = pessoaDe(s, p); return (a ? a.idade0 ?? s.idade0 : BAIRRO[p as PidRua]?.idade ?? 24) + Math.floor((s.dia - 1) / ANO); };
export const parente = (s: State, p: Pid) => { const r = pessoaDe(s, p)?.rel; return r === 'irmao' || r === 'primo'; };
/** Por que vocês não podem namorar agora. Vazio quando podem. */
export function impede(s: State, p: Pid): string {
  const a = anos(s), b = idadeDe(s, p), nome = pessoaDe(s, p)?.nome || '';
  if (parente(s, p)) return 'Vocês são família.';
  if (podem(a, b)) return ''; if (a < 16) return 'Namoro, só a partir dos 16 anos. Até lá, é amizade.';
  if (b < 16) return `${nome || 'Essa pessoa'} tem ${b} anos. Entre vocês, é amizade.`;
  return a < 18 ? 'Com 16 ou 17 anos, dá para namorar quem também tem 16 ou 17.' : `${nome || 'Essa pessoa'} ainda não tem 18 anos. Entre vocês, é amizade.`;
}
export const moraJunto = (s: State, p: Pid) => s.par === p && s.fase !== 'namoro' && s.fase !== 'solteiro';
export const irmaos = (s: State) => criadas(s).filter(g => g.rel === 'irmao').slice(0, 2);
/** Rotina de quem convive com você: vizinhança, escola, trabalho e casa. */
export function agora(s: State, p: Pid): Agora {
  const h = s.h, u = util(s.dia), a = pessoaDe(s, p), n = idadeDe(s, p), junto = moraJunto(s, p), irmao = a?.rel === 'irmao' && s.idade0 + 0 >= 0;
  const casa = (spot: string, faz: string, dorme = false): Agora => ({ onde: 'casa', spot, faz, dorme }), fora = (faz: string, ate?: number): Agora => ({ onde: 'fora', faz, ate });
  if (s.passeio?.com === p && s.local === 'passeio') return fora('com você');
  if (junto) {
    const par = s.dia % 2 === 0; if (h < 6.5 || h >= 23) return casa('camapar', 'dormindo', true); if (h < 8) return casa('mesa1', 'tomando café da manhã');
    if (u && h < 17.5) return fora(a && a.carreira < 0 ? 'na faculdade' : a ? `trabalhando. ${ocupacao(a)}` : BAIRRO[p as PidRua].ocup, 17.5);
    if (h >= 18.5 && h < 19.5) return par ? casa('fogao', 'fazendo a janta') : casa('pia', 'lavando a louça'); if (h >= 19.5 && h < 20.5) return casa('mesa1', 'jantando'); if (h >= 17.5) return casa('sofa1', 'no sofá, descansando');
    return h < 11 ? casa('quintal', 'aproveitando a manhã') : h < 13.5 ? casa('mesa1', 'almoçando') : casa(par ? 'estante' : 'sofa1', par ? 'lendo' : 'vendo uma série');
  }
  const mora: Agora = irmao ? casa('irmao', 'no quarto, com fone no máximo') : fora('em casa');
  if (h < 6 || h >= (n < 18 ? 22 : 23.5)) return irmao ? casa('camairmao', 'dormindo', true) : { ...fora('dormindo'), dorme: true };
  if (!a) { const B = BAIRRO[p as PidRua], f = (u ? B.u : B.f).find(x => h >= x[0] && h < x[1]); return f ? { onde: 'rua', faz: f[3], t: f[2], ate: f[1] } : u && h < 18 ? fora(B.ocup, (B.u.find(x => x[0] > h) || [0])[0] || undefined) : fora('em casa'); }
  const k = Math.max(0, criadas(s).findIndex(g => g.id === p)), t = PONTOS[k % PONTOS.length], naRua = (faz: string, ate: number): Agora => ({ onde: 'rua', faz, t, ate });
  if (irmao && h < 6.5) return casa('mesa3', 'tomando café da manhã, sem falar com ninguém');
  if (u) {
    if (n < 18 && h >= 6.5 && h < 7) return fora('indo para a escola', 7);
    if (n < 18 && h >= 7 && h < 12) return a.onde === 'escola' || irmao || a.rel === 'colega' ? { onde: 'escola', faz: h >= RECREIO && h < 10.5 ? 'no recreio' : 'na aula', ate: 12 } : fora('na escola do outro bairro', 12);
    if (n >= 18 && a.carreira >= 0 && h >= 8 && h < 17) return a.onde === 'trabalho' ? { onde: 'trabalho', faz: 'no trabalho', ate: 17 } : fora(`trabalhando. ${ocupacao(a)}`, 17);
    if (n >= 18 && a.carreira < 0) { if (a.onde === 'faculdade' && h >= 18 && h < 22) return { onde: 'escola', faz: 'na faculdade', ate: 22 }; if (a.onde === 'trabalho' && h >= 8 && h < 17) return { onde: 'trabalho', faz: 'no estágio', ate: 17 }; if (a.onde !== 'faculdade' && h >= 8 && h < 13) return fora('na faculdade', 13); }
    if (h >= (n < 18 ? 14.5 : a.onde === 'faculdade' ? 14 : 17) && h < (n < 18 ? 19 : 21)) return naRua('dando uma volta no bairro', n < 18 ? 19 : 21);
    return mora;
  }
  if (irmao && h >= 19.5 && h < 21) return casa('sofa3', 'disputando o controle da TV'); return h >= 10 && h < (n < 18 ? 19 : 21) && hash(p + s.dia) > .12 ? naRua(hash(s.dia + p) > .5 ? 'de bobeira na praça' : 'dando uma volta no bairro', n < 18 ? 19 : 21) : mora;
}
/** Filhos: escola de manhã, brincadeira à tarde e cama cedo. */
export function agendaFilho(s: State, i: number, fase: 'bebê' | 'criança' | 'adolescente'): Agora {
  const h = s.h, c = (spot: string, faz: string, dorme = false): Agora => ({ onde: 'casa', spot, faz, dorme }); if (fase === 'bebê') return c('berco' + i, 'no berço', h < 7 || h >= 20);
  if (h < 6 || h >= (fase === 'criança' ? 21 : 22.5)) return c('camaf' + i, 'dormindo', true); if (util(s.dia) && h >= 6.5 && h < 12.5) return { onde: 'fora', faz: 'na escola', ate: 12.5 };
  if (h >= 19 && h < 20.5) return c('sofa3', 'vendo desenho'); if (h >= 14 && h < 17 && s.casa >= 2) return c('brinca' + i, 'brincando lá fora'); return c('chao' + i, fase === 'criança' ? 'brincando no quarto' : 'no quarto, de porta aberta porque você pediu');
}
export const online = (s: State, p: Pid) => { const a = agora(s, p); return a.dorme ? 'dormindo' : a.onde === 'escola' && a.faz !== 'no recreio' ? 'na aula' : a.onde === 'trabalho' || /trabalhando|estúdio|clínica|plantão|academia|ensaio|explicando/.test(a.faz) ? 'no trabalho' : 'online'; };
