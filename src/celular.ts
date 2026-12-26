// O celular: rede social, loja, garagem, imóveis, contatos, projetos, banco, perfil e metas.
import { aparelho, carro, icone, retrato } from './art';
import { COMENT, FEED, NOMES_FILHOS, PAPOS, POSTS, quem } from './data';
import * as R from './state';
import { ITENS, nomeFama } from './estilo';
import { EFEITOS, carreiraDe, rendaPar } from './amor';
import type { Peca, Pid, State } from './state';
import { tratar, attrLinha, aviso, barra, botao, chips, el, fala, painel } from './ui';
import { guarda } from './guarda';
import { cartao as cartaoConta, ondeApaga } from './conta';
import { contatos } from './contatos';
import { falai, naoLidas } from './falai';
import { telaYoututo } from './yoututo';
import { linkedout, vagou } from './entrevista';
import { opcoesVisual } from './visual';
import { alternar, estaMudo, som } from './audio';

const um = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)], n = (x: number) => Math.round(x).toLocaleString('pt-BR');
export interface Pos { atualiza: () => void; apagar: () => void }
export function abastecer(s: State, q = 2) { for (let i = 0; i < q; i++) { const [a0, t0] = um(FEED), a = a0.replace('{pet}', s.pet.nome), t = t0.replace('{som}', s.pet.tipo === 'gato' ? 'miau' : 'au'); if (!s.feed.slice(0, 6).some(p => p.t === t)) s.feed.unshift({ q: a, t, c: Math.floor(Math.random() * 400), d: s.dia }); } s.feed.length = Math.min(s.feed.length, 24); }
export const afeto = (s: State, p: Pid, v: number) => { s.afeto[p] = Math.max(0, Math.min(100, (s.afeto[p] || 0) + v)); return { t: `${v > 0 ? '+' : ''}${v} com ${quem(s, p).nome}`, bom: v > 0 }; };
export const vagas = (s: State) => R.casaDe(s.casa).pessoas - 1 - (s.fase === 'juntos' || s.fase === 'casados' ? 1 : 0) - s.filhos.length - (s.bebe ? 1 : 0);

const APPS: [string, string, (s: State, c: HTMLElement, pos: Pos, re: () => void, fim: () => void) => void][] = [
  ['zap', 'Falaí', falai], ['tuto', 'YouTuto', telaYoututo], ['social', 'Commitei', social], ['projetos', 'Projetos', projetos], ['vagas', 'Vagou', vagou], ['rede', 'LinkedOut', linkedout], ['estudos', 'Estudos', estudos], ['loja', 'Loja', (s, c, p, re) => loja(s, c, p, re)], ['garagem', 'Garagem', garagem], ['casas', 'Imóveis', casas],
  ['estilo', 'Estilo', (s, c, p, re) => guarda(s, c, re)], ['amor', 'Contatos', contatos], ['banco', 'Banco', banco], ['perfil', 'Perfil', perfil], ['metas', 'Metas', metas], ['ajustes', 'Ajustes', ajustes],
];
export function celular(s: State, pos: Pos, abrir = '') {
  return painel('Celular', (c, fim) => {
    const tela = (id: string) => {
      c.replaceChildren(); c.scrollTop = 0; const a = APPS.find(a => a[0] === id);
      if (!a) { c.append(el('div.apps', {}, ...APPS.map(([k, nome]) => { const b = botao('', () => tela(k), 'app a-' + k); b.append(icone(k), el('span', {}, nome)); const nl = k === 'zap' ? naoLidas(s) : 0; if (nl) b.append(el('i.selon', {}, String(nl))); return b; }))); return; }
      c.append(el('div.topo', {}, botao('Voltar', () => tela(''), 'volta'), el('h3', {}, a[1]))); const m = el('div.app-corpo'); c.append(m); a[2](s, m, pos, () => { const y = c.scrollTop; pos.atualiza(); tela(id); c.scrollTop = y; }, () => fim());
    }; tela(abrir);
  }, true, 'celular');
}
function social(s: State, c: HTMLElement, pos: Pos, re: () => void) {
  const lim = R.postsPorDia(s) - s.hoje.posts, tarde = s.h >= 26, can = lim > 0 && !tarde && s.energia > 3;
  const post = (k: R.PostTipo) => { const p = s.produtos[s.produtos.length - 1], t = k === 'projeto' ? `Lancei "${p.nome}"! Nota ${String(p.nota).replace('.', ',')} e contando. Testem e me contem.` : um(POSTS[k]); const r = R.postar(s, k); s.feed.unshift({ q: s.nome, t, c: Math.max(1, Math.round(s.seguidores * .08 * (r.viral ? 6 : 1))), d: s.dia, eu: true }, { q: um(['dev_cansado', 'Tia Neide', 'Davi', 'hater_9000', 'júnior feliz']), t: '@' + s.nome + ' ' + um(r.ganho >= 0 ? COMENT.bom : COMENT.ruim), c: Math.floor(Math.random() * 40), d: s.dia }); if (r.viral) r.c.unshift({ t: 'Viralizou!', bom: true }); som('post'); chips(r.c); re(); };
  c.append(el('p.num', {}, el('b', {}, n(s.seguidores)), ' seguidores'), el('p', {}, lim > 0 ? `Você ainda pode postar ${lim} ${lim > 1 ? 'vezes' : 'vez'} hoje. Cada post leva 30 minutos.` : 'Chega de tela por hoje. Amanhã tem mais.'),
    el('div.grade', {}, ...([['meme', 'Meme', 'Alivia o estresse'], ['tutorial', 'Tutorial', 'Cresce com seu nível'], ['projeto', 'Meu projeto', 'Traz usuários'], ['polemica', 'Polêmica', 'Triplica ou queima']] as [R.PostTipo, string, string][]).map(([k, t, d]) => { const b = botao('', () => post(k), 'op', !can || (k === 'projeto' && !s.produtos.length)); b.append(el('span', {}, t), el('small', {}, d)); return b; })));
  if (s.seguidores >= 1000) { const v = R.valorPubli(s), falta = s.publi ? Math.max(0, 5 - (s.dia - s.publi)) : 0; c.append(botao(falta ? `Próxima publi em ${falta} ${falta > 1 ? 'dias' : 'dia'}` : `Fazer uma publi por ${R.reais(v)}`, () => { s.publi = s.dia; s.h += .5; s.feed.unshift({ q: s.nome, t: um(['Eu uso este curso, esta VPN e este energético. #publi', 'Meu MelonPods Max caiu no café e continuou tocando. #publi', 'Testei o Thunder XQC. Ele me levou para casa sem perguntar. #publi', 'iFome: porque cozinhar é outro framework. #publi']), c: 12, d: s.dia, eu: true }); som('grana'); chips(R.aplica(s, { grana: v, estresse: 2 })); re(); }, 'forte', !!falta || tarde)); } else c.append(el('p.dica', {}, 'Com 1.000 seguidores aparecem propostas de publi.'));
  c.append(el('div.feed', {}, ...s.feed.map(p => el('article' + (p.eu ? '.eu' : ''), {}, el('b', {}, p.q), el('p', {}, p.t), el('small', {}, `${n(p.c)} curtidas, dia ${p.d}`)))));
}
export function projetos(s: State, c: HTMLElement) {
  if (s.dev) { const T = R.TIPOS[s.dev.tipo]; c.append(el('div.cartao', {}, el('h4', {}, s.dev.nome), el('p', {}, `${T.nome} de ${R.TEMAS[s.dev.tema]}, em produção no seu computador`), barra(s.dev.prog / T.alvo * 100, 'agua', 'Progresso'), el('p', {}, `${Math.floor(s.dev.prog / T.alvo * 100)}% pronto, ${s.dev.bugs} ${s.dev.bugs === 1 ? 'bug' : 'bugs'}`))); } else c.append(el('p', {}, 'Nenhum projeto em andamento. Comece um no computador de casa.'));
  if (s.produtos.length) c.append(el('p.num', {}, el('b', {}, R.reais(s.produtos.reduce((a, p) => a + R.rendaDia(p), 0))), ' por dia'));
  for (const p of [...s.produtos].reverse()) c.append(el('div.cartao', {}, el('div.linhaa', {}, el('h4', {}, p.nome), el('b.nota' + (p.nota >= 7 ? '' : '.ruim'), {}, p.nota.toFixed(1).replace('.', ','))), el('p', {}, `${R.TIPOS[p.tipo].nome} de ${R.TEMAS[p.tema]}, ${R.MONETS[p.monet].nome.toLowerCase()}`), el('p', {}, `${n(p.usuarios)} usuários, ${R.reais(R.rendaDia(p))} por dia, ${p.bugs} ${p.bugs === 1 ? 'bug' : 'bugs'}. Já rendeu ${R.reais(p.receita)}.`), el('details', {}, el('summary', {}, 'Por que essa nota?'), el('ul', {}, ...p.motivos.map(m => el('li' + (m[0] === '-' ? '.ruim' : ''), {}, m.slice(2)))))));
  if (s.antigos) c.append(el('p.dica', {}, `E mais ${s.antigos.n} ${s.antigos.n === 1 ? 'projeto antigo que saiu' : 'projetos antigos que saíram'} do ar. No tempo deles, renderam ${R.reais(s.antigos.receita)}.`));
}
const foto = (c: HTMLCanvasElement | null) => (c ? el('div.vitrina', {}, c) : null);
export function loja(s: State, c: HTMLElement, pos: Pos, re: () => void) {
  c.append(el('p.num', {}, el('b', {}, R.reais(s.grana)), ' na conta'));
  const k = s.console, prox = R.CONSOLES.map((x, i) => [x, i] as const).filter(([, i]) => i > k); if (prox.length) c.append(el('div.cartao', {}, el('div.linhaa', {}, el('h4', {}, 'Videogame'), el('small', {}, k ? `Hoje: ${R.CONSOLES[k].nome}` : 'Você ainda não tem')), el('p', {}, 'Jogue de verdade na TV de casa. Quanto melhor o console, mais jogos e mais descanso.'),
    ...prox.map(([x, i]) => el('div.produto', {}, foto(aparelho('console', i)), el('div', {}, el('b', {}, x.nome), el('small', {}, x.desc), botao(`Comprar por ${R.reais(x.preco)}`, () => { s.console = i; if (!s.jogos.includes('boleto')) s.jogos.push('boleto'); som('grana'); chips([...R.aplica(s, { grana: -x.preco, estresse: -10, exp: 15 }), { t: x.nome, bom: true }]); s.flags.mudou = 1; re(); }, 'forte', s.grana < x.preco))))));
  if (k) { const l = R.JOGOS.filter(j => !s.jogos.includes(j.id)); if (l.length) c.append(el('div.cartao', {}, el('h4', {}, 'Jogos'), ...l.map(j => el('div.linhaa', {}, el('div', {}, el('b', {}, j.nome), el('br'), el('small', {}, j.console > k ? `Só roda no ${R.CONSOLES[j.console].nome} ou melhor` : j.desc)), botao(R.reais(j.preco), () => { s.jogos.push(j.id); som('grana'); chips([...R.aplica(s, { grana: -j.preco, estresse: -4, exp: 8 }), { t: j.nome, bom: true }]); re(); }, 'forte', j.console > k || s.grana < j.preco))))); }
  for (const k of Object.keys(R.LOJA) as Peca[]) {
    const L = R.LOJA[k], v = s.setup[k], it = L.itens[v + 1];
    c.append(el('div.cartao', {}, el('div.linhaa', {}, el('h4', {}, L.nome), el('small', {}, `nível ${v} de ${L.itens.length - 1}`)), el('p', {}, `Hoje: ${L.itens[v][0]}`), el('p', {}, L.efeito), k === 'celular' && it ? foto(aparelho('celular', v + 1)) : null, it ? botao(`${it[0]} por ${R.reais(it[1])}`, () => { s.setup[k]++; som('grana'); chips([...R.aplica(s, { grana: -it[1], estresse: -6, exp: 10 }), { t: it[0], bom: true }]); re(); }, 'forte', s.grana < it[1]) : el('p.dica', {}, 'Você tem o melhor que existe.')));
  }
}
/** Loja da WeMelon: tudo caro, tudo lindo, nada tem carregador. */
export function melon(s: State, c: HTMLElement, re: () => void) {
  const it: [Peca, number, string][] = [['celular', 3, 'A câmera tem três lentes. Você tem um gato na foto.'], ['celular', 4, 'Sem caroço, sem botão e sem carregador.'], ['pc', 3, 'Fino, leve e com uma única porta. Aliás, a porta é vendida à parte.'], ['monitor', 3, 'O suporte custa mais do que ele. Neste jogo, fizemos um desconto.']];
  c.append(el('p', {}, '"O futuro chegou. Ele não aceita vale-refeição."'), el('p.num', {}, el('b', {}, R.reais(s.grana)), ' na conta'));
  for (const [k, n, t] of it) { const [nome, preco] = R.LOJA[k].itens[n], tem = s.setup[k] === n, melhor = s.setup[k] > n; c.append(el('div.cartao', {}, el('div.produto', {}, foto(aparelho(k, n)), el('div', {}, el('h4', {}, nome), el('p', {}, t.replace('um gato', s.pet.tipo === 'gato' ? 'um gato' : 'um cachorro')), tem || melhor ? el('p.dica', {}, tem ? 'É o seu.' : 'Você já tem coisa melhor.') : botao(`Comprar por ${R.reais(preco)}`, () => { s.setup[k] = n; som('grana'); chips([...R.aplica(s, { grana: -preco, estresse: -12, exp: 30 }), { t: nome, bom: true }]); re(); }, 'forte', s.grana < preco))))); }
  for (const id of ['semfio', 'concha', 'smart']) { const x = ITENS[id], tem = s.armario.includes(id); c.append(el('div.cartao', {}, el('div.linhaa', {}, el('div', {}, el('h4', {}, x.nome), el('small', {}, `Estilo +${x.est}`)), tem ? el('p.dica', {}, 'É seu. Use no app Estilo.') : botao(R.reais(x.preco), () => { som('grana'); chips(R.comprarRoupa(s, id)); re(); }, 'forte', s.grana < x.preco)))); }
}
export function garagem(s: State, c: HTMLElement, pos: Pos, re: () => void) {
  const jovem = R.anos(s) < 18; c.append(el('p.num', {}, el('b', {}, R.reais(s.grana)), ' na conta'), el('p', {}, jovem ? 'Sem carteira de motorista, só dá para levar a bicicleta. O resto fica para os 18 anos.' : s.carro < 0 ? 'Hoje você vai de ônibus: uma hora por viagem. Com um veículo próprio, cai para meia hora.' : 'Trocar de veículo entra com o atual por 60% do valor.'));
  R.CARROS.forEach((k, i) => { const im = carro(i); const troca = R.revenda(s), custo = k.preco - (s.carro >= 0 ? troca : 0), meu = s.carro === i, falta = jovem && i > 0; if (i < s.carro) return; c.append(el('div.cartao.veic', {}, el('div.foto', {}, im), el('div', {}, el('h4', {}, k.nome), el('p', {}, k.desc), el('p', {}, k.mes ? `${R.reais(k.mes)} por mês de seguro e ${i === 5 || i === 7 ? 'recarga' : 'gasolina'}` : 'Sem custo por mês'), meu ? el('p.dica', {}, 'É o seu.') : botao(falta ? `${R.reais(k.preco)}, com 18 anos` : `Comprar por ${R.reais(Math.max(0, custo))}`, () => { s.carros.push(i); s.carro = i; som('grana'); chips([...R.aplica(s, { grana: -custo, estresse: -12, exp: 30 + i * 15, seguidores: i * 20 }), { t: k.nome, bom: true }]); re(); }, 'forte', falta || s.grana < custo)))); });
}
function estudos(s: State, c: HTMLElement, pos: Pos, re: () => void) {
  c.append(el('p', {}, `${R.anos(s)} anos. ${s.diplomas.length ? 'Concluído: ' + s.diplomas.map(d => R.CURSOS[d as R.CursoId].nome).join(', ') + '.' : 'Nenhum diploma ainda.'}`));
  for (const m of s.matriculas) { const C = R.CURSOS[m.id]; c.append(el('div.cartao', {}, el('div.linhaa', {}, el('h4', {}, C.nome), el('small', {}, C.turno)), barra(m.feitas / m.total * 100, 'agua', 'Progresso'), el('p', {}, `${m.feitas} de ${m.total} aulas. ${R.temProva(m) ? 'A próxima é prova.' : ''} ${C.turno === 'online' ? 'Assista pelo computador de casa.' : C.turno === 'noite' ? 'Saia de casa ou do trabalho depois das 14:00.' : 'Saia de casa de manhã.'}`), C.tipo !== 'escola' && botao('Trancar o curso', () => { s.matriculas = s.matriculas.filter(x => x !== m); re(); }, 'op'))); }
  for (const id of Object.keys(R.CURSOS) as R.CursoId[]) { const C = R.CURSOS[id]; if (s.diplomas.includes(id) || s.matriculas.some(m => m.id === id) || id === 'medio') continue; const f = R.faltaCurso(s, id); c.append(el('div.cartao' + (f.length ? '.fraco' : ''), {}, el('div.linhaa', {}, el('h4', {}, C.nome), el('b.verde', {}, C.mes ? R.reais(C.mes) : 'De graça')), el('p', {}, `${C.desc} ${C.aulas} aulas${C.mes ? ', mensalidade a cada 10 dias' : ''}.`), el('p', {}, 'Abre: ' + (C.abre[0].toLowerCase() + C.abre.slice(1))), botao(f.length ? 'Falta: ' + f.join(', ') : 'Fazer matrícula', () => { R.matricular(s, id); som('nivel'); chips([...R.aplica(s, { grana: -C.mes, exp: 15 }), { t: C.nome, bom: true }]); re(); }, 'forte', !!f.length))); }
}
function casas(s: State, c: HTMLElement, pos: Pos, re: () => void) {
  c.append(el('p.num', {}, el('b', {}, R.reais(s.grana)), ' na conta'));
  if (s.casa < 0) c.append(el('div.cartao', {}, el('h4', {}, R.CASAPAIS.nome), el('p', {}, R.CASAPAIS.desc), el('p.dica', {}, 'Você mora aqui.')));
  const jovem = R.anos(s) < 18, vida = (s.pais || 'br') === 'br' ? 1 : 2; R.CASAS.forEach((k, i) => { if (i < s.casa) return; const falta = jovem || s.nivel < k.nivel; c.append(el('div.cartao', {}, el('h4', {}, k.nome), el('p', {}, k.desc), el('p', {}, `${R.reais(k.mes * vida)} por mês. ${k.pessoas === 1 ? 'Só cabe você.' : `Cabem até ${k.pessoas} pessoas.`}`), i === s.casa ? el('p.dica', {}, 'Você mora aqui.') : i > s.casa + 1 ? el('p.dica', {}, `Entrada de ${R.reais(k.entrada)}, a partir do nível ${k.nivel}.`) : botao(jovem ? `Entrada de ${R.reais(k.entrada)}, com 18 anos` : falta ? `Entrada de ${R.reais(k.entrada)}, no nível ${k.nivel}` : `Mudar por ${R.reais(k.entrada)}`, () => { s.casa = i; som('nivel'); chips(R.aplica(s, { grana: -k.entrada, estresse: -15, exp: 80 })); if (s.local === 'casa') s.flags.mudou = 1; re(); }, 'forte', falta || s.grana < k.entrada))); });
}
function banco(s: State, c: HTMLElement) {
  const contas = R.contasMes(s), sal = R.salario(s), par = s.fase === 'juntos' || s.fase === 'casados' ? rendaPar(s) : 0, dias = 10 - ((s.dia - 1) % 10);
  c.append(el('p.num', {}, el('b', {}, R.reais(s.grana)), ' na conta'), el('p', {}, `O mês fecha a cada 10 dias. ${dias === 1 ? 'Fecha hoje à noite.' : `Faltam ${dias} dias.`}`));
  const L = (t: string, v: number) => el('div.conta', {}, el('span', {}, t), el('b' + (v < 0 ? '.neg' : ''), {}, R.reais(v)));
  c.append(el('div.cartao', {}, el('h4', {}, 'Próximo fechamento'), ...(sal ? [L('Salário', sal)] : []), ...(par ? [L('Contas divididas', par)] : []), ...contas.map(([t, v]) => L(t, -v)), L('Resultado', sal + par - contas.reduce((a, x) => a + x[1], 0))),
    el('p', {}, `Seus projetos rendem ${R.reais(s.produtos.reduce((a, p) => a + R.rendaDia(p), 0))} por dia, à parte. Você já ganhou ${R.reais(s.ganho)} na vida.`));
}
function perfil(s: State, c: HTMLElement, pos: Pos, re: () => void) {
  const trocar = () => { c.replaceChildren(botao('Pronto', re, 'forte'), el('div.espelho', {}, retrato(s.look)), el('div.opcoes', {}, ...(['f', 'm'] as const).map(k => { const b = botao(k === 'f' ? 'Mulher' : 'Homem', () => { s.sexo = k; tratar(k === 'f'); pos.atualiza(); trocar(); }, 'pil' + (s.sexo === k ? ' on' : '')); b.setAttribute('aria-pressed', String(s.sexo === k)); return b; })), ...opcoesVisual(s.look, () => { const cx = c.parentElement!, y = cx.scrollTop; pos.atualiza(); trocar(); cx.scrollTop = y; }, s.sexo)); };
  c.append(botao('Mudar o visual', trocar, 'op'), el('div.linhaa', {}, el('div.quem', {}, retrato(s.look), el('div', {}, el('h4', {}, s.nome), el('small', {}, `${R.anos(s)} anos. ${nomeFama(s.seguidores)}`), el('small', {}, s.emprego ? `${R.CARGOS[s.emprego.cargo].nome} na ${s.emprego.empresa}` : s.empresa ? 'À frente da ' + s.empresa : 'Sem emprego fixo'))), el('b', {}, 'Nível ' + s.nivel)), barra(s.exp / R.expPara(s.nivel) * 100, 'mel', 'Experiência'), el('p', {}, `${s.exp} de ${R.expPara(s.nivel)} XP para o próximo nível`), attrLinha(s));
  c.append(el('p', {}, el('b', {}, 'Formação. '), (s.diplomas.map(d => R.CURSOS[d as R.CursoId].nome).join(', ') || 'Ainda na escola') + '.'));
  if (s.emprego) c.append(el('p', {}, 'Desempenho no trabalho: ' + s.desempenho), barra(s.desempenho, 'agua', 'Desempenho'));
  c.append(el('p', {}, el('b', {}, R.ORIGENS[s.origem][0] + '. '), R.ORIGENS[s.origem][1]), el('p', {}, el('b', {}, R.DEFEITOS[s.defeito][0] + '. '), R.DEFEITOS[s.defeito][2] + '.')); arvore(s, c);
}
export function arvore(s: State, c: HTMLElement) {
  for (const r of Object.keys(R.RAMOS) as R.Ramo[]) { const B = R.RAMOS[r], lv = R.nivel(s, r); c.append(el('div.cartao', {}, el('div.linhaa', {}, el('h4', {}, B.nome), el('small', {}, `${s.xp[r]} de 9`)), el('ul.perks', {}, ...B.perks.map(([t, d], i) => el('li' + (lv > i ? '.tem' : ''), {}, el('b', {}, t), ' ' + d + (lv > i ? '' : ` (${R.NIVEL_XP[i]} aulas)`)))))); }
}
function metas(s: State, c: HTMLElement) { c.append(el('p', {}, `${s.metas.length} de ${R.METAS.length} metas de vida.`), el('ul.perks', {}, ...R.METAS.map(m => el('li' + (s.metas.includes(m.id) ? '.tem' : ''), {}, el('b', {}, m.t), ` +${m.xp} XP`)))); }
function ajustes(s: State, c: HTMLElement, pos: Pos, re: () => void, fim: () => void) {
  c.append(cartaoConta(re), botao(estaMudo() ? 'Ligar o som' : 'Desligar o som', () => { alternar(); re(); }, 'op'), botao('Começar outra vida', async () => { fim(); if (await fala('Apagar tudo?', `A vida de ${s.nome} vai ser apagada ${ondeApaga()}. Não dá para desfazer.`, [{ t: 'Não, continuar jogando' }, { t: 'Apagar e começar de novo' }]) === 1) pos.apagar(); }, 'op'));
}

