// Trabalho remoto: o notebook que a firma manda pelo correio e os dias em que ela pede hora marcada. Fora isso, o horário é livre.
import type { Look, State } from './state';
import * as R from './state';
import { hash, FIRMAS } from './empregos';
import { firma, moveis } from './coisas';
import { sprite } from './px';
import { sincroniza } from './grupos';
import { manda } from './falai';
import { aviso, chips, fala } from './ui';
import { som } from './audio';

const cor = (s: State) => FIRMAS[s.emprego?.empresa || '']?.placa || '#2f5fa8';
firma.cor = cor;
Object.assign(moveis, {
  // Só o notebook, em tamanho maior, para as conversas
  notefirma: s => sprite(50, 36, p => {
    const c = cor(s); p.cx('#4b4654', 6, 1, 38, 26); p.g('#0f3340', 8, 3, 34, 21); p.g(c, 8, 3, 34, 5); p.g('#fff8ea', 10, 5, 9, 1); p.f('#fff8ea', f => f.r(38, 4, 3, 3), { sombra: 0 }); for (let i = 0; i < 4; i++) { p.g(['#7fe3c8', '#f4b942', '#9fc4ff', '#7fe3c8'][i], 11, 11 + i * 3, 9 + (i * 5) % 9, 1); p.g('#fff8ea', 31, 11 + i * 3, 8, 1, .6); }
    p.f('#8d94a3', f => f.g([5, 27, 45, 27, 49, 34, 1, 34]), { raio: 2 }); for (let i = 0; i < 17; i++) p.g('#4b4654', 8 + i * 2, 29, 1, 1); p.g('#f4c542', 40, 31, 5, 2);
  }),
  encomenda: s => sprite(46, 40, p => { p.cx('#c9995e', 0, 8, 46, 31, (x, y) => ((x + y * 3) % 11 === 0 ? -1 : 0)); p.f('#dcb27c', f => f.g([5, 0, 41, 0, 46, 9, 0, 9]), { raio: 2 }); p.g('#efe0b8', 19, 0, 8, 39, .85); p.cx('#fff8ea', 4, 16, 13, 11); p.g('#8d94a3', 6, 19, 9, 1); p.g('#8d94a3', 6, 21, 7, 1); p.g('#3b3643', 6, 24, 9, 2); p.cx(cor(s), 30, 18, 12, 10); p.g('#fff8ea', 33, 21, 6, 1); p.g('#fff8ea', 33, 24, 4, 1); p.g('#e5483f', 30, 32, 12, 2); }),
} as Record<string, (s: State) => HTMLCanvasElement>);

/** O notebook da firma: a caminho, na caixa ainda fechada, na mesa do setup ou guardado como reserva. */
export const caixa = (s: State) => { const e = s.emprego; return !!e?.remoto && !e.na && (e.nd ?? 0) <= s.dia; };
export const temNote = (s: State) => !!s.emprego?.remoto && !!s.emprego.na;
/** Toca a campainha uma vez quando a encomenda chega. Vale também para quem foi contratado antes de o correio existir no jogo. */
export async function correio(s: State) {
  const e = s.emprego; if (!e?.remoto || e.na || s.local !== 'casa') return; e.nd ??= s.dia; if (e.nd > s.dia || s.flags.campainha === e.nd) return; s.flags.campainha = e.nd; som('porta');
  await aviso('Correio', `"Encomenda para ${s.nome}! Assina aqui, aqui e aqui." É uma caixa da ${e.empresa}, e está ao lado da porta.`, moveis.encomenda(s));
}
/** Tira da mesa ou devolve para ela. O trabalho remoto funciona dos dois jeitos: guardado, as tarefas saem pelo seu computador. */
export function guardaNote(s: State, guardar: boolean) { const e = s.emprego!; if (guardar) e.ng = 1; else delete e.ng; som('porta'); }
export const seuPc = (s: State) => (s.setup.pc ? 'computador' : 'notebook lenhado');
export async function abreCaixa(s: State) {
  const e = s.emprego!, i = await fala('Caixa da ' + e.empresa, `Tem etiqueta de "frágil" nos seis lados. Alguém escreveu "é sério" embaixo. Onde fica o notebook da firma?`, [{ t: 'Na mesa, ao lado do seu', sub: 'Os dois montados, 30 min' }, { t: 'Guardar como reserva', sub: `Você trabalha pelo seu ${seuPc(s)}, 30 min` }, { t: 'Depois eu abro' }], moveis.encomenda(s), true); if (i !== 0 && i !== 1) return;
  e.na = 1; if (i) e.ng = 1; s.h += .5; som('nivel'); chips([{ t: 'Notebook da firma', bom: true }, ...R.aplica(s, { exp: 25, estresse: -6 })]);
  await aviso('Notebook da firma', `Notebook, carregador, crachá e onze adesivos da ${e.empresa}. ${s.pet.nome} ficou com a caixa. ${i ? `Ele ficou guardado na gaveta da mesa. As tarefas da firma aparecem no seu ${seuPc(s)}, e dá para pegar o notebook quando quiser.` : `Ele está na sua mesa, ao lado do seu ${seuPc(s)}: dá para trabalhar por qualquer um dos dois.`}`, moveis.notefirma(s));
}
export const devolve = (s: State) => (temNote(s) ? `O notebook voltou para a ${s.emprego!.empresa} pelo correio. Os adesivos ficaram.` : '');

export interface Pedido { k: 'reuniao' | 'expediente'; h: number; ate: number }
/** O remoto é livre. De vez em quando a empresa pede uma reunião ou um dia de expediente, sempre fora do horário da escola e da faculdade. */
export function pedido(s: State, dia = s.dia): Pedido | null {
  const e = s.emprego; if (!e?.remoto || !R.util(dia) || dia < e.desde + 2) return null; const w = Math.floor((dia - 1) / 7), d = (dia - 1) % 7, r = (k: string) => hash(e.empresa + k + w), cedo = s.matriculas.some(m => R.CURSOS[m.id].turno === 'manhã'), jovem = R.tarefas(s) < 2;
  const reu = r('reu') < .8 ? Math.floor(r('dia') * 5) : -1, exp = !jovem && r('exp') < .3 ? (Math.floor(r('dia') * 5) + 2) % 5 : -1;
  if (d === reu) { const l = cedo ? [14, 15, 16] : [9, 10, 11, 14, 15, 16]; const h = l[Math.floor(r('hora') * l.length)]; return { k: 'reuniao', h, ate: h + .75 }; } return d === exp && !cedo ? { k: 'expediente', h: 9, ate: 18 } : null;
}
export const reuniaoAberta = (s: State) => { const p = pedido(s); return p?.k === 'reuniao' && s.h <= p.ate && !s.hoje.papo.includes('reuniao') ? p : null; };
const fez = (s: State) => s.hoje.papo.filter(x => x === 'noexp').length;
/** Conta a tarefa feita dentro do expediente pedido. */
export function contaExpediente(s: State, comeco: number) { const p = pedido(s); if (p?.k === 'expediente' && comeco >= p.h - .01 && comeco < p.ate) s.hoje.papo.push('noexp'); }
export const faltaExpediente = (s: State) => { const p = pedido(s); return p?.k === 'expediente' && s.h < p.ate && fez(s) < R.tarefas(s) ? p : null; };

/** De manhã, o RH avisa pelo grupo e a linha aparece no resumo do dia. */
export function avisaPedido(s: State): R.Linha | null {
  const p = pedido(s), e = s.emprego; if (!p || !e) return null; const t = p.k === 'reuniao' ? `Reunião hoje às ${R.hora(p.h)}. É por vídeo, dura uma hora.` : `Hoje a gente precisa de todo mundo online das ${R.hora(p.h)} às ${R.hora(p.ate)}.`;
  if (sincroniza(s).includes('g_trampo')) manda(s, 'g_trampo', t, 'RH'); return { t: p.k === 'reuniao' ? `A ${e.empresa} marcou uma reunião hoje, às ${R.hora(p.h)}. É pelo computador de casa.` : `A ${e.empresa} pediu expediente hoje: as tarefas são entre ${R.hora(p.h)} e ${R.hora(p.ate)}.`, bom: true };
}
/** No fim do dia: quem faltou ao que a empresa pediu perde desempenho. Nos outros dias, nada muda. */
export function fechaPedido(s: State): R.Linha | null {
  const p = pedido(s), e = s.emprego; if (!p || !e || (p.k === 'expediente' && !s.hoje.foi)) return null;
  if (p.k === 'reuniao') { if (s.hoje.papo.includes('reuniao')) return null; R.aplica(s, { desempenho: -4 }); return { t: `Você perdeu a reunião da ${e.empresa}. A cadeira vazia apareceu na gravação.`, bom: false }; }
  const ok = fez(s) >= R.tarefas(s); R.aplica(s, { desempenho: ok ? 3 : -3 }); return ok ? { t: `Você cobriu o expediente que a ${e.empresa} pediu. Anotaram.`, bom: true } : { t: `A ${e.empresa} pediu expediente, e parte das tarefas ficou fora do horário.`, bom: false };
}
const PAUTAS: { q: string; t: string; ops: [string, number, number, string][] }[] = [
  { q: 'Alinhamento do alinhamento', t: 'Vinte pessoas, dezenove microfones abertos e um liquidificador ao fundo.', ops: [['Resumir em três frases o que ficou decidido', 3, 3, 'Silêncio. Depois, aplausos. Ninguém nunca tinha feito isso.'], ['Ouvir com a câmera ligada', 1, 1, 'Você balançou a cabeça 214 vezes. Pareceu muito engajamento.'], ['Desligar a câmera e lavar a louça', -1, -5, 'Perguntaram a sua opinião. Você respondeu com barulho de panela.']] },
  { q: 'Apresentação de resultados', t: 'O gráfico sobe, desce e depois sai da tela.', ops: [['Perguntar o que é o eixo vertical', 3, 2, 'Ninguém sabia. O gráfico foi corrigido e o seu nome foi citado.'], ['Mandar um joinha no momento certo', 1, -1, 'O joinha subiu flutuando pela tela. Momento bonito.'], ['Responder e-mail enquanto isso', 0, 2, 'Você mandou o e-mail para a reunião inteira.']] },
  { q: 'Conversa com o cliente', t: 'O cliente quer uma coisa simples, igual a tudo que existe, só que melhor.', ops: [['Anotar e propor uma primeira parte pequena', 3, 3, 'O cliente disse "é isso!". O time respirou.'], ['Deixar a liderança falar', 1, 0, 'Você aprendeu quatro jeitos educados de dizer não.'], ['Prometer para amanhã', -2, 7, 'Todo mundo do seu time ficou em silêncio no mesmo segundo.']] },
  { q: 'Retrospectiva do mês', t: 'Três colunas: o que foi bom, o que foi ruim e "outros", que já tem 40 bilhetes.', ops: [['Elogiar alguém do time pelo nome', 3, -3, 'A pessoa ficou sem graça. No melhor sentido.'], ['Sugerir menos reuniões', 2, -2, 'Marcaram uma reunião para discutir a ideia.'], ['Escrever "tudo ótimo" em um bilhete', 0, 0, 'O seu bilhete foi parar na coluna "outros".']] },
];
export async function reuniao(s: State, cara: Look) {
  const p = pedido(s)!, tarde = s.h > p.h + .01, P = PAUTAS[(s.flags.pauta || 0) % PAUTAS.length]; s.flags.pauta = (s.flags.pauta || 0) + 1; if (s.h < p.h) s.h = p.h;
  s.hoje.papo.push('reuniao'); s.hoje.foi = true; const i = await fala(P.q, (tarde ? '"Olha quem chegou! A gente já tinha começado." ' : s.setup.camera ? 'A sua imagem está nítida. Dá para ver até a louça. ' : '') + P.t, P.ops.map(o => ({ t: o[0] })), cara), o = P.ops[i];
  s.h += 1; chips(R.aplica(s, { desempenho: o[1] - (tarde ? 1 : 0), estresse: o[2], exp: 14, energia: -4 })); som(o[1] > 0 ? 'certo' : 'toque'); await aviso(P.q, o[3], cara);
}
