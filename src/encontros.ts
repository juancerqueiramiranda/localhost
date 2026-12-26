// Encontros e rolês: lugares de verdade, com coisas para fazer junto. O cenário de cada um está em passeio.ts.
import { quem } from './data';
import { agora, moraJunto } from './rotina';
import * as R from './state';
import type { Delta, Pid, State } from './state';
import { afeto } from './celular';
import { aviso, chips, fala, hud, jogoFlow } from './ui';
import { jogar } from './arcade';
import { som } from './audio';

type Op = [string, number, string];
interface Ativ { q: string; h: number; preco?: number; ops?: Op[]; jogo?: 'flow' | 'fliper' | 'grua'; passos?: string[]; bom?: string; meio?: string; ruim?: string; d?: Delta; come?: boolean }
export interface Lugar { nome: string; sub: string; preco: number; de: number; ate: number; ama?: 'cinema' | 'praia' | 'jantar' | 'show'; chega: string; ativ: Record<string, Ativ> }
const PIPOCA: Ativ = { q: 'Doce ou salgada?', h: .25, preco: 18, ops: [['Meio a meio', 4, 'Diplomacia em forma de balde. Perfeito.'], ['Salgada, com muita manteiga', 3, 'O balde ficou transparente. Valeu a pena.'], ['A maior que tiver', 2, 'Acabou antes do trailer.']] };
const PASTEL: Ativ = { q: 'A fila anda rápido. Qual vai ser?', h: .5, preco: 16, come: true, ops: [['De feira, de queijo, do tamanho da cara', 4, 'Metade é vento, e mesmo assim é o melhor pastel do mundo.'], ['De palmito', 3, 'Pessoa de confiança. Só gente séria pede palmito.'], ['Um de cada, para dividir', 4, 'Vocês fizeram um ranking. Deu empate técnico.']] };
const CALDO: Ativ = { q: 'Gelado, com limão?', h: .25, preco: 10, d: { energia: 6 }, ops: [['Com limão', 3, 'Um gole e o calor foi embora.'], ['Com abacaxi e hortelã', 4, 'Agora vocês têm uma bebida oficial.'], ['O maior copo', 2, 'Veio com alça.']] };
export const LUGARES: Record<string, Lugar> = {
  cinema: { nome: 'Cinema', sub: 'Dois ingressos e um filme de hacker', preco: 50, de: 12, ate: 23, ama: 'cinema', chega: 'O saguão cheira a pipoca. O filme começa quando vocês quiserem.', ativ: {
    pipoca: PIPOCA, cartaz: { q: 'Qual cartaz merece uma foto?', h: .25, ops: [['O do robô que chora', 3, 'Vocês imitaram a pose. O robô chorou de novo.'], ['O da comédia com um cachorro advogado', 4, '"Objeção!", e o saguão inteiro olhou.'], ['O que ninguém entendeu', 2, 'Deve ser premiado.']] },
    doce: { q: 'Um docinho para o filme?', h: .25, preco: 12, ops: [['Chocolate', 3, 'Derreteu na sala. Lembrança para sempre.'], ['Bala azeda', 3, 'As duas caretas saíram iguais.'], ['Aquele que faz barulho', 1, 'A sala inteira ouviu vocês abrindo.']] },
    filme: { q: 'As luzes se apagam. Qual sessão?', h: 2, ops: [['O hacker que digita com quatro mãos', 5, '"Estou dentro", disse o hacker. Vocês dois riram na hora errada.'], ['Um romance que se passa num ponto de ônibus', 5, 'Ninguém chorou. Era só o ar condicionado.'], ['Terror: a reunião que nunca acaba', 4, 'O susto foi quando alguém disse "só mais um ponto".']], d: { estresse: -8 } } } },
  lanchonete: { nome: 'Lanchonete do Mirtes', sub: 'Lanche, milk-shake e jukebox', preco: 0, de: 11, ate: 23, chega: 'O sofá é de vinil e faz barulho quando senta. Faz parte.', ativ: {
    pedir: { q: 'O que vai ser?', h: .5, preco: 42, come: true, ops: [['Dois lanches e uma batata para dividir', 4, 'A última batata ficou no prato por dez minutos, por educação.'], ['Milk-shake com dois canudos', 4, 'Um sabor, dois canudos, nenhuma sobra.'], ['O desafio: hambúrguer de quatro andares', 3, 'Ninguém terminou. Os dois ganharam um adesivo.']] },
    musica: { q: 'Uma ficha, uma música. Qual?', h: .25, preco: 2, ops: [['Um pagode dos anos 90', 5, 'A lanchonete inteira cantou o refrão.'], ['Trilha de videogame', 4, 'Só vocês reconheceram. Melhor ainda.'], ['A mesma, três vezes', 2, 'O cozinheiro desligou da tomada.']] },
    mesa: { q: 'O papo vai para onde?', h: .5, ops: [['Planos malucos para o futuro', 5, 'Ficou combinado: uma casa na árvore com fibra ótica.'], ['As piores vergonhas da vida', 5, 'Agora cada um guarda um segredo do outro.'], ['Falar do trabalho', 1, 'Chato, mas alguém tinha que ouvir.']] },
    foto: { q: 'Quatro poses, três segundos cada.', h: .25, preco: 8, ops: [['Careta em todas', 5, 'A quarta saiu tremida de tanto rir. É a melhor.'], ['Pose de capa de disco', 4, 'Daria um disco muito ruim com uma capa incrível.'], ['Séria, tipo documento', 3, 'Parece que vocês vão renovar o RG.']] } } },
  restaurante: { nome: 'Restaurante', sub: 'Toalha branca e vela na mesa', preco: 30, de: 18, ate: 24, ama: 'jantar', chega: 'O cardápio é um QR code. Está quebrado. Você sente uma coceira nos dedos.', ativ: {
    pedir: { q: 'O garçom recomenda tudo.', h: 1, preco: 110, come: true, ops: [['O prato do dia', 4, 'Veio um risoto que fez os dois ficarem em silêncio. Do bom.'], ['Dividir uma massa', 5, 'O último garfo foi disputado no par ou ímpar.'], ['Consertar o QR code antes', 5, 'Você consertou. O garçom trouxe a entrada de graça.']] },
    musica: { q: 'O pianista aceita pedidos.', h: .25, preco: 10, ops: [['A música preferida de quem está com você', 6, '"Você lembrou!" Lembrou mesmo.'], ['O tema de um jogo antigo', 4, 'Ele sabia tocar. Nota mental: voltar sempre.'], ['Parabéns para você', 2, 'Ninguém fazia aniversário. Ganharam um bolinho.']] },
    mesa: { q: 'A vela pisca. O assunto também.', h: .5, ops: [['O que cada um quer daqui a cinco anos', 5, 'Alguns planos eram parecidos. Vocês dois notaram.'], ['A história mais engraçada da família', 5, 'A mesa do lado também estava ouvindo.'], ['Olhar o celular', -4, 'O silêncio pesou mais que a conta.']] },
    sobremesa: { q: 'O carrinho parou ao lado da mesa. De propósito.', h: .25, preco: 26, ops: [['Petit gâteau, duas colheres', 5, 'Quem inventou bolo com vulcão merece um prêmio.'], ['Pudim', 5, 'Sem furinho. Vocês discutiram isso por dez minutos.'], ['Só um café', 2, 'E a colher do outro na sobremesa que você não pediu.']] } } },
  fliperama: { nome: 'Fliperama', sub: 'Fichas, luzes e tapete de dança', preco: 20, de: 11, ate: 23, chega: 'Um balde de fichas e barulho de vinte jogos ao mesmo tempo.', ativ: {
    fliper: { q: 'Duas fichas, um recorde para bater.', h: .5, jogo: 'fliper', bom: 'O recorde da máquina agora tem as iniciais de vocês.', meio: '"Mais uma, só mais uma." Foram quatro.', ruim: 'Vocês culparam o controle. Os dois.' },
    grua: { q: 'A garra desce no tempo certo, se você tiver mão boa.', h: .25, preco: 5, jogo: 'grua', passos: ['Esquerda', 'Frente', 'Desce'], bom: 'Pegou! Um pato de pelúcia com cara de segunda-feira. Já tem dono.', meio: 'Subiu, balançou e caiu na beirada. O funcionário deu uma ajudinha.', ruim: 'A garra fez carinho nele e voltou sozinha.' },
    danca: { q: 'O tapete acendeu. A fila está olhando.', h: .5, jogo: 'flow', passos: ['Esquerda', 'Direita', 'Giro'], bom: 'Coreografia sincronizada. Teve aplauso de verdade.', meio: 'Um passo certo, dois inventados. O público aprovou.', ruim: 'Vocês dançaram outra música. Foi melhor que a original.', d: { energia: -5, estresse: -5 } },
    hockey: { q: 'Quem perder paga o lanche.', h: .25, preco: 6, jogo: 'flow', passos: ['Defesa', 'Tabela', 'Gol'], bom: 'Sete a dois. Você ganhou com muita elegância e um grito.', meio: 'Sete a seis. Vai ter revanche até o fim dos tempos.', ruim: 'Sete a zero. Você elogiou a mesa.' },
    lanche: { q: 'A máquina de lanches aceita fichas.', h: .25, preco: 12, come: true, ops: [['Salgadinho para dividir', 3, 'Dedos laranja no controle. Clássico.'], ['Dois refris', 3, 'Um brinde ao recorde.'], ['O que sair', 3, 'Saiu um bolinho de 2009. Vocês deixaram para lá.']] } } },
  parque: { nome: 'Parque do lago', sub: 'De graça, com pedalinho', preco: 0, de: 6, ate: 20, chega: 'Tem sombra, tem lago e tem um pato que se acha o dono.', ativ: {
    pedalinho: { q: 'Quem pilota o cisne?', h: .5, preco: 20, ops: [['Você, com confiança', 4, 'Vocês deram voltas no mesmo lugar por meia hora. Vista linda, todas as vezes.'], ['Os dois ao mesmo tempo', 5, 'Bateram no pato. O pato pediu os documentos.'], ['Deixar o vento levar', 5, 'Pararam no meio do lago. Ninguém reclamou.']], d: { energia: -4, estresse: -8 } },
    banco: { q: 'O lago está parado. A conversa, não.', h: .5, ops: [['Contar algo que quase ninguém sabe', 6, 'O silêncio depois foi do tipo bom.'], ['Dar nome para todos os patos', 5, 'Chefe, Estagiário, Júnior e Reunião.'], ['Só ficar ali, sem falar nada', 4, 'Dez minutos sem notificação. Luxo.']], d: { estresse: -6 } },
    pipoca: PIPOCA, piquenique: { q: 'A canga já está no chão. O que tem na sacola?', h: 1, preco: 24, come: true, ops: [['Pão de queijo ainda quente', 5, 'Acabou antes de chegar na canga.'], ['Fruta e sanduíche', 4, 'Uma formiga organizou a retirada.'], ['Bolo que você mesmo fez', 5, 'Ficou torto. Foi o mais elogiado.']] },
    dog: { q: 'Um caramelo parou na frente de vocês com um graveto.', h: .25, ops: [['Jogar o graveto', 5, 'Ele trouxe um graveto maior. E depois um galho.'], ['Fazer carinho', 5, 'Agora ele conhece vocês para sempre.'], ['Conversar com ele', 4, 'Ele concordou com tudo.']], d: { estresse: -5 } } } },
  feira: { nome: 'Feira', sub: 'Pastel, caldo de cana e forró', preco: 0, de: 7, ate: 14, chega: '"Olha a banana! Moça bonita não paga, mas também não leva!"', ativ: {
    pastel: PASTEL, caldo: CALDO, fruta: { q: '"Pode provar, freguesia!"', h: .25, preco: 8, ops: [['Provar todas', 4, 'Vocês almoçaram amostra grátis.'], ['Pechinchar com emoção', 5, 'Dois reais de desconto e uma salva de palmas.'], ['Levar um abacaxi', 3, 'Ele ganhou nome antes de chegar em casa.']] },
    banco: { q: 'A sombra é boa e a sacola está pesada.', h: .25, ops: [['Contar as novidades', 4, 'Em meia hora passaram três conhecidos e um cavalo.'], ['Inventar a história de quem passa', 5, 'O senhor de chapéu é espião. Está decidido.']] },
    musico: { q: 'A dupla de forró chamou vocês para dançar.', h: .5, jogo: 'flow', passos: ['Dois para lá', 'Dois para cá', 'Giro'], bom: 'Giro perfeito. A sanfona até acelerou.', meio: 'Um pé pisado, nenhum ressentimento.', ruim: 'Dois para lá, três para cá. Inventaram um ritmo.', d: { energia: -4, estresse: -8 } } } },
  praia: { nome: 'Praia', sub: 'Mar, milho e nenhum sinal de internet', preco: 30, de: 7, ate: 20, ama: 'praia', chega: 'Areia no tênis em doze segundos. Recorde.', ativ: {
    mar: { q: 'A água está gelada. Quem entra primeiro?', h: .5, ops: [['Correr sem pensar', 5, 'Gritaram os dois. Depois não quiseram mais sair.'], ['Só molhar o pé', 3, 'Uma onda discordou.'], ['Pular sete ondas', 5, 'Fora de época, mas vale. Os pedidos são segredo.']], d: { estresse: -10, energia: -4 } },
    altinha: { q: 'A roda abriu espaço para vocês.', h: .5, jogo: 'flow', passos: ['Peito', 'Coxa', 'Pé'], bom: 'Vinte e um toques sem cair. A roda pediu autógrafo.', meio: 'Caiu na areia, caiu no isopor, caiu no mar.', ruim: 'A bola foi parar na canga da dona Neuza. Ela devolveu com um chute perfeito.', d: { energia: -6, estresse: -6 } },
    canga: { q: 'Guarda-sol, brisa e tempo.', h: .5, ops: [['Fazer um castelo de areia', 5, 'Com fosso, ponte e servidor redundante.'], ['Ouvir música, um fone para cada', 5, 'A música acabou, e vocês continuaram.'], ['Cochilar', 2, 'Acordaram com a marca do chinelo no rosto.']], d: { estresse: -6 } },
    milho: { q: 'Milho, queijo coalho ou os dois?', h: .25, preco: 20, come: true, ops: [['Milho com muita manteiga', 4, 'Manteiga até no cotovelo. Dignidade zero, felicidade cem.'], ['Queijo coalho', 4, 'Fez aquele barulhinho no dente.'], ['Os dois', 5, 'Resposta certa.']] } } },
  show: { nome: 'Show na praça grande', sub: 'Banda ao vivo, a partir das 18h', preco: 70, de: 18, ate: 25, ama: 'show', chega: 'O baixo já está tremendo no peito, e a banda nem entrou.', ativ: {
    frente: { q: 'A banda entrou. O refrão está chegando.', h: 1, jogo: 'flow', passos: ['Palma', 'Pulo', 'Refrão'], bom: 'Vocês cantaram tão alto que o vocalista apontou o microfone para cá.', meio: 'Metade da letra certa, a outra metade com muita convicção.', ruim: 'Cantaram a música seguinte. Com antecedência.', d: { energia: -8, estresse: -14 } },
    caldo: CALDO, pastel: PASTEL, musico: { q: 'Alguém da banda desceu para tomar um ar.', h: .25, ops: [['Pedir uma foto', 4, 'Saiu tremida. Virou papel de parede.'], ['Elogiar o solo', 5, 'Ganharam uma palheta. Uma só. Vão revezar.'], ['Perguntar que horas acaba', 1, 'A pessoa riu. Vocês não sabem se foi piada.']] } } },
};
/** Horário combinado em casa: com menos de 18, todo mundo volta às 21h. */
export const VOLTA = 21;
export const recolher = (s: State) => R.anos(s) < 18 && s.local === 'passeio' && s.h >= VOLTA;
export function porqueNao(s: State, k: string): string {
  const L = LUGARES[k], c = s.h + R.viagem(s), ate = R.anos(s) < 18 ? Math.min(L.ate, VOLTA) : L.ate;
  if (c < L.de) return `Abre às ${R.hora(L.de)}`; if (c > ate - 1) return ate === VOLTA && L.ate > VOLTA ? 'Tarde demais: você precisa voltar às 21:00' : 'Já está fechando'; if (s.grana < L.preco) return R.reais(L.preco); return '';
}
/** A pessoa pode agora? Vazio quando sim. */
export function ocupada(s: State, p: Pid): string {
  if ((s.pais || 'br') !== 'br') return 'Está no Brasil, do outro lado do fuso.'; if (s.energia < 10) return 'Você está sem energia para sair.'; const a = agora(s, p), P = quem(s, p); if (a.dorme || s.h < 6.5) return `${P.nome} está dormindo.`;
  if (a.onde === 'escola' || a.onde === 'trabalho' || (a.onde === 'fora' && !/em casa/.test(a.faz) && !moraJunto(s, p) && a.ate) || (moraJunto(s, p) && a.onde === 'fora')) return `${P.nome} está ${a.faz.split('.')[0]}${a.ate ? `. Fica livre às ${R.hora(a.ate)}` : ''}.`; return '';
}
/** Escolhe o lugar. Quando dá certo, o passeio fica marcado em s.passeio e o jogo leva vocês até lá. */
export async function combinar(s: State, p: Pid, tipo: 'encontro' | 'role', direto = ''): Promise<boolean> {
  const P = quem(s, p), oc = ocupada(s, p); if (oc) { await aviso(P.nome, oc, P.look); return false; } const chave = tipo === 'encontro' ? 'encontro' : 'role' + p; if (s.hoje.papo.includes(chave)) { await aviso(P.nome, 'Hoje a gente já saiu! Amanhã tem mais.', P.look); return false; }
  const ks = Object.keys(LUGARES), i = direto ? ks.indexOf(direto) : await fala(tipo === 'encontro' ? 'Aonde vocês vão?' : 'Qual é o rolê?', `${P.nome} topa.${R.anos(s) < 18 ? ' Só precisa voltar às 21:00.' : ''}`, ks.map(k => { const n = porqueNao(s, k), L = LUGARES[k]; return { t: L.nome, sub: n || `${L.sub}. ${L.preco ? R.reais(L.preco) : 'De graça'}`, dis: !!n }; }), P.look, true); if (i < 0) return false;
  const n = porqueNao(s, ks[i]); if (n) { await aviso(LUGARES[ks[i]].nome, n + '.', P.look); return false; }
  s.passeio = { lugar: ks[i], com: p, tipo, fez: [], chegou: s.h }; s.hoje.papo.push(chave); return true;
}
/** Ao chegar: paga a entrada e conta como está o lugar. */
export async function chegar(s: State) {
  const x = s.passeio!, L = LUGARES[x.lugar], P = quem(s, x.com); x.chegou = s.h; if (s.par === x.com) s.hoje.carinho = true; chips([afeto(s, x.com, 2), ...(L.preco ? R.aplica(s, { grana: -L.preco }) : [])]); hud(s); await aviso(L.nome, `${L.chega} Faça o que quiser com ${P.nome} e saia quando der a hora.`, P.look);
}
const usa = (s: State, id: string) => s.passeio!.fez.includes(id);
export async function fazer(s: State, alvo: string) {
  const x = s.passeio!, L = LUGARES[x.lugar], id = alvo.slice(2), A = L.ativ[id], P = quem(s, x.com); if (!A) return;
  if (usa(s, id)) { await aviso(P.nome, 'Isso a gente já fez hoje! Vamos em outra coisa?', P.look); return; } if (A.preco && s.grana < A.preco) { await aviso('Bolso vazio', `Isso custa ${R.reais(A.preco)}. ${P.nome} fingiu que nem queria.`, P.look); return; }
  const sub = [A.preco ? R.reais(A.preco) : '', A.h >= 1 ? A.h + 'h' : Math.round(A.h * 60) + ' min'].filter(Boolean).join(', '); let v = 0, t = '';
  if (A.ops) { const i = await fala(P.nome, `${A.q} (${sub})`, A.ops.map(o => ({ t: o[0] })), P.look, true); if (i < 0) return; v = A.ops[i][1]; t = A.ops[i][2]; }
  else { if (await fala(P.nome, `${A.q} (${sub})`, [{ t: 'Bora!' }, { t: 'Agora não' }], P.look, true) !== 0) return; const n = A.jogo === 'fliper' ? await jogar(s, 'boleto') ?? 0 : await jogoFlow(s, A.passos, A.jogo === 'grua' ? 0 : 6, { t: { grua: 'Máquina de pelúcia', flow: L.nome, fliper: '' }[A.jogo!], f: A.jogo === 'grua' ? ['Escapou.', 'Por pouco.', 'Quase uma garra profissional.', 'Mão de ouro.'] : ['Fora do ritmo, dentro da diversão.', 'Pegou o jeito no fim.', 'Muito bom!', 'Sincronia total.'] }); v = [2, 3, 4, 6][n]; t = [A.ruim!, A.meio!, A.meio!, A.bom!][n]; }
  x.fez.push(id); s.h += A.h; if (A.come) s.hoje.refeicoes++; som(v > 2 ? 'certo' : 'toque'); chips([afeto(s, x.com, v), ...R.aplica(s, { estresse: -4, exp: 6, ...A.d, ...(A.come ? { energia: 14 } : {}), ...(A.preco ? { grana: -A.preco } : {}) })]); await aviso(P.nome, t, P.look);
}
/** Conversa e carinho durante o passeio. Tudo leve, igual para qualquer idade. */
export async function comElx(s: State, conversar: () => Promise<void>) {
  const x = s.passeio!, P = quem(s, x.com), meu = s.par === x.com, foto = usa(s, 'selfie'), mao = usa(s, 'mao'), i = await fala(P.nome, meu ? 'Que bom que a gente veio.' : 'Isso aqui foi uma ótima ideia.', [{ t: 'Conversar', sub: s.hoje.papo.includes(x.com) ? 'Vocês já conversaram bastante hoje' : '30 min', dis: s.hoje.papo.includes(x.com) }, { t: 'Tirar uma selfie', sub: foto ? 'Já está no Commitei' : 'Vai para o Commitei', dis: foto }, ...(meu ? [{ t: 'Andar de mãos dadas', sub: mao ? 'Ninguém soltou ainda' : 'Alivia o estresse', dis: mao }] : [])], P.look, true);
  if (i === 0) return conversar(); if (i === 1) { x.fez.push('selfie'); s.feed.unshift({ q: s.nome, t: `${LUGARES[x.lugar].nome} com ${P.nome}. Zero notificações respondidas.`, c: Math.max(3, Math.round(s.seguidores * .1)), d: s.dia, eu: true, a: 'vida', com: x.com, f: ({ cinema: 'tv', lanchonete: 'comida', restaurante: 'comida', fliperama: 'tela', parque: 'ceu', feira: 'comida', praia: 'praia', show: 'show' } as Record<string, string>)[x.lugar] + '+' }); chips([afeto(s, x.com, 2), ...R.aplica(s, { seguidores: 3 + Math.sqrt(s.seguidores) * .3 })]); await aviso(P.nome, 'Manda para mim! Não, essa não. A outra. Tá, essa.', P.look); } if (i === 2) { x.fez.push('mao'); chips([afeto(s, x.com, 3), ...R.aplica(s, { estresse: -8 })]); await aviso(P.nome, 'Sua mão está gelada. Me dá a outra também.', P.look); }
}
/** Na hora de ir embora, o dia vira lembrança. */
export async function despedida(s: State, tarde = false) {
  const x = s.passeio!, L = LUGARES[x.lugar], P = quem(s, x.com), n = x.fez.length, amou = x.tipo === 'encontro' && L.ama === P.ama && n >= 2; if (n) chips([afeto(s, x.com, (amou ? 6 : 0) + (n >= 3 ? 3 : 1))]); else chips([afeto(s, x.com, -4)]);
  s.flags['foi_' + x.lugar] = (s.flags['foi_' + x.lugar] || 0) + 1; await aviso(P.nome, (tarde ? '21:00 em ponto. Combinado é combinado. ' : '') + (!n ? 'Já? A gente nem fez nada direito.' : amou ? 'Esse é o meu tipo de dia favorito. Como você sabia?' : n >= 3 ? 'Meus pés doem de tanto a gente andar. Foi ótimo. Quando é o próximo?' : 'Curtinho, mas foi bom. Da próxima vez a gente fica mais.'), P.look); s.passeio = null;
}
