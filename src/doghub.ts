// DogHub: a casa do seu código. No celular dá para ver tudo e conversar; o que mexe em código é no computador.
import { retrato } from './art';
import * as D from './dog';
import { visto } from './farda';
import { icone } from './lugares';
import type { Pos } from './celular';
import * as R from './state';
import type { Chip, Produto, State } from './state';
import { barra, botao, chips, el, painel } from './ui';
import { som } from './audio';

/** O que só o computador faz: main.ts roda o minigame e volta para cá. */
export type Tarefa = { k: 'issue'; p: Produto; m: number; d: number } | { k: 'pr'; r: number; t: number } | { k: 'ajuste'; pr: D.PR };
type Aba = 'perfil' | 'repos' | 'issues' | 'contribuir';
const n = (x: number) => Math.round(x).toLocaleString('pt-BR'), pl = (x: number, um: string, mais: string) => `${n(x)} ${x === 1 ? um : mais}`;
let aba: Aba = 'perfil', recado: { q: string; t: string; bom: boolean } | null = null;
export const abrirAba = (a: Aba) => { aba = a; recado = null; };
export const pendentes = (s: State) => D.abertas(s).length + (s.dog?.prs.filter(p => p.e === 2).length || 0);
const osso = () => el('i.osso', { 'aria-hidden': 'true' });
const DIF = ['Tranquilo', 'Médio', 'Difícil', 'Para corajosos'], TAG: Record<D.TipoIssue, string> = { bug: 'Bug', pedido: 'Pedido', duvida: 'Dúvida' };

/** Doze semanas de atividade, uma coluna por semana, de segunda a domingo. */
function mural(s: State) {
  const q = D.quadro(s), hoje = (s.dia - 1) % 7, cel: HTMLElement[] = []; let ativos = 0;
  for (let i = 0; i < 84; i++) { const d = s.dia - hoje - 77 + i, c = q[83 - (s.dia - d)], v = c === '-' || d < 1 ? -1 : +c; if (d > s.dia) { cel.push(el('i.vago')); continue; } if (v > 0) ativos++; cel.push(el(`i.q${v <= 0 ? 0 : v < 3 ? 1 : v < 5 ? 2 : v < 8 ? 3 : 4}${v < 0 ? '.antes' : ''}${d === s.dia ? '.hoje' : ''}`)); }
  return el('div.mural', {}, el('div.quadra', { role: 'img', 'aria-label': `${ativos} dias com código nas últimas 12 semanas` }, ...cel), el('div.linhaa', {}, el('small', {}, `${pl(ativos, 'dia', 'dias')} de código`), el('span.escala', { 'aria-hidden': 'true' }, 'menos', ...[0, 1, 2, 3, 4].map(k => el('i.q' + k)), 'mais')));
}
const linguas = (p: Produto) => { const L = D.LINGUAS[p.tipo]; return el('div.linguas', {}, el('div', { 'aria-hidden': 'true' }, ...L.map(l => el('i', { style: `width:${l[1]}%;background:${l[2]}` }))), el('small', {}, ...L.map(l => el('span', {}, el('i', { style: `background:${l[2]}` }), `${l[0]} ${l[1]}%`)))); };
const placar = (...l: [string, string][]) => el('div.placar', {}, ...l.map(([a, b]) => el('div', {}, el('b', {}, a), el('small', {}, b))));

export function doghub(s: State, c: HTMLElement, pos: Pos, re: () => void, fazer?: (t: Tarefa) => void) {
  D.adotar(s); const g = s.dog!, iss = D.abertas(s), mudar = g.prs.filter(p => p.e === 2).length, vai = (a: Aba) => { abrirAba(a); re(); }, feito = (l: Chip[], r: typeof recado = null) => { recado = r; chips(l); som(l[0]?.bom === false ? 'errado' : 'certo'); re(); };
  const noPc = (t: string, f: () => void, dis = false) => (fazer ? botao(t, f, 'forte', dis) : null), caixa = el('div.dog'); c.append(caixa); const add = (...x: Parameters<HTMLElement['append']>) => caixa.append(...x.filter(Boolean));
  add(el('div.opcoes.dogabas', {}, ...([['perfil', 'Perfil'], ['repos', 'Repositórios'], ['issues', 'Issues' + (iss.length ? ` (${iss.length})` : '')], ['contribuir', 'Contribuir' + (mudar ? ` (${mudar})` : '')]] as [Aba, string][]).map(([k, t]) => { const b = botao(t, () => vai(k), 'pil' + (aba === k ? ' on' : '')); if (aba === k) b.setAttribute('aria-current', 'true'); return b; })));
  if (recado) add(el('div.cartao.chamado', { role: 'status' }, el('b', {}, recado.q), el('p', {}, recado.t)));
  ({ perfil: telaPerfil, repos: telaRepos, issues: telaIssues, contribuir: telaContribuir })[aba]();

  function telaPerfil() {
    const f = D.perfilDog(s), seq = D.sequencia(s);
    add(el('div.dogeu', {}, retrato(visto(s)), el('div', {}, el('h4', {}, s.nome), el('small', {}, '@' + D.usuario(s)), el('span.selo', {}, f.nome)), icone('projetos')),
      placar([n(D.ossinhos(s)), 'ossinhos'], [n(s.produtos.length), s.produtos.length === 1 ? 'repo' : 'repos'], [n(g.ac), g.ac === 1 ? 'PR aceito' : 'PRs aceitos'], [n(seq), seq === 1 ? 'dia seguido' : 'dias seguidos']), mural(s));
    emProducao();
    add(el('div.cartao', {}, el('div.linhaa', {}, el('h4', {}, 'Força do perfil'), el('b.verde', {}, `${f.pts} de 100`)), barra(f.pts, 'agua', 'Força do perfil'), el('p', {}, f.pts >= 40 ? 'Quem contrata já olha o seu DogHub com respeito. Ele ajuda no currículo, no LinkedOut e na entrevista.' : 'Com 40, o RH começa a comentar o seu DogHub na entrevista.'), el('details', {}, el('summary', {}, 'O que conta'), el('ul', {}, ...f.linhas.map(([a, b, x, m]) => el('li' + (x ? '' : '.ruim'), {}, `${a}: ${b} (${x} de ${m})`))))));
  }
  function emProducao() {
    if (!s.dev) { add(el('p', {}, 'Nenhum projeto em andamento. Comece um no computador de casa.')); return; }
    const T = R.TIPOS[s.dev.tipo], l = D.recados(s.dev); add(el('div.cartao', {}, el('h4', {}, s.dev.nome), el('p', {}, `${T.nome} de ${R.TEMAS[s.dev.tema]}, em produção no seu computador`), barra(s.dev.prog / T.alvo * 100, 'agua', 'Progresso'), el('p', {}, `${Math.floor(s.dev.prog / T.alvo * 100)}% pronto, ${pl(s.dev.bugs, 'bug', 'bugs')}`), l.length ? el('ul.commits', { 'aria-label': 'Últimos commits' }, ...l.map(t => el('li', {}, t))) : ''));
  }
  function telaRepos() {
    emProducao();
    if (s.produtos.length) add(el('p.num', {}, el('b', {}, R.reais(s.produtos.reduce((a, p) => a + R.rendaDia(p), 0))), ' por dia'));
    if (!fazer && s.produtos.some(p => !p.rd)) add(el('p.dica', {}, 'No computador de casa dá para caprichar no README de cada projeto. Ele rende mais ossinhos por dia.'));
    for (const p of [...s.produtos].reverse()) add(el('div.cartao', {}, el('div.linhaa', {}, el('h4', {}, p.nome), el('b.nota' + (p.nota >= 7 ? '' : '.ruim'), {}, p.nota.toFixed(1).replace('.', ','))), el('small', {}, `${D.usuario(s)}/${D.slug(p.nome)}`), el('p', {}, `${R.TIPOS[p.tipo].nome} de ${R.TEMAS[p.tema]}, ${R.MONETS[p.monet].nome.toLowerCase()}`),
      el('p.conta', {}, el('span', {}, osso(), pl(p.oss || 0, 'ossinho', 'ossinhos')), el('span', {}, pl(D.copias(p), 'cópia', 'cópias')), el('span', {}, pl(D.commits(p), 'commit', 'commits'))), linguas(p),
      el('p', {}, `${n(p.usuarios)} usuários, ${R.reais(R.rendaDia(p))} por dia, ${pl(p.bugs, 'bug', 'bugs')}. Já rendeu ${R.reais(p.receita)}.`),
      p.motivos.length ? el('details', {}, el('summary', {}, 'Por que essa nota?'), el('ul', {}, ...p.motivos.map(m => el('li' + (m[0] === '-' ? '.ruim' : ''), {}, m.slice(2))))) : '',
      p.iss?.length ? botao(`Ver ${pl(p.iss.length, 'issue aberta', 'issues abertas')}`, () => vai('issues')) : '',
      p.rd ? el('p.dica', {}, 'README caprichado: mais ossinhos todo dia.') : fazer ? botao('Caprichar no README (1h)', () => feito(D.readme(s, p)), '', s.energia < 6) : ''));
    if (s.antigos) add(el('p.dica', {}, `E mais ${s.antigos.n} ${s.antigos.n === 1 ? 'projeto antigo que saiu' : 'projetos antigos que saíram'} do ar. No tempo deles, renderam ${R.reais(s.antigos.receita)}.`));
  }
  function telaIssues() {
    add(el('p', {}, iss.length ? 'Resolver deixa a nota do projeto maior. Deixar vencer derruba a nota e os ossinhos.' : s.produtos.length ? 'Nenhuma issue aberta. Quando alguém reclamar, pedir ou perguntar alguma coisa, aparece aqui.' : 'Publique um projeto. Os usuários abrem as issues sozinhos, com muita vontade.'));
    if (!fazer && iss.some(i => i.M.k !== 'duvida')) add(el('p.dica', {}, 'Bugs e pedidos são resolvidos no computador de casa. Dúvida dá para responder daqui.'));
    for (const { p, m, d, M, resta } of iss) {
      const volta = (M.ops || []).map((o, i) => [o, (i * 2 + m + d) % 3] as const).sort((a, b) => a[1] - b[1]).map(x => x[0]);
      add(el('div.cartao.issue', {}, el('div.linhaa', {}, el('h4', {}, `"${M.t}"`), el('span.selo.i-' + M.k, {}, TAG[M.k])), el('p', {}, `@${M.de} em ${p.nome}`), el('p' + (resta < 2 ? '.ruim' : '.dica'), {}, resta < 1 ? 'Vence hoje à noite' : resta < 2 ? 'Vence amanhã' : `Vence em ${resta} dias`),
        ...volta.map(o => botao(o[0], () => feito(D.responder(s, p, m, d, o[1]), { q: '@' + M.de, t: o[2], bom: o[1] > 0 }))),
        M.k === 'duvida' ? '' : noPc(M.k === 'bug' ? 'Resolver o bug (1h30)' : 'Fazer o que pediram (2h)', () => fazer!({ k: 'issue', p, m, d })) || '',
        M.k === 'pedido' ? botao('Recusar com educação (15 min)', () => { const r = D.recusar(s, p, m, d); feito(r.c, { q: '@' + M.de, t: r.ok ? 'Faz sentido. Obrigado por responder, quase ninguém responde.' : 'Tudo bem. Vou só guardar o meu ossinho, com carinho.', bom: r.ok }); }) : ''));
    }
  }
  function telaContribuir() {
    const dentro = g.prs.filter(p => p.e === 0 || p.e === 2), fim = g.prs.filter(p => p.e === 1 || p.e === 3), cheio = D.emAnalise(s) >= D.MAXPR;
    add(el('p', {}, 'Ajude nos projetos dos outros. Se aceitarem o seu código, você ganha experiência, seguidores e um perfil mais forte.'));
    for (const p of dentro) { const A = D.ABERTOS[p.r]; add(el('div.cartao' + (p.e === 2 ? '.chamado' : ''), {}, el('div.linhaa', {}, el('h4', {}, D.TAREFAS[A.ramo][p.t]), el('span.selo', {}, p.e ? 'Pediram mudança' : 'Em análise')), el('p', {}, `Seu pull request em ${A.dono}/${A.nome}`), p.e === 2 ? el('p', {}, D.REVISAO[p.c || 0]) : el('p.dica', {}, 'A resposta chega durante a noite.'), p.e === 2 ? noPc('Ajustar e reenviar (1h)', () => fazer!({ k: 'ajuste', pr: p })) || el('p.dica', {}, 'Ajuste no computador de casa.') : '', p.e === 2 ? botao('Desistir deste', () => { p.e = 3; feito([{ t: 'Pull request fechado', bom: false }]); }) : '')); }
    if (cheio) add(el('p.dica', {}, 'Você já tem dois pull requests em análise. Espere a resposta deles para mandar outro.')); else if (!fazer) add(el('p.dica', {}, 'Escolha com calma. O código sai no computador de casa.'));
    for (const o of D.ofertas(s)) { const A = D.ABERTOS[o.r], lv = R.nivel(s, A.ramo); add(el('div.cartao', {}, el('div.linhaa', {}, el('h4', {}, `${A.dono}/${A.nome}`), el('small.ossos', {}, osso(), n(A.oss))), el('p', {}, A.desc), el('p', {}, el('b', {}, 'Precisam de ajuda: '), D.TAREFAS[A.ramo][o.t]), el('div.selos', {}, el('span.selo', {}, DIF[A.dif]), el('span.selo', {}, `${R.RAMOS[A.ramo].nome}, seu nível: ${lv}`)), noPc('Mandar pull request (2h)', () => fazer!({ k: 'pr', r: o.r, t: o.t }), cheio) || '')); }
    if (fim.length) add(el('div.cartao', {}, el('h4', {}, 'Já respondidos'), el('ul.commits', {}, ...[...fim].reverse().map(p => el('li' + (p.e === 1 ? '' : '.ruim'), {}, `${D.ABERTOS[p.r].nome}: ${D.TAREFAS[D.ABERTOS[p.r].ramo][p.t].toLowerCase()} (${p.e === 1 ? 'aceito' : 'fechado'})`)))));
  }
}
/** No computador. Devolve a tarefa de código escolhida, ou nada se fechou. */
export async function doghubPc(s: State, pos: Pos): Promise<Tarefa | undefined> {
  return await painel('DogHub', (c, fim) => { const d = () => { const y = c.scrollTop; c.replaceChildren(); doghub(s, c, pos, () => { pos.atualiza(); d(); }, t => fim(t)); c.scrollTop = y; }; d(); }, true, 'doghub') as Tarefa | undefined;
}
