// Contatos: cada pessoa tem três caminhos independentes, amizade, namoro e sociedade.
import { retrato } from './art';
import { NOMES_FILHOS, PAPOS, quem } from './data';
import { combinar, ocupada } from './encontros';
import { agora, impede, TRAMPOS, agendaPais } from './rotina';
import * as R from './state';
import { abrirFirma } from './empresa';
import { EFEITOS, carreiraDe, pessoaDe } from './amor';
import { EFSOCIO, favor, lacos, MAXSOCIOS, nomeQuer, papel, quer, socio } from './lacos';
import type { Look, Pid, State } from './state';
import { afeto, vagas, type Pos } from './celular';
import { aviso, barra, botao, chips, el, fala, painel } from './ui';
import { som } from './audio';

const um = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
type Aba = 'amizade' | 'namoro' | 'sociedade';
const aberta: Partial<Record<Pid, Aba>> = {};
export function contatos(s: State, c: HTMLElement, pos: Pos, re: () => void, fim: () => void) {
  const longe = (s.pais || 'br') !== 'br', anosEu = R.anos(s), jovem = anosEu < 18;
  if (s.casa >= 0) { const ja = s.hoje.papo.includes('ligou'); c.append(el('div.cartao', {}, el('div.linhaa', {}, el('div.quem', {}, retrato(s.familia.mae), retrato(s.familia.pai), el('div', {}, el('h4', {}, 'Mãe e pai'), el('small', {}, longe ? 'Grupo da família, 412 figurinhas' : (['mae', 'pai'] as const).map(q => { const a = agendaPais(s, q); return `${q === 'mae' ? 'Ela' : 'Ele'} está ${a.onde === 'fora' ? TRAMPOS[s.familia[q === 'mae' ? 'tmae' : 'tpai']!].faz : a.faz}`; }).join('. '))))), botao(ja ? 'Vocês já se falaram hoje' : 'Ligar para casa (30 min)', () => { const mae = Math.random() < .5; s.hoje.papo.push('ligou'); s.h += .5; chips(R.aplica(s, { estresse: longe ? -10 : -6 })); fim(); void aviso(mae ? 'Mãe' : 'Pai', um(PAPOS[mae ? 'mae' : 'pai']), mae ? s.familia.mae : s.familia.pai).then(() => pos.atualiza()); }, 'op', ja))); }
  const ps = (Object.keys(s.afeto) as Pid[]).filter(p => (p !== 'amor' && !/^c\d/.test(p)) || pessoaDe(s, p)); if (!ps.length) { c.append(el('p', {}, 'Ninguém por aqui ainda. Desça para a rua e puxe conversa com quem estiver na praça, na padaria ou no ponto de ônibus.')); return; }
  for (const p of ps.sort((a, b) => +(s.par === b) - +(s.par === a) || +!!socio(s, b) - +!!socio(s, a) || s.afeto[b]! - s.afeto[a]!)) {
    const P = quem(s, p), a = s.afeto[p]!, meu = s.par === p, abas: Aba[] = anosEu < 16 ? ['amizade'] : jovem ? ['amizade', 'namoro'] : ['amizade', 'namoro', 'sociedade'], ab = aberta[p] || (meu ? 'namoro' : 'amizade'), aba: Aba = abas.includes(ab) ? ab : 'amizade', ag = agora(s, p), feito = pessoaDe(s, p);
    const car = el('div.cartao', {}, el('div.linhaa', {}, el('div.quem', {}, retrato(P.look), el('div', {}, el('h4', {}, P.nome), el('small', {}, P.prof))), el('b', {}, a + '%')), el('div.selos', {}, ...lacos(s, p).map(t => el('span.selo' + (/Namora|Esposa|Marido/.test(t) ? '.s-amor' : /Sóci/.test(t) ? '.s-ti' : ''), {}, t))), barra(a, 'amor', 'Afeto'), longe ? null : el('p', {}, `Agora está ${ag.faz.split('.')[0]}.`), el('p', {}, 'Gosta de: ' + P.gosta.toLowerCase()), feito && feito.carreira < 0 ? el('p.dica', {}, /^Quer/.test(P.prof) ? 'Ainda na escola.' : `Se forma em ${Math.max(1, feito.forma - s.dia)} dias.`) : null, meu && carreiraDe(s) ? el('p', {}, EFEITOS[carreiraDe(s)!.efeito] + '.') : null);
    if (abas.length > 1) car.append(el('div.opcoes', { role: 'tablist' }, ...abas.map(k => { const b = botao({ amizade: 'Amizade', namoro: 'Namoro', sociedade: 'Sociedade' }[k], () => { aberta[p] = k; re(); }, 'pil' + (k === aba ? ' on' : '')); b.setAttribute('aria-pressed', String(k === aba)); return b; })));
    car.append(el('div.grade.uma', {}, ...{ amizade, namoro, sociedade }[aba](s, p, { longe, jovem, meu, a, pos, re, fim }))); c.append(car);
  }
}
interface Ctx { longe: boolean; jovem: boolean; meu: boolean; a: number; pos: Pos; re: () => void; fim: () => void }
const FUSO = 'Está no Brasil, do outro lado do fuso.';
function amizade(s: State, p: Pid, { longe, jovem, a, pos, re, fim }: Ctx): HTMLElement[] {
  const P = quem(s, p), l: HTMLElement[] = [], tarde = s.h >= (jovem ? 21 : 24);
  if (jovem) { const ja = s.hoje.papo.includes('estudo'); l.push(botao(ja ? 'Vocês já estudaram hoje' : 'Estudar juntos (2h)', () => { s.hoje.papo.push('estudo'); s.h += 2; chips([afeto(s, p, 4), ...R.aplica(s, { exp: 30, energia: -6, estresse: -6 })]); som('certo'); re(); }, 'op', ja || s.energia < 10 || tarde)); }
  if (longe) { const ja = s.hoje.papo.includes('audio' + p); l.push(botao(ja ? 'O áudio de hoje já foi' : 'Mandar um áudio de cinco minutos', () => { s.hoje.papo.push('audio' + p); s.h += .5; chips([afeto(s, p, 3), ...R.aplica(s, { estresse: -4 })]); som('certo'); re(); }, 'op', ja), el('p.dica', {}, FUSO)); return l; }
  const ja = s.hoje.papo.includes('role' + p), f = favor(p), falta = 7 - (s.dia - (s.flags['fav_' + p] ?? -9));
  l.push(botao(ja ? 'O rolê de hoje já foi' : 'Chamar para um rolê', async () => { fim(); await combinar(s, p, 'role'); pos.atualiza(); }, 'op', ja || tarde || s.energia < 10)); const oc = ocupada(s, p); if (oc && !ja) l.push(el('p.dica', {}, oc));
  l.push(botao(a < 40 ? 'Pedir um favor (com 40%)' : falta > 0 ? `Pedir um favor (em ${falta} ${falta === 1 ? 'dia' : 'dias'})` : `Pedir ${f.rot} (2h)`, () => { s.flags['fav_' + p] = s.dia; s.h += 2; chips(R.aplica(s, f.d(s))); som('certo'); fim(); void aviso(P.nome, f.t, P.look).then(() => pos.atualiza()); }, 'op', a < 40 || falta > 0 || tarde));
  return l;
}
/** Começa o namoro com alguém, venha o pedido de quem vier. */
export function namorar(s: State, p: Pid) { s.par = p; s.fase = 'namoro'; s.hoje.carinho = true; s.flags['ex_' + p] = 0; som('nivel'); chips(R.aplica(s, { estresse: -20, exp: 50 })); }
function namoro(s: State, p: Pid, { longe, meu, a, pos, re, fim }: Ctx): HTMLElement[] {
  const P = quem(s, p), ac: HTMLElement[] = [], jovem = R.anos(s) < 18, tarde = s.h >= (jovem ? 20 : 24), nao = impede(s, p);
  if (nao) return [el('p.dica', {}, nao)];
  if (longe && meu && s.fase === 'namoro') { const ja = s.hoje.papo.includes(p); return [botao(ja ? 'Vocês já conversaram hoje' : 'Chamada de vídeo (1h)', () => { s.hoje.papo.push(p); s.hoje.carinho = true; s.h += 1; chips([afeto(s, p, 5), ...R.aplica(s, { estresse: -8 })]); som('certo'); re(); }, 'forte', ja)]; }
  if (longe && !meu) return [el('p.dica', {}, FUSO)];
  if (s.par && !meu) return [el('p.dica', {}, `Você está com ${quem(s, s.par).nome}. Aqui a relação é outra, e tudo bem.`)];
  if (!quer(s, p)) return [el('p.dica', {}, a < 25 ? 'Ainda é cedo para saber. Conversem mais.' : `${P.nome} se interessa por ${nomeQuer(P.quer)}. Entre vocês, o caminho é amizade ou sociedade.`)];
  ac.push(botao(a < 25 ? 'Sair junto (com 25%)' : s.hoje.papo.includes('encontro') ? 'Vocês já saíram hoje' : 'Chamar para sair', async () => { fim(); await combinar(s, p, 'encontro'); pos.atualiza(); }, 'op', a < 25 || tarde || s.energia < 12 || s.hoje.papo.includes('encontro')));
  if (!s.par) ac.push(botao(a < 45 ? 'Pedir em namoro (com 45%)' : 'Pedir em namoro', () => { namorar(s, p); fim(); void aviso(P.nome, 'Achei que você nunca ia pedir. Sim! Claro que sim!', P.look).then(() => pos.atualiza()); }, 'forte', a < 45));
  if (meu && jovem) ac.push(el('p.dica', {}, 'Morar junto e casar são planos para depois dos 18.')); if (meu && !jovem && s.fase === 'namoro') ac.push(botao(s.casa < 1 ? 'Morar junto (precisa de uma casa maior)' : a < 70 ? 'Morar junto (com 70%)' : 'Chamar para morar junto', () => { s.fase = 'juntos'; som('nivel'); chips(R.aplica(s, { estresse: -15, exp: 80 })); s.flags.mudou = 1; fim(); void aviso(P.nome, `Já deixei a mochila pronta faz umas duas semanas. ${s.pet.nome} aprovou?`, P.look); }, 'forte', a < 70 || s.casa < 1));
  if (meu && s.fase === 'juntos') ac.push(botao(a < 85 ? 'Pedir em casamento (com 85%)' : 'Pedir em casamento (alianças: R$ 3.000)', () => { s.fase = 'casados'; som('nivel'); chips(R.aplica(s, { grana: -3000, estresse: -30, exp: 150 })); fim(); void aviso(P.nome, 'SIM! A dona Cida vai chorar, sua mãe vai chorar, eu já estou chorando. O Davi pediu para levar pipoca.', P.look); }, 'forte', a < 85 || s.grana < 3000));
  if (meu && s.fase === 'casados') { const v = vagas(s); ac.push(s.bebe ? el('p.dica', {}, `${s.bebeNome} chega em ${s.bebe - s.dia} dias!`) : botao(v < 1 ? 'Aumentar a família (falta espaço em casa)' : a < 80 ? 'Aumentar a família (com 80%)' : 'Aumentar a família', () => { fim(); void familia(s, p, pos); }, 'forte', v < 1 || a < 80)); }
  if (meu) ac.push(botao(s.fase === 'casados' ? 'Pedir o divórcio' : 'Terminar', async () => { fim(); if (await fala('Terminar com ' + P.nome + '?', `Essa conversa não tem Ctrl+Z.${socio(s, p) ? ' A sociedade continua, com reuniões bem desconfortáveis.' : ''}`, [{ t: 'Não, foi um pensamento ruim' }, { t: 'Terminar' }], P.look) === 1) { s.par = null; s.fase = 'solteiro'; s.bebe = 0; s.afeto[p] = 10; s.flags['ex_' + p] = 1; s.flags['so_' + p] = 1; s.flags.mudou = 1; chips(R.aplica(s, { estresse: 25 })); } pos.atualiza(); }, 'op'));
  return ac;
}
function sociedade(s: State, p: Pid, { a, pos, fim }: Ctx): HTMLElement[] {
  const P = quem(s, p), [cargo, ef] = papel(s, p), nova = !s.empresa, custo = 2500, sou = socio(s, p), n = s.socios!.length;
  if (sou) return [el('p', {}, `${cargo} na ${s.empresa}. ${EFSOCIO[ef]}`), botao('Desfazer a sociedade', async () => { fim(); if (await fala('Desfazer a sociedade?', `${P.nome} sai da ${s.empresa}. A parte dos lucros volta para você, e a amizade fica abalada.`, [{ t: 'Continuar com a sociedade' }, { t: 'Desfazer' }], P.look) === 1) { s.socios = s.socios!.filter(x => x.p !== p); chips([afeto(s, p, -15), ...R.aplica(s, { estresse: 8 })]); } pos.atualiza(); }, 'op')];
  const falta = a < 50 ? 'com 50%' : n >= MAXSOCIOS ? 'a sociedade já está completa' : nova && s.nivel < 6 ? 'no nível 6' : nova && s.grana < custo ? R.reais(custo) : '';
  return [el('p', {}, `${P.nome} cuidaria de: ${cargo.toLowerCase()}. ${EFSOCIO[ef]} Em troca, fica com 10% do que os produtos da empresa rendem. O que os clientes pagam é todo da empresa.`), botao((nova ? 'Abrir uma empresa em sociedade' : `Propor sociedade na ${s.empresa}`) + (falta ? ` (${falta})` : nova ? ` (${R.reais(custo)})` : ''), async () => {
    fim(); if (nova) { const v = await painel('Nossa empresa', (c, f) => { const pad = `${s.nome} & ${P.nome}`.slice(0, 20), i = el('input', { id: 'nomeemp', maxlength: 20, value: pad, autocomplete: 'off' }) as HTMLInputElement; c.append(el('p', {}, `Você e ${P.nome} dividem o registro. A sua metade sai por ${R.reais(custo)}.`), el('label', { for: 'nomeemp' }, 'Nome da empresa'), i, botao('Registrar', () => f(i.value.trim() || pad), 'forte')); }); if (typeof v !== 'string') return pos.atualiza(); abrirFirma(s, v); chips(R.aplica(s, { grana: -custo })); }
    s.socios!.push({ p, ef }); som('nivel'); chips([afeto(s, p, 6), ...R.aplica(s, { exp: 80 })]); await aviso(P.nome, `"Fechado. Eu cuido de ${cargo.toLowerCase()}, você cuida do código, e ninguém cuida do café." Bem-vinda ao mundo, ${s.empresa}.`, P.look); pos.atualiza();
  }, 'forte', !!falta)];
}
async function familia(s: State, p: Pid, pos: Pos) {
  const P = quem(s, p), r = (n: number) => Math.floor(Math.random() * n), gesta = s.sexo === 'f' || P.sexo === 'f';
  const modos: ('espera' | 'adocao')[] = gesta ? ['espera', 'adocao'] : ['adocao'], k = await fala('A família vai crescer', `Você e ${P.nome} conversaram bastante e decidiram. Cada criança custa R$ 380 por mês e muda a sua rotina.`, modos.map(m => (m === 'espera' ? { t: 'Esperar um bebê', sub: 'Chega em 15 dias, com berço e tudo' } : { t: 'Adotar uma criança', sub: 'Chega em 12 dias, já andando pela casa' })), P.look, true); if (k < 0) return pos.atualiza();
  const v = await painel('Como vai se chamar?', (c, fim) => { const i = el('input', { id: 'nomebebe', maxlength: 14, value: um(NOMES_FILHOS.filter(n => !s.filhos.some(f => f.nome === n))), autocomplete: 'off' }) as HTMLInputElement; c.append(el('label', { for: 'nomebebe' }, 'Nome'), i, botao('É esse o nome', () => fim(i.value.trim() || 'Ada'), 'forte')); });
  if (typeof v === 'string') {
    const m = modos[k], A = s.look, B = P.look, cil = !!r(2), cab = cil ? [2, 5, 8, 14, 19, 25, 13] : [0, 6, 7, 10, 17]; s.bebeModo = m; s.bebe = s.dia + (m === 'espera' ? 15 : 12); s.bebeNome = v;
    s.bebeLook = { pele: m === 'adocao' ? r(6) : [A.pele, B.pele, Math.round((A.pele + B.pele) / 2)][r(3)], cor: m === 'adocao' ? r(4) : [A.cor, B.cor][r(2)], cabelo: um(cab), camisa: r(8), oculos: r(5) === 0, cilios: cil } as Look; som('nivel'); chips(R.aplica(s, { estresse: -10, exp: 60 }));
  } pos.atualiza();
}
