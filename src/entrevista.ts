// Tudo o que o jogador vê ao procurar emprego: Vagou, LinkedOut, recepção e entrevista.
import { devolve } from './remoto';
import { perfilDog } from './dog';
import { retrato } from './art';
import * as E from './empregos';
import * as R from './state';
import type { Convite, Look, State, Vaga } from './state';
import type { Pos } from './celular';
import { jogoChamado, jogoImprime, jogoTroco } from './minis';
import { aviso, barra, botao, chips, el, fala, jogoBug, painel, type Escolha } from './ui';
import { som } from './audio';

type Q = [string, [string, number, string][]];
// Cada resposta vale de 0 a 2. A última coisa é o que a pessoa do RH responde.
const RH: Q[] = [
  ['Fale um pouco sobre você.', [['Conto minha história em dois minutos e ligo com a vaga', 2, 'Gostei, foi direto ao ponto.'], ['"Eu sou uma pessoa que gosta de pessoas"', 1, 'Pessoas. Certo. Anotado.'], ['Leio o currículo em voz alta, com as margens', 0, 'Eu tenho uma cópia dele aqui, sabia?']]],
  ['Qual é o seu maior defeito?', [['Demorava para pedir ajuda. Hoje eu aviso cedo', 2, 'Isso vale ouro num time.'], ['Sou perfeccionista', 0, 'Você é a décima pessoa perfeccionista de hoje.'], ['Às vezes me perco no tempo quando estou resolvendo algo', 1, 'Pelo menos não disse perfeccionista.']]],
  ['Por que você quer trabalhar com a gente?', [['Pesquisei o que vocês fazem e tenho ideias para ajudar', 2, 'Olha só, alguém leu o site!'], ['Porque o boleto não se paga sozinho', 1, 'Sinceridade. A gente também tem boleto.'], ['Vocês quem são, mesmo?', 0, 'Está escrito na parede atrás de mim.']]],
  ['Conte sobre um erro que você cometeu.', [['Conto o erro, o conserto e o que mudei depois', 2, 'Todo mundo derruba algo. Pouca gente aprende.'], ['Nunca errei', 0, 'Interessante. Eu também nunca vi um unicórnio.'], ['Uma vez apaguei uma tabela. Prefiro não falar', 1, 'Vou respeitar o seu luto.']]],
  ['Onde você se vê daqui a cinco anos?', [['Mais experiente, ensinando quem está chegando', 2, 'Bonito, e dá para fazer aqui.'], ['Na sua cadeira', 1, 'Ela range. Pode levar.'], ['Em outra empresa, provavelmente', 0, 'Certo. Vou até tampar a caneta.']]],
  ['Como você lida com prazo apertado?', [['Combino o que entra agora e o que fica para depois', 2, 'Queria ouvir isso mais vezes.'], ['Café', 1, 'Tecnicamente, é uma estratégia.'], ['Prazo é um conceito', 0, 'O nosso cliente discorda do conceito.']]],
  ['E se você discordar de alguém do time?', [['Mostro dados, escuto o outro lado e sigo a decisão', 2, 'Podemos clonar você?'], ['Eu espero a pessoa ir embora e mudo tudo', 0, 'Vou fingir que não ouvi.'], ['Peço para outra pessoa resolver', 1, 'Funciona, até essa pessoa ser você.']]],
  ['Você sabe trabalhar sob pressão?', [['Sim, e aviso antes de a panela apitar', 2, 'Ótima metáfora. E ótima resposta.'], ['Sou a própria pressão', 0, 'Isso soou como ameaça.'], ['Depende. Quanto de pressão?', 1, 'Pergunta justa.']]],
  ['Tem alguma pergunta para a gente?', [['Como é o dia a dia do time e o que é sucesso nesta vaga?', 2, 'Melhor pergunta da semana.'], ['Qual é a senha do Wi-Fi?', 1, 'Só depois do contrato.'], ['Não', 0, 'Nenhuma? Nem uma pequena?']]],
  ['O que o seu último colega diria de você?', [['Que eu ajudo e deixo tudo documentado', 2, 'Documentado? De verdade? Uau.'], ['Que eu como a marmita dos outros', 0, 'Vou avisar a copa.'], ['Que eu falo pouco e entrego muito', 1, 'Dá para trabalhar com isso.']]],
];
const DINHEIRO = 'Por último: qual é a sua pretensão salarial?';
const embaralha = <T,>(a: T[]) => a.map(x => [Math.random(), x] as const).sort((x, y) => x[0] - y[0]).map(x => x[1]);
/** Um rosto fixo para a recepção e o RH de cada empresa. */
export function rosto(e: string, quem = 'rec'): Look { const h = (k: string, n: number) => Math.floor(E.hash(e + quem + k) * n), f = h('s', 2) === 1, social = E.FIRMAS[e]?.traje === 'social'; return { pele: h('p', 6), cabelo: f ? [2, 3, 5, 14, 22, 27, 29][h('c', 7)] : [0, 1, 4, 9, 11, 17][h('c', 6)], cor: h('k', 5), camisa: h('m', 8), oculos: h('o', 3) === 0, cilios: f, corpo: f ? 1 : 0, barba: f ? 0 : h('b', 3), veste: social ? { tronco: 'terno' } : {} }; }
const lugar = (v: Vaga) => ({ pt: 'em Portugal', ca: 'no Canadá', de: 'na Alemanha' } as Record<string, string>)[v.pais] || 'no Brasil';
const mudaPais = (s: State, v: Vaga) => v.pais !== (s.pais || 'br');

/** A entrevista: conversa com o RH e depois o teste da área. Indicação pula a conversa. */
export async function entrevista(s: State, c: Pick<Convite, 'v' | 'via' | 'pula' | 'por'>, pos: Pos, naPorta = false): Promise<boolean> {
  const v = { ...c.v }, K = R.CARGOS[v.cargo], cara = rosto(v.empresa, 'rh'), online = v.remoto || mudaPais(s, v); let pontos = 0;
  if (await fala(v.empresa, `${K.nome}, ${R.reais(R.pagaVaga(s, v))} por mês${mudaPais(s, v) ? ', morando ' + lugar(v) : v.remoto ? ', trabalhando de casa' : ''}. ${mudaPais(s, v) ? 'Lá fora, a moradia custa o dobro e você vende o seu veículo antes de ir. ' : ''}${c.pula ? `${c.por} falou muito bem de você, então vamos direto para o teste.` : online ? 'A chamada de vídeo já abriu. Sorria.' : 'Primeiro uma conversa com o RH, depois o teste.'}`, [{ t: 'Começar a entrevista', sub: c.pula ? 'Só o teste, 1h' : 'Conversa e teste, 2h' }, { t: 'Agora não' }], cara) !== 0) return false;
  s.convites = s.convites!.filter(x => !(x.v.empresa === v.empresa && x.v.cargo === v.cargo)); s.h += c.pula ? 1 : 2; s.hoje.vagas.push(v.id);
  if (!c.pula) {
    const r = online ? { pts: 0, t: '' } : E.roupa(s, E.FIRMAS[v.empresa]?.traje || 'livre'); let antes = online ? '' : r.pts >= 2 ? 'Que elegância! Vamos lá. ' : r.pts < 0 ? 'Hm. Roupa... corajosa. Vamos lá. ' : ''; const dog = K.trilha !== 'outro' ? perfilDog(s) : null; if (dog && dog.pts >= 40) antes += `Vi o seu DogHub antes de você chegar. ${dog.nome}, é? O time técnico gostou. `; pontos = (dog && dog.pts >= 40 ? 1 : 0) + (s.attr.comunicacao >= 5 ? 1 : 0) + Math.max(-1, Math.min(1, r.pts - (r.pts > 1 ? 1 : 0)));
    for (const [q, ops] of embaralha(RH).slice(0, 2)) { const l = embaralha(ops), i = await fala('RH, ' + v.empresa, antes + q, l.map(o => ({ t: o[0] })), cara); pontos += l[i][1]; antes = l[i][2] + ' '; }
    const bom = s.attr.comunicacao >= 4, i = await fala('RH, ' + v.empresa, antes + DINHEIRO, [{ t: 'O valor da vaga está ótimo' }, { t: 'Um pouco mais, e explico o porquê', sub: bom ? 'Pode render 8% a mais' : `Comunicação 4 (você tem ${s.attr.comunicacao})`, dis: !bom }, { t: 'Qualquer coisa serve', sub: 'Mais fácil de passar, paga 7% a menos' }], cara);
    if (i === 0) pontos++; if (i === 1 && Math.random() < .5 + s.attr.comunicacao * .05) { pontos++; v.mult *= 1.08; } if (i === 2) { pontos += 2; v.mult *= .93; }
    if (pontos < 3) { chips(R.aplica(s, { estresse: 6, exp: 12, energia: -6 })); s.flags.naos = (s.flags.naos || 0) + 1; await aviso('RH, ' + v.empresa, 'Obrigado pelo seu tempo. A gente entra em contato! (Não entraram em contato. Respostas honestas e que mostram trabalho em equipe costumam funcionar melhor.)', cara); pos.atualiza(); return true; }
    await aviso('RH, ' + v.empresa, pontos >= 5 ? 'Que conversa boa! Já mandei recado para o time pegar leve no teste.' : 'Gostei de conversar com você. Agora o pessoal técnico quer ver você na prática.', cara, 'Ir para o teste');
  }
  const n = K.trilha === 'ti' ? await jogoChamado(s) : K.trilha === 'outro' ? await jogoTroco(s) : Math.random() < .5 ? await jogoBug(s) : await jogoImprime(s), min = K.tarefas === 1 || pontos >= 5 || c.pula ? 1 : 2;
  if (n < min) { chips(R.aplica(s, { estresse: 6, exp: 14, energia: -6 })); s.flags.naos = (s.flags.naos || 0) + 1; await aviso('E-mail automático, ' + v.empresa, `Agradecemos o seu interesse. Seguimos com outros candidatos. ${min > 1 ? 'O teste pedia 2 estrelas.' : 'O teste pedia 1 estrela.'}`); pos.atualiza(); return true; }
  if (await fala(v.empresa, `A vaga de ${K.nome} é sua, por ${R.reais(R.pagaVaga(s, v))} por mês!${s.emprego ? ` Aceitar significa deixar o emprego atual (${s.emprego.empresa}).` : ''}`, [{ t: 'Aceitar a vaga' }, { t: 'Recusar' }], cara) !== 0) { pos.atualiza(); return true; }
  assina(s, v, c, naPorta); const fora = mudaPais(s, v), volta = devolve(s), l = R.contratar(s, v); chips(R.aplica(s, { exp: 60, estresse: -10 })); som('nivel'); s.flags.mudou = 1;
  await aviso(fora ? 'País novo' : 'Contrato assinado', [fora ? `Três conexões, duas malas e ${s.pet.nome} no colo. Você chegou.` : v.remoto ? 'O notebook da firma chega amanhã, pelo correio. Você trabalha de casa e no seu horário, menos quando a empresa marcar alguma coisa.' : 'Você começa no próximo dia útil.', volta, c.por && c.pula ? `${c.por} já espera o café de agradecimento.` : '', ...l.map(x => x.t)].filter(Boolean).join(' '), s.look); pos.atualiza(); return true;
}
function assina(s: State, v: Vaga, c: Pick<Convite, 'pula'>, naPorta: boolean) { if (c.pula) s.flags.indicado = 1; if (naPorta) s.flags.naporta = 1; s.flags.naos = 0; s.convites = s.convites!.filter(x => x.v.empresa !== v.empresa); s.curriculos = s.curriculos!.filter(x => x.v.empresa !== v.empresa); }

const VIA: Record<R.Via, string> = { vagou: 'Vagou', linkedout: 'LinkedOut', porta: 'Recepção', recrutador: 'Recrutador', indicacao: 'Indicação' };
const emServico = (s: State) => s.local === 'escritorio' || s.local === 'escola';
const linhaVaga = (s: State, v: Vaga) => { const K = R.CARGOS[v.cargo], aqui = s.pais || 'br'; return [el('div.linhaa', {}, el('h4', {}, K.nome), el('b.verde', {}, R.reais(R.pagaVaga(s, v)))), el('p', {}, v.empresa), el('div.selos', {}, el('span.selo.s-' + K.trilha, {}, { ti: 'T.I.', dev: 'Dev', outro: 'Balcão' }[K.trilha]), el('span.selo', {}, v.remoto ? 'Remoto' : 'Presencial'), K.tarefas === 1 && el('span.selo', {}, 'Meio período'), v.pais !== aqui && el('span.selo.s-fora', {}, R.nomePais(v.pais)), v.dolar && el('span.selo.s-fora', {}, 'Moeda forte'))]; };
/** Entrevistas marcadas e currículos em análise aparecem no topo dos dois aplicativos. */
function andamento(s: State, c: HTMLElement, pos: Pos, fim: () => void) {
  const cedo = s.h < 8 || s.h >= 20;
  for (const k of s.convites!) { const falta = k.ate - s.dia; c.append(el('div.cartao.chamado', {}, el('span.selo.s-dev', {}, 'Entrevista marcada'), ...linhaVaga(s, k.v), el('p.dica', {}, `Via ${VIA[k.via]}${k.por ? ': ' + k.por : ''}. ${falta > 0 ? `Vale por mais ${falta} ${falta > 1 ? 'dias' : 'dia'}` : 'Vale só hoje'}${k.pula ? '. Pula a conversa com o RH' : ''}${!k.v.remoto && k.v.pais === (s.pais || 'br') && E.FIRMAS[k.v.empresa] ? `. ${E.roupa(s, E.FIRMAS[k.v.empresa].traje).t}` : ''}.`), botao(emServico(s) ? 'Saia daqui antes de fazer a entrevista' : cedo ? 'Entrevistas das 8:00 às 20:00' : s.energia < 12 ? 'Descanse antes da entrevista' : 'Fazer a entrevista', () => { fim(); void entrevista(s, k, pos); }, 'forte', emServico(s) || cedo || s.energia < 12))); }
  if (s.curriculos!.length) c.append(el('div.cartao', {}, el('h4', {}, 'Em análise'), ...s.curriculos!.map(k => el('div.conta', {}, el('span', {}, `${R.CARGOS[k.v.cargo].nome}, ${k.v.empresa}`), el('small', {}, `${VIA[k.via]}, ${k.dia === s.dia ? 'enviado hoje' : `há ${s.dia - k.dia} ${s.dia - k.dia > 1 ? 'dias' : 'dia'}`}`)))));
}
const forcaCaixa = (nome: string, f: { pts: number; linhas: [string, string, number, number][] }, aberto = false) => el('div.cartao', {}, el('div.linhaa', {}, el('h4', {}, nome), el('b.verde', {}, `${f.pts} de 100`)), barra(f.pts, 'agua', nome), el('p.dica', {}, E.nomeForca(f.pts)), el('details', { open: aberto }, el('summary', {}, 'O que conta'), el('ul', {}, ...f.linhas.map(([a, b, n, m]) => el('li' + (n ? '' : '.ruim'), {}, `${a}: ${b} (${n} de ${m})`)))));
function cartaoVaga(s: State, v: Vaga, via: 'vagou' | 'linkedout', re: () => void) {
  const f = R.faltaVaga(s, v), foi = E.jaCorre(s, v) || (s.hoje.vagas.includes(v.id) ? 'Você já tentou hoje' : ''), cheio = s.hoje.vagas.length >= E.MAXENVIOS, trava = !!foi || cheio || emServico(s) || s.h >= 25;
  const manda = (carta: boolean) => { chips(E.enviar(s, v, via, carta)); som('post'); re(); };
  return el('div.cartao' + (f.length ? '.fraco' : ''), {}, ...linhaVaga(s, v), ...(f.length ? [el('p.dica', {}, 'Falta: ' + f.join(', '))] : foi ? [el('p.dica', {}, foi)] : [el('p.dica', {}, `Seu currículo tem ${E.nomeChance(E.chance(s, v, via))} aqui`), botao('Enviar currículo (30 min)', () => manda(false), 'forte', trava), botao('Enviar com carta caprichada (1h30)', () => manda(true), '', trava)]));
}
const ordena = (s: State, l: Vaga[]) => l.map(v => [v, R.faltaVaga(s, v).length] as const).sort((a, b) => a[1] - b[1] || (a[1] ? 1 : -1) * (R.pagaVaga(s, a[0]) - R.pagaVaga(s, b[0]))).map(x => x[0]);

/** Vagou: manda o currículo e espera. */
export function vagou(s: State, c: HTMLElement, pos: Pos, re: () => void, fim: () => void) {
  const resta = Math.max(0, E.MAXENVIOS - s.hoje.vagas.length);
  c.append(el('p', {}, s.emprego ? `Hoje: ${R.CARGOS[s.emprego.cargo].nome}, ${s.emprego.empresa}. ${R.reais(R.salario(s))} por mês${s.emprego.remoto ? ', remoto' : ''}.` : 'Sem emprego no momento.'), el('p.dica', {}, emServico(s) ? 'Procurar vaga no Wi-Fi daqui não pega bem. Espere chegar em casa.' : `Mande o currículo e espere de 1 a 3 dias pela resposta. ${resta ? `Hoje ainda dá para enviar ${resta}.` : 'Por hoje chega de enviar.'} As vagas mudam a cada três dias.`));
  if ((s.pais || 'br') !== 'br') c.append(botao('Voltar para o Brasil', async () => { fim(); if (await fala('Voltar para o Brasil?', s.emprego && !s.emprego.remoto ? 'Você sai do emprego atual. A saudade não aceita home office.' : 'Seu trabalho remoto vai junto. O pão de queijo te espera.', [{ t: 'Ficar mais um pouco' }, { t: 'Comprar a passagem', sub: 'R$ 2.500', dis: s.grana < 2500 }], s.look) === 1) { if (s.emprego && !s.emprego.remoto) s.emprego = null; chips(R.aplica(s, { grana: -2500, estresse: -20 })); const l = R.mudarPais(s, 'br'); await aviso('Lar', ['Sua mãe estava no aeroporto com um cartaz. O nome estava errado, de tão nervosa.', ...l.map(x => x.t)].join(' '), s.familia.mae); } pos.atualiza(); }, 'op', emServico(s)));
  andamento(s, c, pos, fim); c.append(forcaCaixa('Seu currículo', E.forca(s))); for (const v of ordena(s, R.vagasDoDia(s).filter(v => !v.dolar))) c.append(cartaoVaga(s, v, 'vagou', re));
}

const POSTS: [string, string][] = [
  ['Coach Everton', 'Demiti o meu despertador. Hoje acordo com propósito. Cheguei atrasado, mas com propósito.'], ['Recrutadora Vânia', 'Vaga júnior! Requisitos: 8 anos de experiência, carro próprio e bom humor às segundas.'], ['Diretor de Sinergia', 'Não somos uma empresa. Somos uma família que emite nota fiscal.'],
  ['Tiago, 23, CEO', 'Acordei às 3h50. Às 4h eu já tinha postado que acordei às 3h50.'], ['Paula, dev sênior', 'Quem mandou "oi, sumida" no meu inbox e era vaga de estágio, eu vi.'], ['Órbita', 'Aqui o seu crescimento é do tamanho do seu banco de horas. Venha orbitar!'],
  ['Seu Osmar, padeiro', 'O que o pão francês me ensinou sobre escala: faça muitos, faça cedo, venda quente.'], ['Coach Everton', 'O fracasso é só um sucesso que ainda não fez networking.'], ['Consultora Zilda', 'Troquei a palavra "problema" por "desafio". Agora tenho 47 desafios e a mesma enxaqueca.'],
];
let abaRede = 'perfil';
/** LinkedOut: a rede social de trabalho. O Commitei é para piada, aqui é para parecer sério. */
export function linkedout(s: State, c: HTMLElement, pos: Pos, re: () => void, fim: () => void) {
  const r = s.rede!, f = E.perfil(s), br = (s.pais || 'br') === 'br', abas: [string, string][] = [['perfil', 'Perfil'], ['mural', 'Mural'], ['pontes', 'Indicações'], ['fora', br ? 'Lá fora' : 'Vagas']];
  c.append(el('div.quem', {}, retrato(s.look), el('div', {}, el('h4', {}, s.nome), el('small', {}, E.titulo(s)))), el('p.num', {}, el('b', {}, r.conexoes.toLocaleString('pt-BR')), ' conexões'));
  andamento(s, c, pos, fim);
  c.append(el('div.opcoes', {}, ...abas.map(([k, n]) => { const b = botao(n, () => { abaRede = k; re(); }, 'pil' + (abaRede === k ? ' on' : '')); b.setAttribute('aria-pressed', String(abaRede === k)); return b; })));
  if (abaRede === 'perfil') {
    c.append(forcaCaixa('Força do perfil', f, true), el('p.dica', {}, R.anos(s) < 16 ? 'Recrutadores só procuram você a partir dos 16 anos. Até lá, vá montando o perfil.' : f.pts < 35 ? 'Com 35 pontos os recrutadores começam a aparecer sozinhos.' : f.pts < 60 ? 'Os recrutadores já encontram você. Com 60 pontos aparecem também os de fora.' : 'Seu perfil aparece até para os recrutadores de fora. Fique de olho de manhã.'));
    const ja = s.flags.conectou === s.dia; c.append(botao(ja ? 'Conexões de hoje feitas' : 'Fazer conexões (30 min)', () => { chips(E.conectar(s)); som('post'); re(); }, 'forte', ja || s.energia < 4 || s.h >= 26));
  }
  if (abaRede === 'mural') {
    const ja = s.flags.textao === s.dia; c.append(el('p', {}, ja ? 'O textão de hoje já emocionou quem tinha que emocionar.' : 'Escreva um textão. Quanto mais sério o tom, melhor (1h).'));
    if (!ja) c.append(el('div.grade.uma', {}, ...E.temasDoDia(s).map(t => botao(`${E.maiuscula(t[0])} me ensinou sobre ${t[1]}`, () => { const x = E.textao(s, t); som('post'); chips(x.c); re(); void aviso('LinkedOut', x.r, s.look); }, 'op', s.energia < 6 || s.h >= 26))));
    const outros = [0, 1, 2, 3].map(i => POSTS[(s.dia * 2 + i) % POSTS.length]); c.append(el('div.feed', {}, ...r.feed.map(p => el('article' + (p.eu ? '.eu' : ''), {}, el('b', {}, p.q), el('p', {}, p.t), el('small', {}, `${p.c.toLocaleString('pt-BR')} aplausos, dia ${p.d}`))), ...outros.map(([q, t], i) => el('article', {}, el('b', {}, q), el('p', {}, t), el('small', {}, `${(E.hash(t) * 4000 + i * 7 | 0).toLocaleString('pt-BR')} aplausos`)))));
  }
  if (abaRede === 'pontes') {
    const l = E.pontes(s); c.append(el('p', {}, br ? 'Quem trabalha ou conhece gente em uma empresa pode indicar você. Indicação pula a conversa com o RH.' : 'Seus contatos estão no Brasil. Aqui fora, é perfil forte e porta da empresa.')); if (br && !l.length) c.append(el('p.dica', {}, 'Você ainda não conhece ninguém. Converse com as pessoas na rua e no trabalho.'));
    for (const p of l) {
      const x = E.vagasNa(s, p.empresa), ok = x.find(y => !y.falta.length && !E.jaCorre(s, y.v)), espera = E.esperaPonte(s, p), pouco = p.laco < p.min, minhaCasa = s.emprego?.empresa === p.empresa;
      const t = minhaCasa ? 'Você já trabalha lá' : pouco ? `Amizade ${Math.round(p.laco)} de ${p.min}` : espera ? `Pode pedir de novo em ${espera} ${espera > 1 ? 'dias' : 'dia'}` : !ok ? (x.some(y => E.jaCorre(s, y.v)) ? 'Já está em andamento' : 'Falta: ' + (x[0]?.falta.join(', ') || 'vaga aberta')) : '';
      c.append(el('div.cartao' + (t ? '.fraco' : ''), {}, el('div.quem', {}, p.look && retrato(p.look), el('div', {}, el('h4', {}, p.nome), el('small', {}, 'Conhece gente de dentro: ' + p.empresa))), ok && !t ? el('p', {}, `${R.CARGOS[ok.v.cargo].nome}, ${R.reais(R.pagaVaga(s, ok.v))}`) : null, t ? el('p.dica', {}, t) : botao('Pedir indicação', () => { s.flags['ind_' + p.id] = s.dia; E.convidar(s, { v: ok!.v, via: 'indicacao', pula: true, por: p.nome }, 5); som('certo'); chips([{ t: 'Entrevista marcada', bom: true }, ...R.aplica(s, { exp: 8 })]); re(); void aviso(p.nome, '"Falei com o pessoal. Disse que você é ótima pessoa e que chega no horário. Não me faz passar vergonha, tá?"', p.look || s.look); }, 'forte', emServico(s))));
    }
  }
  if (abaRede === 'fora') {
    const l = R.vagasDoDia(s).filter(v => (br ? v.dolar : true)); c.append(el('p.dica', {}, br ? 'Remoto em moeda forte ou de mudança para outro país. Quem decide é a força do seu perfil. A resposta chega em 1 a 3 dias.' : 'As mesmas vagas da cidade, mas aqui quem fala é o seu perfil.')); for (const v of ordena(s, l)) c.append(cartaoVaga(s, v, 'linkedout', re));
  }
}

/** De manhã: respostas dos currículos e recrutadores. */
export async function caixaDeEntrada(s: State) {
  const l = E.respostas(s); if (l.length) { som(l.some(x => x.bom) ? 'nivel' : 'post'); await painel('Caixa de entrada', (c, fim) => { for (const x of l) c.append(el('div.cartao' + (x.bom ? '.chamado' : ''), {}, el('h4', {}, x.empresa), el('small', {}, R.CARGOS[x.cargo].nome), el('p', {}, x.t))); if (l.some(x => x.bom)) c.append(el('p.dica', {}, 'Para fazer a entrevista, abra o Vagou ou o LinkedOut no celular.')); const b = botao('Continuar', () => fim(), 'forte'); c.append(b); b.focus({ preventScroll: true }); }, false); }
  const v = E.recrutador(s); if (!v) return; som('post'); const K = R.CARGOS[v.cargo], cara = rosto(v.empresa, 'caca');
  const i = await fala((cara.cilios ? 'Recrutadora' : 'Recrutador') + ' no LinkedOut', `Oi, ${s.nome}! Vi seu perfil e lembrei de você na hora, embora a gente nunca tenha se falado. Tenho uma vaga na mão: ${K.nome}, ${v.empresa}, ${R.reais(R.pagaVaga(s, v))} por mês, ${v.remoto ? 'remoto' : 'presencial'}. Vamos conversar?`, [{ t: 'Topo conversar', sub: 'Marca uma entrevista, vale 4 dias' }, { t: 'Agradecer e recusar' }], cara);
  if (i === 0) { E.convidar(s, { v, via: 'recrutador' }); chips([{ t: 'Entrevista marcada', bom: true }]); }
}

/** A recepção de uma empresa no Centro. */
export async function recepcao(s: State, e: string, pos: Pos, trabalhar: (() => Promise<unknown>) | null) {
  const F = E.FIRMAS[e], cara = rosto(e), H = E.horario(s), W = E.roupa(s, F.traje), traje = F.traje === 'social' ? 'Traje da casa: social.' : 'Traje da casa: venha como quiser.';
  if (trabalhar) { const i = await fala(e, 'Seu crachá funciona de primeira. Em algum lugar, um estagiário bate palma.', [{ t: 'Entrar para trabalhar' }, { t: 'Só passei na frente' }], cara, true); if (i === 0) await trabalhar(); return; }
  if (s.emprego?.empresa === e) { await aviso(e, 'Hoje não é a sua hora de estar aqui. Aproveita!', cara); return; }
  if (!H.aberto) { await aviso(e, `${F.ramo}. ${H.t}`, cara); return; }
  const marcada = s.convites!.find(c => c.v.empresa === e); if (marcada) { const i = await fala(e, `"Ah, você é a entrevista das ${R.hora(Math.ceil(s.h))}! Pode subir." ${W.t}.`, [{ t: 'Subir para a entrevista', sub: marcada.pula ? 'Indicação: direto para o teste' : 'RH e teste, 2h', dis: s.energia < 12 }, { t: 'Volto depois' }], cara, true); if (i === 0) await entrevista(s, marcada, pos); return; }
  const l = E.vagasNa(s, e), ok = l.filter(x => !x.falta.length), espera = E.esperaPorta(s, e), pend = l.map(x => E.jaCorre(s, x.v)).find(Boolean);
  if (!ok.length) { await aviso(e, `${F.oi} (${l[0] ? `A vaga mais perto de você é ${R.CARGOS[l[0].v.cargo].nome}. Falta: ${l[0].falta.join(', ')}.` : 'Nenhuma vaga aberta hoje.'})`, cara); return; }
  if (espera || pend) { await aviso(e, pend ? `"Seu currículo já está com a gente. ${pend}. Relaxa e toma uma água."` : `"Você de novo? O RH pediu para voltar daqui a ${espera} ${espera > 1 ? 'dias' : 'dia'}."`, cara); return; }
  let v = ok[0].v; if (ok.length > 1) { const i = await fala(e, F.oi, ok.map(x => ({ t: R.CARGOS[x.v.cargo].nome, sub: `${R.reais(R.pagaVaga(s, x.v))} por mês, presencial` })), cara, true); if (i < 0) return; v = ok[i].v; }
  const K = R.CARGOS[v.cargo], ops: Escolha[] = [{ t: 'Pedir para falar com o RH agora', sub: `Lábia: comunicação ${s.attr.comunicacao}. Pode dar entrevista na hora, ou porta na cara`, dis: s.energia < 12 }, { t: 'Deixar o currículo na recepção', sub: 'Resposta em 1 ou 2 dias, com mais chance do que pelo app' }, { t: 'Só estava olhando' }];
  const i = await fala(e, `${ok.length > 1 ? '' : F.oi + ' '}${K.nome}, ${R.reais(R.pagaVaga(s, v))} por mês. ${traje} ${W.t}.${H.pts ? ` ${H.t}.` : ''}`, ops, cara); if (i === 2) return; s.h += .5;
  if (i === 1) { s.flags['porta_' + e] = s.dia; chips(E.enviar(s, v, 'porta', false, W.pts * .05)); som('certo'); await aviso(e, W.pts < 0 ? '"Vou colocar na pilha. Na pilha de baixo."' : '"Prontinho, vai direto para a mesa do RH. Papel ainda funciona, sabia?"', cara); pos.atualiza(); return; }
  const r = E.labia(s, e, v);
  if (r === 'barrado') { som('errado'); chips(R.aplica(s, { estresse: 7, exp: 10 })); await aviso(e, `O segurança acompanhou você até a calçada com muita educação. ${W.pts < 1 ? W.t + '. ' : ''}${H.pts < 0 ? H.t + '. ' : ''}${s.attr.comunicacao < 4 ? 'Mais comunicação também ajuda. ' : ''}Volte em 3 dias.`, cara); }
  if (r === 'pilha') { chips(E.enviar(s, v, 'porta', false, .1)); await aviso(e, '"O RH está em reunião, mas gostei de você. Vou colocar o seu currículo no topo da pilha." A resposta chega em 1 ou 2 dias.', cara); }
  if (r === 'entrevista') { som('certo'); chips(R.aplica(s, { exp: 15 })); const c: Convite = { v, via: 'porta', ate: s.dia + 2 }; E.convidar(s, c, 2); await aviso(e, '"Sabe que você deu sorte? Alguém acabou de faltar. Sobe, é no segundo andar!"', cara); await entrevista(s, c, pos, true); }
  pos.atualiza();
}
/** O Seu Osmar não tem RH: é conversa no balcão e um teste de troco. */
export async function vagaPadaria(s: State, pos: Pos, cara: Look) {
  const v: Vaga = { id: 'balcao' + s.dia, empresa: 'Padaria do Osmar', cargo: 'padaria', remoto: false, pais: 'br', dolar: false, mult: 1 }; if (await fala('Padaria do Osmar', `"Preciso de alguém no balcão, meio período, ${R.reais(R.pagaVaga(s, v))}. Sabe dar troco? Então mostra."`, [{ t: 'Fazer o teste do troco', sub: '1h' }, { t: 'Deixa para lá' }], cara) !== 0) return;
  s.h += 1; s.hoje.vagas.push(v.id); if (await jogoTroco(s) < 1) { chips(R.aplica(s, { exp: 8, estresse: 4 })); await aviso('Padaria do Osmar', '"Você me deu dinheiro a mais. Eu gostei, mas não vai dar certo. Tenta amanhã."', cara); return; }
  if (await fala('Padaria do Osmar', `"‹Contratado|Contratada›! O avental é aquele com a mancha."${s.emprego ? ` Aceitar significa deixar o emprego atual (${s.emprego.empresa}).` : ''}`, [{ t: 'Vestir o avental' }, { t: 'Recusar' }], cara) === 0) { R.contratar(s, v); s.flags.naos = 0; som('nivel'); chips(R.aplica(s, { exp: 40, estresse: -6 })); s.flags.mudou = 1; } pos.atualiza();
}
