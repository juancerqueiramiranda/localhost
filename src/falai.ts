// Falaí: o aplicativo de conversa. Mensagens que chegam, respostas prontas, texto livre e convites para sair.
import { retrato } from './art';
import { PESSOAS, quem } from './data';
import { criadas, pessoaDe } from './amor';
import { agendaPais, agora, impede, irmaos, online, TRAMPOS } from './rotina';
import { combinar, LUGARES, ocupada, porqueNao } from './encontros';
import { lacos, quer } from './lacos';
import * as R from './state';
import type { Conversa, Pid, State } from './state';
import { afeto, type Pos } from './celular';
import { botao, chips, el, txt } from './ui';
import { som } from './audio';

const um = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)], MAX = 14;
type Tipo = 'mae' | 'pai' | 'par' | 'amigo' | 'conhecido' | 'irmao' | 'rival' | 'g_familia' | 'g_turma' | 'g_trampo' | 'g_predio';
interface Roteiro { id: string; t: string[] | [string, string][]; ops: [string, number, string][]; se?: (s: State) => boolean; lugar?: string }
const ROTEIROS: Record<Tipo, Roteiro[]> = {
  mae: [
    { id: 'comeu', t: ['Já comeu?', 'E não vale café.'], ops: [['Já, mãe. Arroz, feijão e tudo', 2, 'Que orgulho. Tira foto da próxima vez.'], ['Miojo conta?', 1, 'Não. Vou mandar um pote.'], ['Esqueci', 0, 'ESQUECEU??? Come agora. Agora mesmo.']] },
    { id: 'figurinha', t: ['Aprendi a mandar figurinha', '🌹 Bom dia! 🌹', '🌹 Bom dia! 🌹'], ops: [['Mandou duas vezes, mãe', 1, 'É para você ter um dia duas vezes melhor.'], ['Linda! Manda mais', 3, 'Você pediu. Depois não reclama.'], ['🌹', 2, 'Aprendeu comigo!']] },
    { id: 'casaco', t: ['Vai esfriar. Leva um casaco.'], ops: [['Tá trinta graus', 1, 'Leva mesmo assim. Eu sinto essas coisas.'], ['Já está na mochila', 3, 'Quem te educou está de parabéns.']] },
    { id: 'wifi', t: ['Filh‹o|a›, a internet acabou', 'Acabou acabou?'], ops: [['Desliga e liga o aparelho da tomada', 3, 'VOLTOU. Você é um gênio. Vou contar para a sua tia.'], ['Acabou, só mês que vem', 2, 'Seu pai já estava saindo para comprar mais.']] },
    { id: 'orgulho', t: ['Falei de você no trabalho hoje', 'Disse que você mexe com computador', 'Agora tem três pessoas querendo consertar a impressora'], ops: [['Mãe, eu não conserto impressora', 1, 'Eu sei. Já marquei para sábado.'], ['Obrigad‹o|a›, mãe. De verdade', 4, 'Ai. Não me faz chorar no serviço.']] },
    { id: 'receita', t: ['Quer que eu te mande a receita do bolo de cenoura?'], ops: [['Quero!', 3, 'Cenoura, ovo, óleo, açúcar, farinha. Quantidade? No olho.'], ['Prefiro que você faça', 3, 'Espert‹o|a›. Domingo tem.']] },
  ],
  pai: [
    { id: 'joinha', t: ['👍'], ops: [['👍', 3, '👍'], ['Aconteceu alguma coisa?', 1, 'Não. É só um joinha.']] },
    { id: 'virus', t: ['Apareceu aqui que eu ganhei um celular', 'É só colocar o número do cartão'], ops: [['NÃO CLICA, PAI', 4, 'Eu sabia que era golpe. Estava testando você.'], ['Manda um print', 3, 'O que é print? Tirei uma foto da tela com a câmera da sua mãe.']] },
    { id: 'piada', t: ['Por que o computador foi ao médico?', 'Porque estava com vírus kkkk'], ops: [['KKKK essa foi boa', 4, 'Tenho mais quarenta dessas.'], ['Pai...', 2, 'Eu ri sozinho por cinco minutos.']] },
    { id: 'senha', t: ['Qual é a senha do meu e-mail?'], ops: [['Só você sabe a sua senha', 1, 'Então estamos perdidos.'], ['Vou te ajudar a criar uma nova, forte', 4, 'Forte como? Tipo "touro123"?']] },
    { id: 'jogo', t: ['Vi um jogo na TV e lembrei de você', 'Tinha um encanador'], ops: [['Clássico! Vamos jogar juntos?', 4, 'Vamos. Mas eu fico com o de verde.'], ['Eu prefiro os de código', 2, 'Tem jogo de código? Quem ganha?']] },
  ],
  par: [
    { id: 'bomdia', t: ['Bom dia ☀️', 'Sonhei que você tinha virado um pombo e continuava programando'], ops: [['E eu programava bem?', 4, 'Muito. Mas só em arrulho.'], ['Bom dia! Dormiu bem?', 4, 'Dormi. Melhor agora.'], ['Quem é?', -2, 'Nossa. Vou fingir que foi piada.']] },
    { id: 'foto', t: ['Olha a nuvem que eu achei', '[foto de uma nuvem com formato de pastel]'], ops: [['Parece a nossa primeira conversa: leve e com recheio', 5, 'Isso foi brega. Salvei.'], ['Agora eu quero pastel', 4, 'Era essa a mensagem escondida.']] },
    { id: 'saudade', t: ['Passei em frente àquele lugar que a gente gosta', 'Deu saudade'], ops: [['Também estou com saudade', 5, 'Então vamos resolver isso logo.'], ['Hoje foi corrido, mas pensei em você', 4, 'Pensou quanto? De zero a dez.']] },
    { id: 'musica', t: ['Fiz uma playlist com o seu nome', 'Tem 3 horas'], ops: [['Vou ouvir agora mesmo', 5, 'A faixa 7 é a mais importante. Não pula.'], ['Tem pagode?', 4, 'Tem pagode suficiente para uma vida.']] },
    { id: 'serie', t: ['Você viu o episódio sem mim?'], ops: [['Jamais', 4, 'O "continuar assistindo" me contou outra coisa. Mas eu perdoo.'], ['Só dez minutinhos...', 1, 'TRAIÇÃO. Vai ver de novo, com cara de surpresa.']] },
    { id: 'dia', t: ['Como foi o seu dia? Quero a versão comprida'], ops: [['Contar tudo, com detalhes', 5, 'Li duas vezes. Orgulho de você.'], ['Foi cansativo. E o seu?', 3, 'Também. Mas agora melhorou.']] },
  ],
  amigo: [
    { id: 'audio', t: ['Vou te mandar um áudio', '[áudio, 7:43]'], ops: [['Ouvir tudo com atenção', 4, 'Você ouviu MESMO? Ninguém ouve. Te considero demais.'], ['Resume em uma linha?', 1, 'O resumo é: eu tinha razão desde o começo.']] },
    { id: 'conselho', t: ['Preciso de um conselho sincero', 'Corto o cabelo ou não?'], ops: [['Corta!', 2, 'Cortei. Não quero falar sobre isso.'], ['Dorme e decide amanhã', 4, 'Pior que é um ótimo conselho.'], ['Me manda uma foto', 3, '[foto tremida] Não ajudou, né?']] },
    { id: 'print', t: ['Olha esse print', 'Não encaminha para ninguém'], ops: [['Segredo guardado', 4, 'Por isso que é você e não o grupo.'], ['Já encaminhei', -2, 'NÃO. Ah, é brincadeira. É brincadeira?']] },
    { id: 'jogo', t: ['Bora montar um time para o campeonato?', 'Falta alguém que saiba perder com dignidade'], ops: [['Tô dentro', 4, 'Perfeito. O nome do time é Boleto Vencido.'], ['Só se eu for técnico', 3, 'Aceito. Grita bastante.']] },
    { id: 'ajuda', t: ['Meu computador está fazendo um barulho', 'Tipo um avião'], ops: [['Limpa a ventoinha', 4, 'Tinha um biscoito lá dentro. Um biscoito inteiro.'], ['Ele só quer viajar', 3, 'Kkkk. Vou comprar uma passagem para ele.']] },
    { id: 'meme', t: ['[meme de um gato no computador]', 'Você todinh‹o|a›'], ops: [['Me senti observad‹o|a›', 3, 'O olhar é idêntico.'], ['Responder com um meme pior', 4, 'Eu cuspi o café. Parabéns.']] },
    { id: 'novidade', t: ['TENHO NOVIDADE', 'Mas só conto pessoalmente'], ops: [['Conta agora!', 2, 'Não. O suspense faz parte.'], ['Vou aí te ver então', 4, 'Agora sim. Traz pão de queijo.']] },
    { id: 'dificil', t: ['Hoje foi um daqueles dias'], ops: [['Quer falar ou quer distração?', 5, 'Distração primeiro. Falar depois. Valeu mesmo por perguntar.'], ['Manda ver, tô aqui', 5, 'Só de saber já ajudou.'], ['Vai passar', 1, 'É. Vai.']] },
    { id: 'feira', t: ['Tô com vontade de pastel', 'Vamos na feira?'], ops: [], lugar: 'feira', se: s => !R.util(s.dia) },
    { id: 'fliper', t: ['Achei um balde de fichas do fliperama', 'Elas vencem hoje. Eu acho.'], ops: [], lugar: 'fliperama' },
    { id: 'parque', t: ['O dia está bonito demais para ficar em casa', 'Parque?'], ops: [], lugar: 'parque' },
    { id: 'lanche', t: ['A lanchonete está com milk-shake em dobro', 'É um sinal'], ops: [], lugar: 'lanchonete' },
  ],
  conhecido: [
    { id: 'numero', t: ['Oi! Peguei seu número no grupo', 'Tudo bem?'], ops: [['Tudo! E com você?', 4, 'Tudo certo! Vi que você mexe com computador. Que legal.'], ['Quem é?', 0, 'Da praça! A gente se viu outro dia.']] },
    { id: 'dica', t: ['Você sabe de um lugar bom para comer por aqui?'], ops: [['Padaria do Osmar, pão na chapa', 4, 'Fui. Mudou a minha vida.'], ['Minha geladeira', 3, 'Kkkk. Gostei de você.']] },
    { id: 'tema', t: ['Tema escuro ou claro? É para uma pesquisa'], ops: [['Escuro, sempre', 3, 'Anotado. Você e mais 94%.'], ['Claro', 3, 'Coragem. Você é a primeira pessoa que admite.']] },
  ],
  irmao: [
    { id: 'carregador', t: ['Você pegou meu carregador?'], ops: [['Era seu?', 1, 'DEVOLVE'], ['Está na sala, do lado do sofá', 4, 'Milagre. Você é uma pessoa melhor hoje.']] },
    { id: 'segredo', t: ['Se a mãe perguntar, eu estava com você'], ops: [['Estava onde?', 2, 'Na biblioteca. Muito estudo.'], ['Vai custar um chocolate', 4, 'Extorsão. Combinado.']] },
    { id: 'ultimo', t: ['Alguém comeu o último pedaço de bolo', 'E não fui eu'], ops: [['Foi o pai', 3, 'Ele também disse que foi você.'], ['Fui eu. Desculpa', 3, 'Respeito a honestidade. Me deve um bolo inteiro.']] },
  ],
  rival: [
    { id: 'recorde', t: ['Vi que alguém bateu seu recorde no fliperama', 'Ah, espera. Fui eu.'], ops: [['Aproveita, dura pouco', 4, 'Isso foi uma ameaça? Gostei.'], ['Parabéns', 3, 'Você não pode ser legal. Estraga tudo.']] },
    { id: 'codigo', t: ['Meu código roda mais rápido que o seu'], ops: [['Rápido para onde? Para o erro?', 4, '...Boa. Essa eu vou deixar passar.'], ['Me mostra como você fez', 5, 'Sério? Tá. Mas não conta para ninguém que eu ajudei.']] },
  ],
  g_familia: [
    { id: 'bomdia', t: [['Tia Neide', '🌻 BOM DIA FAMÍLIA 🌻'], ['Pai', '👍'], ['Mãe', 'Alguém viu a tampa do pote azul?']], ops: [['Está comigo', 2, 'Mãe: TRAZ DE VOLTA'], ['Bom dia, família!', 3, 'Tia Neide: Que ‹educado|educada›! Diferente do primo.'], ['Sair de fininho', 0, 'Mãe: Eu vi que você visualizou.']] },
    { id: 'corrente', t: [['Tia Neide', 'Repassando: beber água virado para o norte cura gripe'], ['Pai', 'Para que lado fica o norte?']], ops: [['Isso é boato, tia', 2, 'Tia Neide: Recebi de um grupo sério.'], ['A bússola do celular mostra', 2, 'Pai: Estou virado. E agora?']] },
    { id: 'almoco', t: [['Mãe', 'Domingo tem almoço. Quem vem?'], ['Tia Neide', 'EU LEVO O PUDIM']], ops: [['Eu vou!', 3, 'Mãe: Vou fazer aquela lasanha.'], ['Tem opção sem uva-passa?', 3, 'Tia Neide: A uva-passa é uma tradição.']] },
  ],
  g_turma: [
    { id: 'prova', t: [['Nanda', 'gente a prova é AMANHÃ??'], ['Guto', 'que prova'], ['Nanda', 'GUTO']], ops: [['Vou mandar meu resumo', 4, 'Nanda: Você é a pessoa mais importante deste grupo.'], ['Que prova? [2]', 2, 'Guto: finalmente alguém como eu'], ['Tem revisão no YouTuto', 3, 'Nanda: link link link']] },
    { id: 'uniforme', t: [['Guto', 'amanhã é dia de ir fantasiado?'], ['Nanda', 'não'], ['Guto', 'já comprei a capa']], ops: [['Vai de capa', 3, 'Guto: decidido'], ['Guto, não.', 2, 'Guto: a capa já está passada']] },
    { id: 'cantina', t: [['Nanda', 'a cantina voltou com o pão de queijo'], ['Guto', 'ESTOU CHORANDO']], ops: [['Me guarda um', 3, 'Nanda: Guardei. Meio. Metade de um.'], ['Hoje eu pago', 4, 'Guto: que discurso bonito']] },
  ],
  g_trampo: [
    { id: 'deploy', t: [['Davi', 'quem fez deploy na sexta?'], ['Caio 10x', 'Eu. Com confiança.'], ['Davi', 'o site está em japonês']], ops: [['Vou olhar os logs', 4, 'Davi: herói sem capa'], ['Fica até melhor', 3, 'Caio 10x: Concordo. ありがとう.']] },
    { id: 'bolo', t: [['RH', 'Bolo na copa para os aniversariantes do mês'], ['Davi', 'já acabou'], ['RH', 'Mandei há 40 segundos']], ops: [['Guardaram um pedaço?', 2, 'Davi: guardei um pedaço da vela'], ['Parabéns para todo mundo!', 3, 'RH: Obrigada! Você é a única pessoa que respondeu.']] },
    { id: 'reuniao', t: [['Liderança', 'Podemos conversar rapidinho?'], ['Liderança', 'Era outro grupo, desculpem']], ops: [['Meu coração parou', 3, 'Davi: o meu também'], ['👍', 1, 'Liderança: 👍']] },
  ],
  g_predio: [
    { id: 'barulho', t: [['Dona Cida', 'Quem está arrastando móvel às 23h?'], ['Apto 302', 'É o meu cachorro'], ['Dona Cida', 'O seu cachorro arrasta móvel?']], ops: [['Ele está redecorando', 3, 'Apto 302: Ele tem muito bom gosto.'], ['Prometo fazer silêncio', 2, 'Dona Cida: Eu sabia que era você também.']] },
    { id: 'elevador', t: [['Síndico', 'O elevador volta amanhã'], ['Apto 101', 'Você disse isso em março'], ['Síndico', 'Não disse de qual ano']], ops: [['Escada faz bem', 2, 'Apto 801: Fala isso no meu andar.'], ['Posso olhar o painel?', 3, 'Síndico: Você já é meu candidato para o conselho.']] },
    { id: 'gato', t: [['Apto 204', 'Tem um gato na minha janela'], ['Apto 205', 'Ele mora aí'], ['Apto 204', 'Eu não tenho gato'], ['Dona Cida', 'Agora tem']], ops: [['Qual é o nome dele?', 3, 'Apto 204: Wi-Fi. Ele aparece e some.'], ['Foi assim comigo também', 3, 'Dona Cida: É assim com todo mundo.']] },
  ],
};
const NOMEG: Record<string, [string, string]> = { g_familia: ['Família 💛', 'Mãe, Pai, Tia Neide e mais 9'], g_turma: ['Turma sem prova', 'Nanda, Guto e mais 27'], g_trampo: ['Trampo (sem chefe)', 'Tem chefe'], g_predio: ['Condomínio', 'Dona Cida digitando...'] };
const conv = (s: State, id: string): Conversa => (s.zap![id] ??= { m: [] });
const poe = (s: State, id: string, m: Conversa['m'][number]) => { const c = conv(s, id); m[1] = txt(m[1]); c.m.push(m); if (c.m.length > MAX) c.m.splice(0, c.m.length - MAX); };
const manda = (s: State, id: string, t: string, nome?: string, conta = true) => { poe(s, id, nome ? [1, t, s.dia, s.h, nome] : [1, t, s.dia, s.h]); if (conta) { const c = conv(s, id); c.n = (c.n || 0) + 1; } };
export const naoLidas = (s: State) => Object.values(s.zap || {}).reduce((a, c) => a + (c.n || 0), 0);
const paisId = (id: string): id is 'mae' | 'pai' => id === 'mae' || id === 'pai', grupo = (id: string) => id.startsWith('g_');
function tipo(s: State, id: string): Tipo { if (paisId(id) || grupo(id)) return id as Tipo; const p = id as Pid, r = pessoaDe(s, p)?.rel, a = s.afeto[p] || 0; return s.par === p ? 'par' : r === 'irmao' ? 'irmao' : r === 'rival' && a < 25 ? 'rival' : a >= 25 ? 'amigo' : 'conhecido'; }
/** Todo mundo com quem dá para conversar hoje. */
export function lista(s: State): string[] {
  const g = ['g_familia', ...(s.matriculas.some(m => R.CURSOS[m.id].turno !== 'online') ? ['g_turma'] : []), ...(s.emprego && R.trilha(s) !== 'outro' ? ['g_trampo'] : []), ...(s.casa >= 0 ? ['g_predio'] : [])], ps = [...new Set([...criadas(s).map(x => x.id), ...(Object.keys(s.afeto) as Pid[])])].filter(p => pessoaDe(s, p) || (!/^c\d|^amor$/.test(p) && R.anos(s) >= 18));
  const t = (id: string) => { const m = s.zap?.[id]?.m.at(-1); return m ? m[2] * 24 + m[3] : -1; }; return [...ps, 'mae', 'pai', ...g].sort((a, b) => (s.zap?.[b]?.n ? 1 : 0) - (s.zap?.[a]?.n ? 1 : 0) || t(b) - t(a));
}
const nome = (s: State, id: string) => (grupo(id) ? NOMEG[id][0] : paisId(id) ? PESSOAS[id] : quem(s, id as Pid).nome), look = (s: State, id: string) => (paisId(id) ? s.familia[id] : quem(s, id as Pid).look);
const status = (s: State, id: string) => { if (grupo(id)) return NOMEG[id][1]; if (paisId(id)) { const a = agendaPais(s, id); return a.dorme ? 'dormindo' : a.onde === 'fora' ? 'no trabalho' : 'online'; } return (s.pais || 'br') !== 'br' ? 'visto por último ontem' : online(s, id as Pid); };
/** Toda manhã chegam de uma a três mensagens novas, sem repetir assunto antes da hora. */
export function mensagensDoDia(s: State) {
  s.zap ??= {}; for (const [id, c] of Object.entries(s.zap)) if (c.v?.includes('deve')) { c.v = c.v.filter(x => x !== 'deve'); manda(s, id, um(['Bom dia! Vi sua mensagem agora. Eu já estava dormindo.', 'Desculpa, dormi com o celular na cara. Tudo bem por aí?'])); }
  const l = lista(s).filter(id => !conv(s, id).q).sort(() => Math.random() - .5), par = s.par && l.includes(s.par) ? [s.par as string] : [], alvo = [...new Set([...(Math.random() < .5 ? par : []), ...l])].slice(0, s.dia === 1 ? 3 : 1 + Math.floor(Math.random() * 2.4));
  for (const id of alvo) { const c = conv(s, id), longe = (s.pais || 'br') !== 'br', todos = ROTEIROS[tipo(s, id)].filter(r => (!r.se || r.se(s)) && !(r.lugar && (longe || (r.lugar && s.dia < 2)))); let ops = todos.filter(r => !c.v?.includes(r.id)); if (!ops.length) { c.v = []; ops = todos; } if (!ops.length) continue; const r = um(ops); c.v = [...(c.v || []), r.id].slice(-12); c.q = r.id; for (const x of r.t) typeof x === 'string' ? manda(s, id, x) : manda(s, id, x[1], x[0]); }
  if (s.flags.niver) for (const id of l.slice(0, 5)) manda(s, id, um(['PARABÉNS!! 🎂 Muitos anos de vida e poucos bugs!', 'Feliz aniversário! Hoje o pastel é por minha conta.', 'Parabéns! Você está ficando mais ‹velho|velha› e mais legal.']), grupo(id) ? 'Tia Neide' : undefined);
}
const limpo = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const RISCO = /\b(me matar|suicid\w*|quero morrer|queria morrer|nao quero (mais )?viver|tirar (a )?minha vida|acabar com (a )?minha vida|me cortar|me machucar|sumir para sempre)\b/, PESADO = /\b(sexo|sexual|nude?s?|pelad\w+|transar|tesao|gostos[ao]|porno\w*|punheta|buceta|pau duro|foder|chupa\w*)\b/, FEIO = /\b(idiota|burr[oa]|imbecil|otari[oa]|lixo|babaca|trouxa|merda|vai se f\w*|vsf|fdp|puta|arrombad\w+|cala a boca|te odeio|desgrac\w+|cuz[ao]\w*)\b/;
/** Triagem do texto livre, usada também no Commitei. */
export const triagem = (texto: string): '' | 'risco' | 'pesado' | 'feio' => { const t = limpo(texto); return RISCO.test(t) ? 'risco' : PESADO.test(t) ? 'pesado' : FEIO.test(t) ? 'feio' : ''; };
export const CVV = 'Se isso for sobre você de verdade, e não só sobre o jogo: o CVV conversa com você de graça, 24 horas, pelo telefone 188 ou em cvv.org.br. Em emergência, ligue 192.';
/** Resposta para o que o jogador escreveu. Devolve o texto e quanto isso mexe no afeto. */
export function responde(s: State, id: string, texto: string): { t: string; v: number; ajuda?: boolean } {
  const t = limpo(texto), k = tipo(s, id), par = k === 'par', pais = paisId(id), a = pais ? agendaPais(s, id) : grupo(id) ? null : agora(s, id as Pid), P = grupo(id) || pais ? null : quem(s, id as Pid), r = (l: string[], v = 1) => ({ t: um(l), v }), faz = a ? (a.onde === 'fora' && pais ? TRAMPOS[s.familia[id === 'mae' ? 'tmae' : 'tpai']!].faz : a.faz.split('.')[0]) : '';
  if (RISCO.test(t)) return { t: 'Ei. Para tudo. Que bom que você me contou isso. Eu me importo com você e não quero que você passe por isso sem ninguém do lado. Fala com alguém agora, por favor.', v: 0, ajuda: true };
  if (PESADO.test(t)) return r(['Esse assunto não rola aqui. Vamos mudar de conversa?', 'Não, né? Me conta do seu dia, que é mais interessante.'], 0);
  if (FEIO.test(t)) return r(pais ? ['Olha o respeito. Respira e tenta de novo.'] : ['Assim não. Quando você quiser conversar de verdade, eu estou aqui.', 'Nossa. Isso doeu um pouco. Dia ruim?'], -3);
  if (grupo(id)) return { t: um(id === 'g_familia' ? ['Mãe: Que bom te ver por aqui!', 'Tia Neide: 🌻🌻🌻', 'Pai: 👍'] : id === 'g_turma' ? ['Guto: verdade', 'Nanda: kkkkk eu vou tirar print', 'Guto: não entendi mas concordo'] : id === 'g_trampo' ? ['Davi: exatamente o que eu ia dizer', 'Caio 10x: Isso devia estar num ticket.', 'RH: 💜'] : ['Dona Cida: Concordo plenamente, meu bem.', 'Síndico: Vou levar para a próxima assembleia.', 'Apto 302: 🐶']), v: 0 };
  if (/\bonde\b|ta fazendo|esta fazendo|fazendo o que|fazendo o q/.test(t)) return { t: `Estou ${faz}. ${par ? 'Queria que você estivesse aqui.' : pais ? 'E você, está se cuidando?' : 'E você?'}`, v: 1 };
  if (/te amo|amo voce|gosto (muito )?de voce|saudade|sinto sua falta|coracao/.test(t)) return pais ? r(['Também te amo, meu bem. Leva um casaco.', 'Ô. Assim eu me emociono. Te amo.'], 3) : par ? r(['Eu também. Muito. Mais do que pastel, e olha que é sério.', 'Li isso três vezes. Também gosto demais de você.'], 3) : k === 'irmao' ? r(['Eca. Também te amo. Não conta para ninguém.'], 3) : k === 'amigo' ? r(['Também te adoro! Amizade boa é isso.', 'Ownt. Você é uma das minhas pessoas preferidas.'], 2) : r(['Que fofo! A gente ainda está se conhecendo, né?'], 0);
  if (/namor|ficar comigo|sair comigo|encontro/.test(t)) return par ? r(['Encontro? Já estou pronto. Mentira, me dá dez minutos.'.replace('pronto', P!.sexo === 'f' ? 'pronta' : 'pronto')], 2) : !P ? r(['Namoro? Traz aqui em casa para a gente conhecer!'], 1) : impede(s, id as Pid) || !quer(s, id as Pid) ? r(['Eu gosto demais da nossa amizade do jeito que ela é!'], 0) : (s.afeto[id as Pid] || 0) < 25 ? r(['Calma! Vamos conversar mais um pouco primeiro?'], 0) : r(['Olha... se você chamar direitinho, eu não digo que não.', 'Tem um botão aí embaixo que resolve isso, sabia?'], 1);
  if (/\brole\b|\bsair\b|\bbora\b|vamos (n|a|p|j|s)|cinema|praia|parque|fliperama|pastel|lanche/.test(t)) return r(pais ? ['Vão! Mas voltem cedo.'] : ['Bora! Chama no botão aqui embaixo e escolhe o lugar.', 'Só fala onde. Eu já estou de tênis.'], 1);
  if (/triste|ansios|mal\b|chorando|dificil|sozinh|cansad|estress|exaust|desanimad|medo/.test(t)) return r(pais ? ['Ô, meu amor. Vem cá. Quer que eu ligue?', 'Dia ruim passa. Come alguma coisa quente e me conta tudo.'] : ['Poxa. Quer falar sobre isso ou quer que eu te distraia?', 'Tô aqui, tá? Sem pressa. Me conta o que aconteceu.', 'Você não precisa dar conta de tudo hoje. Já comeu? Já bebeu água?'], 2);
  if (/parabens|feliz aniversario/.test(t)) return r(['Obrigad' + ((pais ? id === 'mae' : P?.sexo === 'f') ? 'a' : 'o') + '! Não é hoje, mas eu aceito o carinho.'], 1); if (/obrigad|valeu|brigad/.test(t)) return r(['Imagina! Tamo junto.', 'Por nada! Você faria o mesmo por mim.'], 1); if (/desculp|foi mal|perdao/.test(t)) return r(['Tá tudo bem. Já passou.', 'Relaxa, eu nem lembrava mais. Lembrava, mas perdoei.'], 2);
  if (/dinheiro|pix|empresta|grana/.test(t)) return r(pais ? ['Filh‹o|a›, dinheiro não dá em árvore. Dá em casa, quando você ajuda na louça.'] : ['Se eu tivesse, eu dava. Eu tenho doze reais e um sonho.', 'Qual é o seu Pix? Mentira, eu ia pedir para você.'], 0);
  if (/fome|comi|almoc|jant|comida|miojo|pizza/.test(t)) return r(pais ? ['Tem comida no pote de sorvete. O de baixo.', 'Verdura também é comida, viu?'] : ['Agora eu também estou com fome. Valeu por nada.', 'Pastel resolve. Pastel sempre resolve.'], 1);
  if (/prova|escola|aula|estud|faculdade/.test(t)) return r(pais ? ['Estuda um pouquinho todo dia que não aperta no final.'] : ['Tem uma aula ótima sobre isso no YouTuto. Eu dormi, mas era ótima.', 'Você consegue. Se eu consegui, qualquer um consegue.'], 1);
  if (/codigo|program|bug|projeto|\bapp\b|jogo|sistema/.test(t)) return r(s.dev ? [`E o ${s.dev.nome}, está andando? Quero testar!`, pais ? 'Não entendi nada, mas estou com muito orgulho.' : 'Você fala de código e o seu olho brilha. Dá para ver daqui.'] : [pais ? 'Esse negócio de computador vai longe.' : 'Você devia começar um projeto seu. Eu seria a primeira pessoa a usar.'], 1);
  if (/trabalho|emprego|chefe|trampo|reuniao|salario/.test(t)) return r(pais ? [um(TRAMPOS[s.familia[id === 'mae' ? 'tmae' : 'tpai']!].conta)] : ['Trabalho é bom, mas já viu sexta-feira?', s.emprego ? 'E lá, está tudo certo? Se precisar reclamar, eu escuto.' : 'Vai aparecer coisa boa. Já olhou o Vagou hoje?'], 1);
  if (/kk|haha|rsrs|😂/.test(t)) return r(['KKKKKK', 'Parei tudo para rir.', 'Eu ri alto. Todo mundo olhou.'], 1); if (limpo(s.pet.nome).length > 2 && t.includes(limpo(s.pet.nome))) return r([`Manda foto! Eu só vim nessa conversa por causa de ${s.pet.nome}.`], 2);
  if (/bom dia|boa tarde|boa noite|\boi+\b|\bola\b|e ai|opa|salve|eae/.test(t)) return r(pais ? ['Oi, meu amor! Já comeu?', 'Oi, filh‹o|a›! 👍'] : par ? ['Oi! Eu estava justamente pensando em você.', 'Oiê. Meu dia acabou de melhorar.'] : ['Oi! Tudo certo por aí?', 'E aí! Sumid‹o|a›!', 'Opa! Fala tu.'], 1); if (/tudo bem|tudo bom|como (voce )?(vai|esta|ta)|beleza/.test(t)) return r([`Tudo certo! Agora estou ${faz}. E você?`, 'Tudo na paz. E com você, como estão as coisas?'], 1); if (/tchau|ate (mais|amanha|logo)|falou|vou dormir/.test(t)) return r(['Até! Se cuida.', 'Tchau! Dorme bem e bebe água.'], 1); if (/quantos anos|sua idade/.test(t) && P) return r(['O suficiente para saber que pastel é janta.'], 1);
  if (texto.trim().endsWith('?')) return r(['Boa pergunta. Deixa eu pensar e te respondo com a maior cara de quem sabia.', 'Hmm. Acho que sim. Ou não. O que você acha?', 'Pessoalmente eu te explico melhor.'], 1);
  return r(pais ? ['Entendi tudo. Mentira. Explica de novo?', 'Que bom, meu bem. 👍', '🌹'] : par ? ['Adoro quando você me conta essas coisas.', 'Me conta mais!'] : k === 'rival' ? ['Interessante. Vou usar isso contra você.', 'Hum.'] : ['Sério? Me conta mais!', 'Kkkk só você mesmo.', 'Faz sentido. Um sentido meio torto, mas faz.', 'Anotado. Vou lembrar disso para sempre.'], 1);
}
let aberta = '';
export const abrirConversa = (id: string) => { aberta = id; };
export function falai(s: State, c: HTMLElement, pos: Pos, re: () => void, fim: () => void) {
  if (aberta && lista(s).includes(aberta)) { conversa(s, c, pos, aberta, () => { aberta = ''; re(); }, fim); return; } aberta = '';
  c.append(el('div.zaplista', {}, ...lista(s).map(id => { const z = s.zap?.[id], m = z?.m.at(-1), b = botao('', () => { aberta = id; re(); }, 'zapc' + (z?.n ? ' nova' : '')); b.append(grupo(id) ? el('span.zapg.' + id, { 'aria-hidden': 'true' }, NOMEG[id][0][0]) : retrato(look(s, id)), el('span.zapt', {}, el('b', {}, nome(s, id)), el('small', {}, m ? `${m[0] === 0 ? 'Você: ' : m[4] ? m[4] + ': ' : ''}${m[1]}` : grupo(id) ? NOMEG[id][1] : 'Toque para conversar')), el('span.zaph', {}, m ? (m[2] === s.dia ? R.hora(m[3]) : m[2] === s.dia - 1 ? 'ontem' : 'dia ' + m[2]) : '', z?.n ? el('i', {}, String(z.n)) : null)); return b; })), R.anos(s) < 18 ? el('p.dica', {}, 'Aqui aparecem as pessoas que você conhece de verdade.') : '');
}
function conversa(s: State, c: HTMLElement, pos: Pos, id: string, volta: () => void, fim: () => void) {
  const z = conv(s, id), k = tipo(s, id), g = grupo(id), pessoa = !g && !paisId(id), p = id as Pid, msgs = el('div.zapm', { role: 'log', 'aria-live': 'polite' }), acoes = el('div.zapo'), inp = el('input', { id: 'zaptexto', maxlength: 120, placeholder: 'Escreva uma mensagem', autocomplete: 'off', 'aria-label': 'Mensagem' }) as HTMLInputElement; let espera = false; z.n = 0;
  const bolha = (m: Conversa['m'][number], ant?: Conversa['m'][number]) => [ant?.[2] !== m[2] ? el('div.zapd', {}, m[2] === s.dia ? 'Hoje' : m[2] === s.dia - 1 ? 'Ontem' : 'Dia ' + m[2]) : null, el('div.zapb' + ['.eu', '', '.av'][m[0]], {}, m[4] ? el('b', {}, m[4]) : null, el('span', {}, m[1]), m[0] < 2 ? el('small', {}, R.hora(m[3])) : null)].filter((x): x is HTMLElement => !!x);
  const pinta = () => { msgs.replaceChildren(...z.m.flatMap((m, i) => bolha(m, z.m[i - 1])), ...(espera ? [el('div.zapb.dig', {}, 'digitando...')] : [])); if (!z.m.length) msgs.append(el('div.zapb.av', {}, 'Comecem a conversa. As mensagens ficam só entre vocês.')); msgs.scrollTop = msgs.scrollHeight; opcoes(); };
  const gosta = (v: number) => { const ch = 'zap' + id, n = s.hoje.papo.filter(x => x === ch).length; if (!pessoa || (v > 0 && n >= 3)) { if (!pessoa && v > 0 && !n) { s.hoje.papo.push(ch); chips(R.aplica(s, { estresse: -3 })); } return; } s.hoje.papo.push(ch); if (s.par === id && v > 0) s.hoje.carinho = true; chips([afeto(s, p, Math.min(v, v > 1 ? 3 : 1)), ...(n ? [] : R.aplica(s, { estresse: -3, exp: 3 }))]); };
  const recebe = (t: string, v: number, quemFala?: string, ajuda = false) => { espera = true; pinta(); s.h += 1 / 12; setTimeout(() => { espera = false; if (g) { const i = t.indexOf(': '); manda(s, id, i > 0 ? t.slice(i + 2) : t, i > 0 ? t.slice(0, i) : quemFala, false); } else manda(s, id, t, undefined, false); if (ajuda) poe(s, id, [2, CVV, s.dia, s.h]); som('post'); if (v) gosta(v); if (!c.isConnected) z.n = (z.n || 0) + 1; pos.atualiza(); if (c.isConnected) pinta(); }, 650); };
  const escreve = (t: string) => { poe(s, id, [0, t, s.dia, s.h]); const st = status(s, id); if (st === 'dormindo') { z.v = [...(z.v || []), 'deve']; poe(s, id, [2, `${nome(s, id)} está dormindo e responde de manhã.`, s.dia, s.h]); pos.atualiza(); pinta(); return; } const r = responde(s, id, t); recebe(st === 'na aula' && !r.ajuda && r.v >= 0 && !z.m.slice(-4).some(m => m[1].startsWith('Tô na aula!')) && Math.random() < .35 ? 'Tô na aula! A professora está olhando. Falo com você no recreio.' : r.t, r.v, undefined, r.ajuda); };
  const vai = async (tp: 'encontro' | 'role', lugar = '') => { fim(); aberta = ''; if (await combinar(s, p, tp, lugar)) { poe(s, id, [0, `Fechado: ${LUGARES[s.passeio!.lugar].nome}. Já estou indo!`, s.dia, s.h]); } pos.atualiza(); };
  const opcoes = () => {
    const rot = z.q ? ROTEIROS[k].find(r => r.id === z.q) : undefined, l: HTMLElement[] = []; if (z.q && !rot) z.q = undefined;
    if (rot?.lugar) { const L = LUGARES[rot.lugar], n = ocupada(s, p) || porqueNao(s, rot.lugar) || (s.hoje.papo.includes('role' + p) ? 'Vocês já saíram hoje' : ''); l.push(botao(n ? `${L.nome}: ${n}` : `Bora! (${L.nome}, agora)`, () => { z.q = undefined; void vai('role', rot.lugar); }, 'pil', !!n || espera), botao('Hoje não vai dar', () => { z.q = undefined; poe(s, id, [0, 'Hoje não vai dar. Outro dia?', s.dia, s.h]); recebe('Tranquilo! A gente marca.', 0); }, 'pil', espera)); }
    else if (rot) l.push(...rot.ops.map(o => botao(o[0], () => { z.q = undefined; poe(s, id, [0, o[0], s.dia, s.h]); recebe(o[2], o[1]); }, 'pil', espera)));
    else { l.push(...(g ? ['Kkkkk', 'Bom dia, grupo!'] : ['Oi, tudo bem?', 'Onde você está?']).map(t => botao(t, () => escreve(t), 'pil', espera))); if (pessoa && (s.pais || 'br') === 'br') { if (k !== 'conhecido' && k !== 'rival') l.push(botao('Chamar para um rolê', () => void vai('role'), 'pil forte', espera || s.hoje.papo.includes('role' + p))); if (!impede(s, p) && quer(s, p) && (s.par === p || (!s.par && (s.afeto[p] || 0) >= 25))) l.push(botao('Chamar para um encontro', () => void vai('encontro'), 'pil amor', espera || s.hoje.papo.includes('encontro'))); } }
    acoes.replaceChildren(...l);
  };
  const form = el('form.zapf', { onsubmit: (e: Event) => { e.preventDefault(); const t = inp.value.trim(); if (!t || espera) return; inp.value = ''; if (z.q) z.q = undefined; escreve(t); } }, inp, el('button.forte', { type: 'submit' }, 'Enviar'));
  c.append(el('div.zapcab', {}, botao('Conversas', volta, 'volta'), g ? el('span.zapg.' + id, {}, NOMEG[id][0][0]) : retrato(look(s, id)), el('div', {}, el('b', {}, nome(s, id)), el('small', {}, pessoa ? `${lacos(s, p)[0]}. ${status(s, id)}` : status(s, id)))), msgs, acoes, form); pos.atualiza(); pinta(); void irmaos;
}
