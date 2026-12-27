// A sede da sua empresa: a sala no Centro, com a sua cor, o seu nome na parede e a equipe trabalhando.
import { AJUDANTES, util, type Look, type State } from './state';
import { CORES, ehObra, frente, nomeObra, pct, reuniaoTime, cliente, alvo } from './empresa';
import { cla, esc, sprite } from './px';
import { letreiro, type Tema } from './lugares';
import { moveis } from './coisas';
import { quem } from './data';
import { agora } from './rotina';
import { comEstac, poeEstac } from './estac';
import type { Planta } from './planta';
import { NPCS, type Mundo } from './world';
import { rosto } from './entrevista';
import { menu } from './extras';
import { aviso, chips, fala, hud, jogoFlow, type Escolha } from './ui';
import { som } from './audio';
import * as R from './state';

export const cor = (s: State) => CORES[s.firma?.cor || 0] || CORES[0];
const ROSTOS: Record<string, Look> = {
  nina: { pele: 3, cabelo: 22, cor: 0, camisa: 3, oculos: true, cilios: true, veste: { bolsa: 'mochila' } }, iris: { pele: 1, cabelo: 14, cor: 3, camisa: 6, oculos: false, cilios: true, corpo: 1, veste: { tronco: 'cardigan' } },
  elias: { pele: 4, cabelo: 11, cor: 0, camisa: 2, oculos: false, barba: 1, veste: { tronco: 'terno' } }, sol: { pele: 2, cabelo: 27, cor: 2, camisa: 4, oculos: false, cilios: true, corpo: 2, veste: { fone: 'concha' } },
};
export const cara = (e: string): Look => (e === 'davi' || e === 'caio' ? NPCS[e] : ROSTOS[e]);
const sala = (s: State): Tema => ({ piso: cor(s).piso, parede: cor(s).parede, rodape: cor(s).c, jeito: 'carpete', papel: s.firma!.sede > 1 ? 'liso' : 'tijolo' }), copa: Tema = { piso: '#d9d3c6', parede: '#f0c66e', rodape: '#fff3dc', jeito: 'azulejo', papel: 'ladrilho' };
/** A sala pequena tem dois cômodos. O andar inteiro tem quatro. */
export function plantaSede(s: State): Planta {
  if (s.firma!.sede < 2) return comEstac({ W: 23, H: 10, salas: [{ id: 'mesas', nome: 'Sua sala', x: 0, y: 0, w: 16, h: 10, tema: sala(s), jan: [[11, 2.4]] }, { id: 'copa', nome: 'Copa', x: 16, y: 0, w: 7, h: 10, tema: copa, jan: [[3.6, 2]] }], arcos: [], vaos: [[16, 5, 3]] }, 'estac-firma', 13);
  return comEstac({ W: 30, H: 18, salas: [{ id: 'mesas', nome: 'Escritório', x: 0, y: 0, w: 20, h: 10, tema: sala(s), jan: [[12, 4]] }, { id: 'copa', nome: 'Copa', x: 20, y: 0, w: 10, h: 10, tema: copa, jan: [[6.2, 2.4]] },
    { id: 'reuniao', nome: 'Sala de reunião', x: 0, y: 10, w: 13, h: 8, tema: { piso: '#5b6478', parede: cla(cor(s).c, .5), rodape: '#fff3dc', jeito: 'carpete' }, enf: [['nuvem', .8, 16]] }, { id: 'folga', nome: 'Espaço da equipe', x: 13, y: 10, w: 17, h: 8, tema: { piso: '#8a6a58', parede: '#efd9b8', rodape: cor(s).c, jeito: 'taco', papel: 'listra' }, enf: [['banda', 9, 14], ['flamula', 13.4, 6]] }], arcos: [[8, 10], [21, 10]], vaos: [[20, 5, 3], [13, 14, 3]] }, 'estac-firma', 17);
}
Object.assign(moveis, {
  marcasede: (s: State) => { const C = cor(s), c = sprite(196, 44, p => { p.cx(C.c, 0, 0, 196, 44); p.g(cla(C.c, .3), 3, 3, 190, 2); p.g(esc(C.c, .3), 3, 39, 190, 2); p.cx('#fff3dc', 8, 9, 26, 26); p.g(C.c, 13, 15, 4, 3); p.g(C.c, 17, 18, 4, 3); p.g(C.c, 13, 21, 4, 3); p.g(C.c, 21, 26, 8, 3); }); letreiro(c.getContext('2d')!, s.empresa, 114, 7, '#fff8ea', 148, 32); return c; },
  kanban: (s: State) => sprite(108, 56, p => { p.cx('#8d94a3', 0, 0, 108, 54); p.g('#fdfaf2', 3, 3, 102, 46); p.g('#d5dbe2', 36, 6, 2, 40); p.g('#d5dbe2', 70, 6, 2, 40); for (const [x, c] of [[8, '#e5483f'], [42, '#f4b942'], [76, '#3b9158']] as const) p.g(c, x, 6, 22, 3); const x = frente(s), v = x ? (ehObra(x) ? pct(x) : Math.floor(x.prog / R.TIPOS[x.tipo].alvo * 100)) : 0, n = x ? 6 : 0, f = Math.round(v / 100 * n); for (let i = 0; i < n; i++) { const col = i < f ? 2 : i < f + 2 ? 1 : 0, k = [i - f - 2, i - f, i][col]; p.cx(['#f08a7a', '#f4d27a', '#9fd6a8'][col], 8 + col * 34 + (k % 2) * 12, 14 + Math.floor(k / 2) * 11, 9, 8); } }),
} as Record<string, (s: State) => HTMLCanvasElement>);

/** Onde ficam as mesas. A primeira é de quem joga. */
export const mesasSede = (s: State): [number, number][] => (s.firma!.sede > 1 ? [[3, 7], [7, 7], [11, 7], [15, 7], [6, 4], [10, 4], [14, 4]] : [[2, 7], [6, 7], [10, 7], [6, 4], [10, 4]]);
export const aberta = (s: State) => util(s.dia) && s.h >= 8 && s.h < 18;
/** Quem está na sede agora. De noite e no fim de semana, ela é só sua. */
export function cenaSede(m: Mundo, s: State): [number, number] {
  const g = s.firma!.sede > 1, P = plantaSede(s); m.planta(P); poeEstac(m, s, P.H - 8, g ? 17 : 13, s.empresa); const O = m.sala('mesas')!, K = m.sala('copa')!, on = aberta(s), almoco = s.h >= 12 && s.h < 13.5, C = cor(s);
  const px = g ? 17 : 14; O.m('marcasede', g ? 74 : 60, 36); m.poe('portas', moveis.porta(s), px * 16 - 6, 48, 40); m.alvos.push({ id: 'sair', nome: 'Saída', tx: px, ty: 3, x: px * 16 + 4, y: 12 }); m.pt.porta = [px, 3];
  O.m('kanban', 4, 52, undefined, ['kanban', 'Quadro da equipe', 1, 3]); O.m('planta', 1, 158, [0, 9, 1, 1]);
  const mesas = mesasSede(s); for (const [x, y] of mesas) m.movel('mesafirma', x * 16 - 4, (y + 1) * 16 + 2, [x, y, 2, 1]);
  const [ex, ey] = mesas[0]; m.poe('cad', moveis.cadeira({ ...s, setup: { ...s.setup, cadeira: Math.max(1, s.setup.cadeira) } }), ex * 16 + 5, ey * 16, ey * 16 - 12); m.alvos.push({ id: 'mesa', nome: 'Sua mesa', tx: ex, ty: ey - 1, x: ex * 16 + 16, y: ey * 16 - 14 }); m.glow(ex * 16 + 16, ey * 16 - 4, '#4fd0c0', .8);
  K.m('cafeteira', 6, 66, [0, 3, 3, 1], ['cafe', 'Café', 1, 4]); K.m('bebedouro', (g ? 5 : 3) * 16 + 8, 66, [g ? 5 : 3, 3, 1, 1], ['s_agua', 'Bebedouro', g ? 5 : 3, 4]); K.m('geladeira', (g ? 8 : 5) * 16 + 2, 66, [g ? 8 : 5, 3, 1, 1]); K.m('mesajantar', (g ? 3 : 2) * 16 + 6, 122, [g ? 3 : 2, 6, 3, 1], ['s_almoco', 'Mesa da copa', g ? 4 : 3, 7]); K.g(60, 70, '#ffb45c', 1.2);
  if (g) { const M = m.sala('reuniao')!, D = m.sala('folga')!; M.m('lousab', 10, 70, [0, 3, 3, 1]); M.m('reuniao', 4 * 16, 108, [4, 5, 4, 1], ['s_reuniao', 'Mesa de reunião', 5, 6]); M.m('rack', 11 * 16 - 2, 68, [11, 3, 1, 1]); M.m('planta', 2, 126, [0, 7, 1, 1]); D.t(2 * 16, 78, 78, 40, C.c); D.m('pingue', 2 * 16 + 8, 112, [2, 5, 4, 1], ['s_pingue', 'Pingue-pongue', 3, 6]); D.m('sofa', 11 * 16, 74, [11, 3, 3, 1], ['s_sofa', 'Sofá', 12, 4]); D.m('puff', 14 * 16 + 8, 114, [14, 6, 2, 1]); D.m('planta', 16 * 16 - 3, 126, [16, 7, 1, 1]); } else O.m('puff', 13 * 16 - 6, 158, [12, 9, 2, 1]);
  if (!on) return [px, 4];
  const lugar = mesas.slice(1), X = K.x, ca: [number, number][] = g ? [[X + 2, 8], [X + 6, 8], [X + 7, 6], [X + 1, 6], [X + 4, 5], [X + 8, 8]] : [[X + 1, 8], [X + 5, 8], [X + 5, 6], [X + 1, 6], [X + 3, 5]];
  s.equipe.forEach((e, i) => { const a = AJUDANTES.find(a => a.id === e)!, [x, y] = lugar[i % lugar.length]; if (almoco && ca[i]) m.npc('t_' + e, a.nome, cara(e), ...ca[i]); else m.npc('t_' + e, a.nome, cara(e), x, y - 1, x + 1, y - 1); });
  if (!almoco) { (s.socios || []).forEach((q, i) => { const ag = agora(s, q.p); if (ag.dorme || s.passeio?.com === q.p) return; const Q = quem(s, q.p); m.npc(q.p, Q.nome, Q.look, ...((g ? [[19, 4], [2, 5]] : [[4, 4], [14, 7]])[i] as [number, number])); }); const o = s.firma!.ped[0]; if (o && s.h >= 9 && s.h < 17) m.npc('s_cliente', cliente(o), rosto(cliente(o), 'rh'), g ? 18 : 12, g ? 6 : 5); }
  return [px, 4];
}
const um = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const PAPO: Record<string, string[]> = {
  nina: ['Descobri que o erro era meu. Aí descobri que era seu. Aí era nosso de novo.', 'Posso perguntar uma coisa? Na verdade são onze.', 'Anotei tudo o que você falou. Inclusive o espirro.'],
  davi: ['Trouxe pipoca. Não é reunião, é só pipoca.', 'Lembra da Nuvemzinha? Aqui o café é pior. Mas o chefe é melhor.', 'Ter o seu nome na parede é estranho. Bonito, mas estranho.'],
  caio: ['Reescrevi o login. E o cadastro. E um pedaço do que eu tinha reescrito ontem.', 'Seu código melhorou. Não deixa isso subir à cabeça.', 'Fechei a porta porque estou compilando. A porta compila comigo.'],
  iris: ['Troquei o cinza por outro cinza. Você vai sentir.', 'O cliente pediu para aumentar a logo. Eu respirei fundo e aumentei o resto.', 'Este botão está dois pixels triste. Pronto, agora não.'],
  elias: ['Cliente bom é igual pastel: tem que pegar quente.', 'Liguei para doze pessoas hoje. Uma era engano e virou cliente.', 'Eu não vendo sistema. Eu vendo sossego. O sistema vai junto.'],
  sol: ['A pessoa desligou o monitor e achou que tinha apagado a internet. Resolvido.', 'Hoje me agradeceram três vezes. Vou emoldurar.', 'Bug pequeno a gente resolve com carinho. Bug grande, também, mas demora.'],
};
/** O que acontece na sede, fora a sua mesa. Devolve falso se o alvo não é daqui. */
export async function agirSede(s: State, id: string, abre: (aba: 'projetos' | 'clientes') => Promise<unknown>): Promise<boolean> {
  const n = (...a: Parameters<typeof menu> extends [State, ...infer T] ? T : never) => menu(s, ...a), cheio = s.hoje.refeicoes >= 3 ? 'Você não aguenta mais nada hoje' : '', time = s.equipe.length + (s.socios?.length || 0), vazio = !aberta(s) ? 'A equipe só chega de segunda a sexta, das 8:00 às 18:00' : !time ? 'Você ainda não tem equipe' : '';
  if (id === 'kanban' || id === 's_reuniao') {
    const x = frente(s), t = x ? `Em andamento: ${ehObra(x) ? `${nomeObra(x)}, ${pct(x)}%. Entrega no dia ${x.ate}` : `${x.nome}, ${Math.floor(x.prog / R.TIPOS[x.tipo].alvo * 100)}%`}.` : 'Quadro limpo. Nenhum projeto em andamento.', ja = s.hoje.papo.includes('timao');
    const i = await fala(id === 'kanban' ? 'Quadro da equipe' : 'Mesa de reunião', t, [{ t: 'Fazer a reunião da equipe', sub: ja ? 'A de hoje já foi' : vazio || '1h, faz o projeto andar', dis: ja || !!vazio }, { t: 'Ver os projetos da empresa' }], null, true); if (i === 0) { const r = reuniaoTime(s); som('certo'); chips(r.c); hud(s); await aviso('Reunião da equipe', r.t); } if (i === 1) await abre('projetos'); return true;
  }
  if (id === 's_cliente') { await abre('clientes'); return true; }
  if (id.startsWith('t_')) {
    const e = id.slice(2), a = AJUDANTES.find(a => a.id === e)!, ja = s.hoje.papo.includes(id), aj = s.hoje.papo.includes('aj' + e), x = frente(s), o: Escolha[] = [{ t: 'Conversar', sub: ja ? 'Vocês já conversaram hoje' : '30 min', dis: ja }, { t: 'Fazer uma dupla no projeto', sub: aj ? 'A dupla de hoje já foi' : !x ? 'Nenhum projeto em andamento' : `1h. ${ehObra(x) ? nomeObra(x) : x.nome}`, dis: aj || !x || s.energia < 8 }];
    const i = await fala(a.nome, a.desc, o, cara(e), true); if (i === 0) { s.hoje.papo.push(id); s.h += .5; chips(R.aplica(s, { estresse: -5, exp: 6, ...(e === 'davi' ? { davi: 1 } : e === 'caio' ? { caio: 1 } : {}) })); await aviso(a.nome, um(PAPO[e]), cara(e)); }
    if (i === 1 && x) { s.hoje.papo.push('aj' + e); s.h += 1; const v = 5 + Math.round(a.pts * .5); if (ehObra(x)) { const p = x.p || 0; x.p = Math.min(alvo(x), p + v); chips([{ t: `+${Math.round((x.p - p) / alvo(x) * 100)}% ${nomeObra(x)}`, bom: true }, ...R.aplica(s, { energia: -7, exp: 14 })]); } else chips(R.aplica(s, { projeto: v, energia: -7, exp: 14 })); som('certo'); await aviso(a.nome, um(['Duas cabeças, um teclado e nenhuma briga. Recorde da casa.', 'Você digitou, a outra pessoa apontou o ponto e vírgula. É assim que se faz.', 'Ficou bom. Ficou bom mesmo. Ninguém mexe.']), cara(e)); } return true;
  }
  if (id === 's_agua') { await n('Bebedouro', time ? 'A fofoca aqui é sobre você. Todo mundo disfarça mal.' : 'Só você e o galão.', [{ t: 'Beber água', h: .25, dia: 'aguasede', d: { energia: 3, estresse: -3 }, r: 'Gelada. Você pagou por este bebedouro. O gosto é outro.' }]); return true; }
  if (id === 's_almoco') { const meio = s.h >= 11.5 && s.h < 14; await n('Mesa da copa', meio ? 'Cada um trouxe a sua marmita. A sua é a que tem um post-it escrito "não".' : 'Fora do almoço, vira mesa de ideias.', [{ t: time && !vazio ? 'Almoçar com a equipe' : 'Almoçar', h: 1, preco: 22, dia: 'almoco', dis: cheio || (meio ? '' : 'Das 11:30 às 14:00'), d: { energia: 20, estresse: time && !vazio ? -10 : -4, exp: 8 }, r: 'Ninguém falou de prazo por quarenta minutos. Foi lindo.', faz: () => { s.hoje.refeicoes++; } }]); return true; }
  if (id === 's_sofa') { await n('Sofá', 'O primeiro móvel que você comprou com dinheiro da empresa.', [{ t: 'Cochilar vinte minutos', h: .5, dia: 'cochilosede', d: { energia: 12 }, r: 'Vantagem de ter empresa: ninguém tira foto. Tiraram.' }]); return true; }
  if (id === 's_pingue') { await n('Pingue-pongue', 'O ranking está na parede. Você está em quarto.', [{ t: 'Jogar uma partida', h: .5, dia: 'pingue', cansa: 6, dis: vazio, faz: async () => { const k = await jogoFlow(s, ['Saque', 'Rebatida', 'Cortada'], 4, { t: 'Pingue-pongue', f: ['Você perdeu para a parede.', 'Perdeu, mas com estilo.', 'Onze a nove. No sufoco!', 'Onze a zero. A equipe pediu revanche.'] }); chips(R.aplica(s, { estresse: -5 - k * 3, energia: -4, exp: 4 + k * 3 })); } }]); return true; }
  return false;
}

