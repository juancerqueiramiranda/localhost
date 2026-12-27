// Telas da sua empresa: projetos, clientes, equipe e sede. No computador dá para trabalhar; no celular, para decidir.
import * as R from './state';
import type { Chip, Foco, State } from './state';
import * as E from './empresa';
import type { Pos } from './celular';
import { retrato } from './art';
import { quem } from './data';
import { rosto } from './entrevista';
import { cara, mesasSede, plantaSede } from './sede';
import { moveis } from './coisas';
import { desenhaPlanta } from './planta';
import { barra, botao, chips, el, painel } from './ui';
import { som } from './audio';

export type AbaFirma = 'projetos' | 'clientes' | 'equipe' | 'sede';
export type TarefaFirma = { k: 'obra' | 'revisar' | 'entregar'; o: E.Obra } | { k: 'meu' | 'publicar' | 'novo' };
let aba: AbaFirma = 'projetos', recado: { q: string; t: string } | null = null, escolhendo: E.Obra | null = null;
export const abrirFirma = (a: AbaFirma) => { aba = a; recado = null; escolhendo = null; };
const pl = (n: number, a: string, b: string) => `${n.toLocaleString('pt-BR')} ${n === 1 ? a : b}`, nota = (n: number) => n.toFixed(1).replace('.', ',');
/** Pedidos esperando resposta, para o aviso no ícone. */
export const pedidos = (s: State) => s.firma?.ped.length || 0;
const prazo = (s: State, o: E.Obra) => { const f = o.ate - s.dia; return f < 0 ? `com ${pl(-f, 'dia', 'dias')} de atraso` : f === 0 ? 'entrega hoje' : `entrega em ${pl(f, 'dia', 'dias')}`; };
export const COMO: string[] = [
  'Você cria sistemas de dois jeitos. Produto da empresa: a ideia é sua, você publica e ele rende todo dia. Pedido de cliente: alguém encomenda, você entrega no prazo e recebe de uma vez.',
  'Cada entrega e cada produto bom viram reputação. A reputação sobe o nível da empresa, e o nível traz clientes maiores, mais equipe e a sede.',
  'A equipe trabalha toda noite no projeto que você escolher: o do cliente ou o seu. O salário sai nas contas do mês.',
  'Entrega com nota boa e dentro do prazo pode virar contrato de manutenção, que paga todo mês.',
  'A partir do nível 3, dá para abrir a sede no Centro. Lá você programa 20% mais rápido, a equipe rende 15% a mais e os clientes vão até você.',
];
export function telaFirma(s: State, c: HTMLElement, pos: Pos, re: () => void, fazer?: (t: TarefaFirma) => void) {
  const F = s.firma; if (!F || !s.empresa) { c.append(el('div.cartao', {}, el('h4', {}, 'Você ainda não tem empresa'), el('p', {}, R.anos(s) < 18 ? 'Abrir empresa é só com 18 anos. Até lá, dá para publicar projetos no seu nome e juntar experiência.' : 'Por conta própria: nível 8 e R$ 5.000, no computador de casa. Em sociedade: nível 6 e R$ 2.500, com alguém de confiança, pela aba Sociedade em Contatos.')), el('div.cartao', {}, el('h4', {}, 'Como vai funcionar'), el('ul.resumo', {}, ...COMO.map(t => el('li', {}, t))))); return; }
  const nv = E.nivelFirma(s), N = E.NIVEIS[nv - 1], P = E.NIVEIS[nv], caixa = el('div.dog'), add = (...x: (Node | string | null)[]) => caixa.append(...x.filter((q): q is Node | string => !!q)), vai = (a: AbaFirma) => { abrirFirma(a); re(); }, diz = (q: string, t: string, l: (Chip | null)[] = [], bom = true) => { recado = { q, t }; chips(l.filter((x): x is Chip => !!x)); som(bom ? 'certo' : 'errado'); pos.atualiza(); re(); };
  c.append(caixa);
  add(el('div.opcoes.dogabas', {}, ...([['projetos', 'Projetos'], ['clientes', 'Clientes' + (F.ped.length ? ` (${F.ped.length})` : '')], ['equipe', 'Equipe'], ['sede', 'Sede']] as [AbaFirma, string][]).map(([k, t]) => { const b = botao(t, () => vai(k), 'pil' + (aba === k ? ' on' : '')); if (aba === k) b.setAttribute('aria-current', 'true'); return b; })));
  if (recado) add(el('div.cartao.chamado', { role: 'status' }, el('b', {}, recado.q), el('p', {}, recado.t)));
  ({ projetos, clientes, equipe, sede })[aba]();

  function resumo() {
    add(el('div.cartao', {}, el('div.linhaa', {}, el('h4', {}, s.empresa), el('b', {}, `Nível ${nv}`)), el('p', {}, N.nome), barra(P ? (F!.rep - N.rep) / (P.rep - N.rep) * 100 : 100, 'mel', 'Reputação'), el('p', {}, P ? `${F!.rep} de ${P.rep} de reputação. Nível ${nv + 1}, ${P.nome}: ${P.abre.join('. ')}.` : `${F!.rep} de reputação. Não existe nível acima deste.`),
      el('p', {}, `${pl(F!.ent, 'entrega', 'entregas')} para clientes, ${R.reais(F!.fat)} recebidos deles.`)));
  }
  function projetos() {
    resumo(); add(el('h4', {}, 'Para clientes'));
    for (const o of F!.obras) { const ok = E.pronta(o); add(el('div.cartao' + (o.ate - s.dia <= 1 ? '.chamado' : ''), {}, el('div.linhaa', {}, el('h4', {}, E.nomeObra(o)), el('b.verde', {}, R.reais(o.v))), barra(E.pct(o), 'agua', 'Progresso'), el('p', {}, `${E.pct(o)}% pronto, ${pl(o.b || 0, 'bug', 'bugs')}, ${prazo(s, o)}. Você prometeu nota ${nota(o.min)} e caprichou em: ${R.FOCOS[o.g!].toLowerCase()}.`),
      fazer ? (ok ? botao('Entregar ao cliente (1h30)', () => fazer({ k: 'entregar', o }), 'forte') : botao('Programar (2h)', () => fazer({ k: 'obra', o }), 'forte')) : null, fazer && o.b ? botao('Caçar bugs antes de entregar (1h30)', () => fazer({ k: 'revisar', o })) : null)); }
    if (!F!.obras.length) add(el('div.cartao', {}, el('p', {}, F!.ped.length ? `${pl(F!.ped.length, 'cliente espera', 'clientes esperam')} a sua resposta.` : 'Nenhum pedido agora. Produto bom no ar chama cliente.'), F!.ped.length ? botao('Ver os pedidos', () => vai('clientes'), 'forte') : null));
    const d = s.dev, T = d && R.TIPOS[d.tipo], ok = d && d.prog >= T!.alvo; add(el('h4', {}, 'Produto da empresa'));
    add(el('div.cartao', {}, el('h4', {}, d ? d.nome : 'Nenhum em andamento'), ...(d ? [el('p', {}, `${T!.nome} de ${R.TEMAS[d.tema]}`), barra(d.prog / T!.alvo * 100, 'agua', 'Progresso'), el('p', {}, `${Math.floor(d.prog / T!.alvo * 100)}% pronto, ${pl(d.bugs, 'bug', 'bugs')}.`)] : [el('p', {}, 'A ideia é sua: um site, app, jogo ou sistema que fica no ar com o nome da empresa e rende todo dia.')]),
      fazer ? botao(!d ? 'Começar um produto' : ok ? 'Publicar (2h)' : `Programar (${R.duraProjeto(s)}h)`, () => fazer({ k: !d ? 'novo' : ok ? 'publicar' : 'meu' }), 'forte') : null, s.produtos.length ? el('p', {}, `${pl(s.produtos.length, 'produto', 'produtos')} no ar, ${R.reais(s.produtos.reduce((a, p) => a + R.rendaDia(p), 0))} por dia.`) : null));
    if (!fazer) add(el('p.dica', {}, `Para programar e entregar, use o computador de casa${F!.sede ? ' ou a sua mesa na sede' : ''}.`));
    add(el('details.cartao', { open: F!.ent ? null : '' }, el('summary', {}, 'Como a empresa funciona'), el('ul', {}, ...COMO.map(t => el('li', {}, t)))));
  }
  function clientes() {
    const cabe = E.cabeObra(s); if (F!.ped.length && !cabe) add(el('p.dica', {}, `Vocês já têm ${pl(F!.obras.length, 'projeto de cliente', 'projetos de clientes')} em andamento. Entregue para pegar outro.`));
    for (const o of F!.ped) { const L = rosto(E.cliente(o), 'rh'), esc = escolhendo === o; add(el('div.cartao', {}, el('div.quem', {}, retrato(L), el('div', {}, el('h4', {}, E.cliente(o)), el('small', {}, `Quer: ${R.TIPOS[o.t].nome.toLowerCase()}`))), el('blockquote', {}, `"${E.falaCliente(o)}"`), el('p', {}, el('b.verde', {}, R.reais(o.v)), ` na entrega, prazo de ${o.d} dias. Espera nota ${nota(o.min)} ou mais. Cerca de ${Math.ceil(E.alvo(o) / 22)} sessões suas, menos o que a equipe fizer.`),
      ...(esc ? [el('b', {}, 'Pelo que o cliente disse, onde vale caprichar?'), el('div.opcoes', {}, ...(Object.keys(R.FOCOS) as Foco[]).map(g => botao(R.FOCOS[g], () => { E.aceitar(s, o, g); escolhendo = null; aba = 'projetos'; diz('Contrato assinado', `${E.nomeObra(o)}: entregar até o dia ${o.ate}.`); }, 'pil')))] : [botao(cabe ? 'Aceitar o pedido' : 'Aceitar (termine o atual antes)', () => { escolhendo = o; re(); }, 'forte', !cabe),
        el('div.opcoes', {}, botao(o.x ? 'Já negociou' : 'Pedir 15% a mais', () => { const ok = E.negociar(s, o); diz(E.cliente(o), ok ? `"Tá bom, você me convenceu." O valor subiu para ${R.reais(o.v)}.` : '"Esse é o meu limite." O valor continua o mesmo.', [], ok); }, 'pil', !!o.x), botao('Recusar', () => { F!.ped = F!.ped.filter(x => x !== o); diz(E.cliente(o), '"Sem problema. Quem sabe na próxima."'); }, 'pil'))]),
      el('small', {}, o.ate > s.dia ? `A proposta vale até o dia ${o.ate}.` : 'A proposta vale só até hoje.'))); }
    if (!F!.ped.length) add(el('div.cartao', {}, el('h4', {}, 'Nenhum pedido hoje'), el('p', {}, 'Os clientes aparecem de manhã. A chance aumenta com o nível da empresa, com produtos de nota 7 ou mais no ar e com alguém de vendas na equipe.'), el('p', {}, `Hoje, a chance de aparecer alguém amanhã é de ${Math.round(E.chance(s) * 100)}%.`)));
    if (F!.cont.length) add(el('div.cartao', {}, el('h4', {}, 'Contratos de manutenção'), ...F!.cont.map(([i, v, ate]) => el('div.linhaa', {}, el('span', {}, E.CLIENTES[i][0], el('br'), el('small', {}, `até o dia ${ate}`)), el('b.verde', {}, `${R.reais(v)} por mês`)))));
  }
  function equipe() {
    const max = N.equipe, x = E.frente(s), n = s.equipe.length; add(el('div.cartao', {}, el('h4', {}, `${n} de ${max} pessoas neste nível`), el('p', {}, !n ? 'Quem entra na equipe avança os projetos toda noite, enquanto você dorme.' : x ? `Trabalhando em: ${E.ehObra(x) ? E.nomeObra(x) : x.nome}.` : 'Sem projeto agora. Aceite um pedido ou comece um produto.'), el('b', {}, 'O que vem primeiro para a equipe?'), el('div.opcoes', {}, ...([['cliente', 'Projeto do cliente'], ['meu', 'Produto da empresa']] as const).map(([k, t]) => { const b = botao(t, () => { F!.time = k; pos.atualiza(); re(); }, 'pil' + (F!.time === k ? ' on' : '')); b.setAttribute('aria-pressed', String(F!.time === k)); return b; }))));
    for (const q of s.socios || []) { const Q = quem(s, q.p); add(el('div.cartao', {}, el('div.quem', {}, retrato(Q.look), el('div', {}, el('h4', {}, Q.nome), el('small', {}, Q.sexo === 'f' ? 'Sócia' : 'Sócio'))))); }
    for (const a of R.AJUDANTES) { const ja = E.tem(s, a.id), caio = a.id === 'caio' && s.caio < 3 && !ja; add(el('div.cartao', {}, el('div.quem', {}, retrato(cara(a.id)), el('div', {}, el('h4', {}, a.nome), el('small', {}, `${R.reais(a.mes)} por mês`))), el('p', {}, a.desc + (a.pts ? ` Por noite, adianta ${Math.round(a.pts / 22 * 20) * 5}% de uma sessão sua.` : '')), botao(ja ? 'Dispensar' : caio ? 'Precisa do respeito do Caio (3)' : n >= max ? 'Equipe cheia neste nível' : 'Contratar', () => { s.equipe = ja ? s.equipe.filter(x => x !== a.id) : [...s.equipe, a.id]; s.flags.mudou = 1; diz(a.nome, ja ? '"Foi bom enquanto durou. Se precisar, sabe onde me achar."' : '"Quando eu começo? Já comecei."', [{ t: ja ? a.nome + ' saiu da equipe' : a.nome + ' entrou na equipe', bom: !ja }]); }, ja ? '' : 'forte', !ja && (caio || n >= max)))); }
  }
  function sede() {
    const k = F!.sede, S = E.SEDES[k]; add(el('div.cartao', {}, k ? miniatura(s) : null, el('h4', {}, k ? `${S.nome}, no Centro` : 'A empresa funciona na sua casa'), el('p', {}, S.desc + (k ? ` Aluguel de ${R.reais(S.mes)} por mês. Vá pela porta de casa, pela rua ou pelo Centro.` : ' A sede própria abre no nível 3 da empresa.'))));
    E.SEDES.forEach((q, i) => { if (i <= k || (i === 2 && !k && nv < 5)) return; const falta = nv < q.nv ? `Empresa no nível ${q.nv}` : s.grana < q.entrada ? `Faltam ${R.reais(q.entrada - s.grana)}` : ''; add(el('div.cartao', {}, el('div.linhaa', {}, el('h4', {}, q.nome), el('b', {}, R.reais(q.entrada))), el('p', {}, `${q.desc} Aluguel de ${R.reais(q.mes)} por mês.`), el('p', {}, 'Lá você programa 20% mais rápido, a equipe rende 15% a mais e os clientes vão até você.'), botao(falta || (k ? 'Mudar para cá' : 'Abrir a sede'), () => { const l = E.alugar(s, i); s.flags.mudou = 1; som('nivel'); diz(q.nome, `A chave é sua. O nome ${s.empresa} já está na parede, meio torto. Agora está reto. Saia pela porta e escolha a sede.`, l); }, 'forte', !!falta))); });
    add(el('div.cartao', {}, el('h4', {}, 'Cor da empresa'), el('p', {}, 'Vai na placa, na parede e na fachada.'), el('div.opcoes', {}, ...E.CORES.map((x, i) => { const b = botao(x.nome, () => { F!.cor = i; s.flags.mudou = 1; pos.atualiza(); re(); }, 'pil' + (F!.cor === i ? ' on' : '')); b.setAttribute('aria-pressed', String(F!.cor === i)); return b; }))));
    if (k) add(botao('Devolver a sala e voltar para casa', () => { F!.sede = 0; s.flags.mudou = 1; diz('Sede', 'Você entregou a chave. A equipe volta a trabalhar de casa, de pantufa.'); }, '', s.local === 'sede'));
  }
}
/** A planta da sala, pequena, com a cor escolhida. */
function miniatura(s: State) { const P = plantaSede(s), c = desenhaPlanta(P, 10, false), H = (P.H - 8) / P.H, x = c.getContext('2d')!, M = moveis.marcasede(s), m = document.createElement('canvas'); x.drawImage(M, s.firma!.sede > 1 ? 148 : 120, 72 - M.height); for (const [a, b] of [...mesasSede(s)].sort((p, q) => p[1] - q[1])) { const t = moveis.mesafirma(s); x.drawImage(t, a * 32 - 8, (b + 1) * 32 + 4 - t.height); }
  m.width = c.width / 4; m.style.cssText = `zoom:1;width:100%;max-width:${c.width / 2}px;height:auto`; m.height = Math.floor(c.height * H / 4); m.getContext('2d')!.drawImage(c, 0, 0, c.width, c.height * H, 0, 0, m.width, m.height); return el('div.vitrina', {}, m); }
/** Abre no computador. Devolve a tarefa que precisa de minigame, ou nada quando a pessoa fecha. */
export const firmaPc = (s: State, pos: Pos) => painel(s.empresa, (c, fim) => { const d = () => { const y = c.scrollTop; c.replaceChildren(); telaFirma(s, c, pos, d, fim); c.scrollTop = y; }; d(); }).then(v => (v && typeof v === 'object' ? v as TarefaFirma : null));
/** O que acontece depois que o cliente recebe. */
export async function mostraEntrega(r: E.Entrega) {
  som(r.nota >= r.o.min ? 'nivel' : 'errado'); await painel(`${E.nomeObra(r.o)}: entregue!`, (c, fim) => c.append(el('p.notona', {}, el('b', {}, nota(r.nota)), ' de 10'), barra(r.nota * 10, r.nota >= r.o.min ? 'agua' : 'amor', 'Nota do cliente'), el('p', {}, `${E.cliente(r.o)} pagou ${R.reais(r.paga)}.${r.contrato ? ` E fechou um contrato de manutenção: ${R.reais(r.contrato)} por mês, por três meses.` : ''}`), el('ul.resumo', {}, ...r.motivos.map(m => el('li' + (m[0] === '-' ? '.ruim' : ''), {}, m.slice(2)))), botao('Continuar', () => fim(), 'forte')), false);
}
