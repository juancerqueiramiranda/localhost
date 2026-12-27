// A sua empresa: reputação, níveis, pedidos de clientes, contratos, equipe e sede. Só regras, sem tela.
import { AJUDANTES, aplica, multProjeto, gastoProjeto, nivel, RAMOS, reais, temSocio, TIPOS, type Chip, type Delta, type Foco, type Linha, type Produto, type State, type Tipo } from './state';
import { commitar } from './dog';

/** Um pedido de cliente. Enquanto é proposta, ate é a validade; depois de aceito, é o dia da entrega. */
export interface Obra { c: number; t: Tipo; f: Foco; v: number; d: number; min: number; ate: number; /** Já negociou. */ x?: 1; /** Onde você decidiu caprichar. */ g?: Foco; p?: number; b?: number; so?: number; se?: number }
/** cont: contratos de manutenção (cliente, valor por mês, último dia). nv: último nível que já foi comemorado. */
export interface Firma { rep: number; nv: number; sede: number; cor: number; ped: Obra[]; obras: Obra[]; ent: number; fat: number; cont: [number, number, number][]; time: 'cliente' | 'meu' }

export const NIVEIS: { nome: string; rep: number; equipe: number; obras: number; abre: string[] }[] = [
  { nome: 'Empresa de quarto', rep: 0, equipe: 2, obras: 1, abre: ['Clientes do bairro começam a pedir sistemas'] },
  { nome: 'Microempresa', rep: 25, equipe: 3, obras: 1, abre: ['Equipe de até 3 pessoas', 'Clientes maiores, como a Drip.js e o Instituto Ada'] },
  { nome: 'Estúdio', rep: 75, equipe: 4, obras: 1, abre: ['A sua primeira sede, no Centro', 'Equipe de até 4 pessoas', 'Grandes empresas começam a ligar'] },
  { nome: 'Empresa conhecida', rep: 160, equipe: 5, obras: 2, abre: ['Dois projetos de clientes ao mesmo tempo', 'Equipe de até 5 pessoas'] },
  { nome: 'Referência da cidade', rep: 300, equipe: 6, obras: 2, abre: ['Uma sede com o andar inteiro', 'Equipe completa', 'WeMelon e Gúgou viram clientes'] },
];
export const SEDES: { nome: string; desc: string; nv: number; entrada: number; mes: number }[] = [
  { nome: 'Em casa', desc: 'O seu quarto, com CNPJ.', nv: 1, entrada: 0, mes: 0 },
  { nome: 'Sala 3000', desc: 'Sala com copa, quadro de tarefas e a sua marca na parede.', nv: 3, entrada: 6000, mes: 1500 },
  { nome: 'Andar inteiro', desc: 'Mais mesas, sala de reunião e espaço para descansar.', nv: 5, entrada: 30000, mes: 4200 },
];
export const CORES: { nome: string; c: string; parede: string; piso: string }[] = [
  { nome: 'Azul', c: '#2f6fb0', parede: '#d9e6f0', piso: '#5b7390' }, { nome: 'Verde', c: '#2f8f6a', parede: '#dcecdc', piso: '#5a7f74' }, { nome: 'Laranja', c: '#d9702c', parede: '#f6e2c4', piso: '#8a6a58' },
  { nome: 'Roxo', c: '#6a4a9c', parede: '#e5dcf0', piso: '#6a5f86' }, { nome: 'Vermelho', c: '#c2383f', parede: '#f3dcd4', piso: '#7d5f68' }, { nome: 'Grafite', c: '#3b3f52', parede: '#dde1e8', piso: '#5b6070' },
];
/** Quem pode pedir um sistema: nome, preposição, nível da empresa, tipos e o que a pessoa diz. */
export const CLIENTES: [string, 'da' | 'do', number, Tipo[], string][] = [
  ['Padaria do Osmar', 'da', 1, ['site', 'app'], 'Quero que o pessoal encomende o pão antes de sair da cama.'],
  ['Auto Zé', 'do', 1, ['site'], 'Meu controle de carros é um caderno. O caderno caiu no óleo.'],
  ['Brechó da Cida', 'do', 1, ['site', 'app'], 'Tenho 400 vestidos e uma foto boa. Preciso de uma vitrine.'],
  ['Pet Shop Focinho', 'do', 1, ['site', 'app'], 'Os donos querem marcar banho pela internet. Os cachorros são contra.'],
  ['Academia Suor & Cia', 'da', 1, ['app'], 'Um lugar para contar os treinos. E que não conte para ninguém quem faltou.'],
  ['Várzea Futebol Clube', 'do', 1, ['site', 'app'], 'Tabela, artilharia e a lista de quem deve o churrasco.'],
  ['Drip.js', 'da', 2, ['site', 'app'], 'A pessoa veste a roupa na tela, compra e não devolve. Dá, né?'],
  ['Instituto Ada', 'do', 2, ['sistema'], 'As notas estão em papel. O papel está com um cachorro. É uma longa história.'],
  ['Vapor Games', 'da', 2, ['jogo'], 'Precisamos de um jogo pequeno para o evento. Pequeno mesmo. Todo mundo diz isso.'],
  ['Info da Esquina', 'da', 2, ['sistema', 'site'], 'O estoque diz que temos 90 teclados. Eu estou olhando para dois.'],
  ['Hospital Santa Tecla', 'do', 3, ['sistema'], 'A fila da senha tem uma fila. Queremos acabar com as duas.'],
  ['iFome', 'do', 3, ['sistema', 'app'], 'O entregador chega antes do pedido. Ninguém sabe explicar.'],
  ['Mercado Livrinho', 'do', 3, ['sistema'], 'Um cliente comprou uma geladeira e recebeu um marcador de página.'],
  ['Banco Itaúba', 'do', 4, ['sistema'], 'Nosso sistema tem 41 anos. Ele vota. Queremos um mais novo.'],
  ['UFLH', 'da', 4, ['sistema', 'ia'], 'Matrícula on-line sem madrugada, sem fila e sem lágrimas.'],
  ['Thunder Motors', 'da', 4, ['app', 'ia'], 'O carro precisa falar com o celular. Hoje eles não se falam.'],
  ['WeMelon', 'da', 5, ['app', 'ia'], 'Queremos algo revolucionário, igual ao do ano passado, só que mais fino.'],
  ['Gúgou', 'do', 5, ['ia'], 'Você quis dizer: "preciso de um assistente que entenda o que eu quis dizer".'],
];
const PEDE: Record<Foco, string[]> = {
  visual: ['E tem que ser bonito, de dar gosto de mostrar.', 'O do concorrente é feio. O meu tem que ser lindo.'],
  tecnica: ['E não pode cair. O último caía quando chovia.', 'E tem que aguentar muita gente ao mesmo tempo.'],
  diversao: ['E tem que dar vontade de abrir de novo. O último dava sono.', 'E, se der para a pessoa sorrir usando, melhor.'],
};
export const falaCliente = (o: Obra) => `${CLIENTES[o.c][4]} ${PEDE[o.f][(o.c + o.v) % 2]}`;
export const cliente = (o: Obra) => CLIENTES[o.c][0];
const CURTO: Record<Tipo, string> = { site: 'Site', app: 'App', jogo: 'Jogo', sistema: 'Sistema', ia: 'Assistente' };
export const nomeObra = (o: Obra) => `${CURTO[o.t]} ${CLIENTES[o.c][1]} ${CLIENTES[o.c][0]}`;
/** Encomenda é menor do que um produto: o cliente já sabe o que quer. Ou acha que sabe. */
export const alvo = (o: Obra) => Math.round(TIPOS[o.t].alvo * .8);
export const pct = (o: Obra) => Math.min(100, Math.floor((o.p || 0) / alvo(o) * 100));
export const pronta = (o: Obra) => (o.p || 0) >= alvo(o);
export const nivelDe = (rep: number) => { let n = 1; NIVEIS.forEach((k, i) => { if (rep >= k.rep) n = i + 1; }); return n; };
export const nivelFirma = (s: State) => (s.firma ? nivelDe(s.firma.rep) : 0);
export const novaFirma = (rep = 0): Firma => ({ rep, nv: nivelDe(rep), sede: 0, cor: 0, ped: [], obras: [], ent: 0, fat: 0, cont: [], time: 'cliente' });
/** Empresa aberta antes desta versão: cada produto bom que já foi ao ar conta como reputação. */
export function adotaFirma(s: State) { if (!s.empresa || s.firma) return; s.firma = novaFirma(Math.min(80, s.produtos.filter(p => p.nota >= 5).length * 6 + s.equipe.length * 4 + (s.socios?.length || 0) * 4)); s.flags.firmaNova = 1; }
export function abrirFirma(s: State, nome: string) { s.empresa = nome; s.firma = novaFirma(); proposta(s, () => .3); }
/** Reputação sobe com entrega e lançamento. Cai com atraso, mas o nível conquistado não volta atrás. */
export function reputa(s: State, v: number): Chip | null {
  const F = s.firma; if (!F || !v) return null; const x = F.rep; F.rep = Math.max(NIVEIS[nivelDe(x) - 1].rep, Math.round(x + v)); return F.rep === x ? null : { t: `${F.rep > x ? '+' : ''}${F.rep - x} de reputação da ${s.empresa}`, bom: F.rep > x };
}
export const tem = (s: State, id: string) => s.equipe.includes(id);
/** O que faz aparecer cliente: nível, produto bom no ar, vendas e contatos. */
export const vitrine = (s: State) => s.produtos.filter(p => p.nota >= 7).length;
export const chance = (s: State) => Math.min(.95, .34 + nivelFirma(s) * .07 + Math.min(.2, vitrine(s) * .04) + (tem(s, 'elias') ? .2 : 0) + (temSocio(s, 'vendas') ? .1 : 0) + (s.firma!.ped.length + s.firma!.obras.length ? 0 : .3));
export function proposta(s: State, rnd = Math.random): Obra | null {
  const F = s.firma!, nv = nivelFirma(s), usados = [...F.ped, ...F.obras].map(o => o.c), l = CLIENTES.map((c, i) => ({ c, i })).filter(({ c, i }) => c[2] <= nv && !usados.includes(i) && s.emprego?.empresa !== c[0]); if (!l.length || F.ped.length >= 3) return null;
  const perto = l.filter(x => x.c[2] >= nv - 1), { c, i } = (rnd() < .7 && perto.length ? perto : l)[Math.floor(rnd() * (rnd() < .7 && perto.length ? perto : l).length)] || l[0], t = c[3][Math.floor(rnd() * c[3].length)];
  const o: Obra = { c: i, t, f: rnd() < .5 ? TIPOS[t].foco : (['visual', 'tecnica', 'diversao'] as Foco[])[Math.floor(rnd() * 3)], v: 0, d: 0, min: Math.min(8, 4 + c[2] * .6 + Math.round(rnd() * 2) / 2), ate: s.dia + 4 + Math.floor(rnd() * 3) };
  o.min = Math.round(o.min * 2) / 2; o.v = Math.round(alvo(o) * (17 + c[2] * 3.5) * (.9 + rnd() * .35) * (tem(s, 'elias') ? 1.1 : 1) / 50) * 50; o.d = 4 + Math.ceil(alvo(o) / 24); F.ped.push(o); return o;
}
export const cabeObra = (s: State) => s.firma!.obras.length < NIVEIS[nivelFirma(s) - 1].obras;
export function aceitar(s: State, o: Obra, g: Foco) { const F = s.firma!; F.ped = F.ped.filter(x => x !== o); o.g = g; o.ate = s.dia + o.d; o.p = o.b = o.so = o.se = 0; F.obras.push(o); }
export function negociar(s: State, o: Obra, rnd = Math.random): boolean { o.x = 1; const ok = rnd() < .28 + s.attr.comunicacao * .07; if (ok) o.v = Math.round(o.v * 1.15 / 50) * 50; return ok; }
/** Uma sessão sua num projeto de cliente. Na sede rende mais, com a equipe em volta. */
export function tocar(s: State, o: Obra, stars: number): Chip[] {
  const noite = s.h >= 22, x = o.p || 0, m = multProjeto(s), bugs = Math.max(0, (stars === 3 ? 0 : stars === 2 ? 1 : 2) + (noite ? 2 : 0) - (nivel(s, 'back') >= 2 ? 1 : 0)); s.h += 2; s.hoje.projeto++; commitar(s, 1 + stars);
  o.so = (o.so || 0) + stars; o.se = (o.se || 0) + 1; o.b = (o.b || 0) + bugs; o.p = Math.min(alvo(o), x + (6 + stars * 4 + s.attr.criatividade * .8) * m);
  return [{ t: `+${Math.round((o.p - x) / alvo(o) * 100)}% ${nomeObra(o)}`, bom: true }, ...(bugs ? [{ t: `+${bugs} ${bugs > 1 ? 'bugs' : 'bug'}`, bom: false }] : []), ...aplica(s, { exp: 10 + stars * 5, ...gastoProjeto(s, stars) })];
}
export function revisar(s: State, o: Obra, stars: number): Chip[] { const x = o.b || 0; s.h += 1.5; commitar(s, 1 + stars); o.b = Math.max(0, x - (2 + stars) * (nivel(s, 'seg') >= 2 ? 2 : 1)); return [{ t: `${o.b - x} bugs em ${nomeObra(o)}`, bom: true }, ...aplica(s, { exp: 8 + stars * 3, ...gastoProjeto(s, stars) })]; }
/** Quanto o cliente gosta, com os motivos escritos. */
export function avaliarObra(s: State, o: Obra, stars: number) {
  const media = o.se ? o.so! / o.se : 1.5, T = TIPOS[o.t], lv = nivel(s, T.ramo), m: string[] = []; let n = 3 + media * 1.2 + lv * .35 + stars * .4 - (o.b || 0) * .2;
  m.push(media >= 2.3 ? '+ Código muito bem feito' : media >= 1.4 ? '+ Código honesto' : '- Feito às pressas, e deu para sentir'); if (lv >= 2) m.push(`+ Você domina ${RAMOS[T.ramo].nome}`);
  if (o.g === o.f) { n += 1.5; m.push('+ Você entendeu o que o cliente queria'); } else { n -= .5; m.push('- O cliente esperava capricho em outra coisa'); }
  if (tem(s, 'iris')) { n += .5; m.push('+ O design da Íris fez diferença'); } if (temSocio(s, 'produto')) { n += .3; m.push('+ A sociedade cuidou dos detalhes'); } if (o.b) m.push(`- ${o.b} ${o.b > 1 ? 'bugs chegaram' : 'bug chegou'} ao cliente`);
  return { nota: Math.round(Math.max(1, Math.min(10, n)) * 10) / 10, motivos: m };
}
export interface Entrega { o: Obra; nota: number; motivos: string[]; paga: number; contrato: number; c: Chip[] }
export function entregar(s: State, o: Obra, stars: number): Entrega {
  const F = s.firma!; s.h += 1.5; o.b = (o.b || 0) + Math.max(0, 2 - stars); const { nota, motivos } = avaliarObra(s, o, stars), atraso = Math.max(0, s.dia - o.ate), bom = nota >= o.min; let paga = o.v * (bom ? (nota >= 9 ? 1.1 : 1) : .6) * (1 - Math.min(.4, atraso * .1));
  if (atraso) motivos.push(`- Entregue com ${atraso} ${atraso > 1 ? 'dias' : 'dia'} de atraso`); if (!bom) motivos.push(`- O combinado era nota ${String(o.min).replace('.', ',')} ou mais, e o cliente pagou só uma parte`); if (bom && nota >= 9) motivos.push('+ Adorou, e pagou 10% a mais');
  paga = Math.round(paga / 10) * 10; F.obras = F.obras.filter(x => x !== o); F.ent++; F.fat += paga; commitar(s, 2);
  let contrato = 0; if (bom && nota >= 7.5 && !atraso && F.cont.length < 6) { contrato = Math.round(o.v * .08 / 10) * 10; F.cont = F.cont.filter(k => k[0] !== o.c); F.cont.push([o.c, contrato, s.dia + 30]); }
  const r = reputa(s, bom ? 7 + nota * .9 + CLIENTES[o.c][2] - atraso * 2 : 2 - atraso * 2), c = aplica(s, { grana: paga, exp: 30 + nota * 9, energia: -6, estresse: bom ? -8 : 5 }); if (r) c.unshift(r); return { o, nota, motivos, paga, contrato, c };
}
/** Produto lançado no nome da empresa: o nível traz mais gente, e a nota vira reputação. */
export function assina(s: State, p: Produto): Chip | null { if (!s.firma) return null; p.usuarios = Math.round(p.usuarios * (1 + (nivelFirma(s) - 1) * .06)); return p.nota >= 5 ? reputa(s, p.nota * 1.2) : null; }
export const forca = (s: State) => s.equipe.reduce((a, e) => a + (AJUDANTES.find(x => x.id === e)?.pts || 0), 0);
/** Em que a equipe está trabalhando agora. */
export function frente(s: State): Obra | Produto | null {
  const o = s.firma?.obras.find(o => !pronta(o)) || null, d = s.dev && s.dev.prog < TIPOS[s.dev.tipo].alvo ? s.dev : null; return s.firma?.time === 'meu' ? d || o : o || d;
}
export const ehObra = (x: Obra | Produto): x is Obra => 'c' in x;
/** A noite da empresa: a equipe avança, os prazos correm e os clientes chegam. */
export function noiteFirma(s: State, rnd = Math.random): Linha[] {
  const l: Linha[] = [], F = s.firma; if (!F) return l; const x = frente(s), n = s.equipe.length, pts = forca(s) * (F.sede ? 1.15 : 1);
  if (n && x) { const bugs = s.equipe.reduce((a, e) => a + (AJUDANTES.find(k => k.id === e)?.bugs || 0), 0); if (ehObra(x)) { x.p = Math.min(alvo(x), (x.p || 0) + pts); x.b = (x.b || 0) + bugs; x.so = (x.so || 0) + 2; x.se = (x.se || 0) + 1; l.push({ t: `Sua equipe avançou ${nomeObra(x)}: ${pct(x)}%.`, bom: true }); } else { x.prog = Math.min(TIPOS[x.tipo].alvo, x.prog + pts); x.bugs += bugs; l.push({ t: `Sua equipe avançou ${x.nome}.`, bom: true }); } }
  else if (n) l.push({ t: 'Sua equipe ficou sem projeto hoje. Aceite um pedido ou comece um produto.', bom: false });
  if (tem(s, 'sol')) { const p = s.produtos.filter(p => p.bugs > 0).sort((a, b) => b.bugs - a.bugs)[0]; if (p) { p.bugs--; l.push({ t: `Sol resolveu um bug em ${p.nome}.`, bom: true }); } }
  const am = s.dia + 1; for (const o of [...F.obras]) { const f = o.ate - am; if (f <= -4) { F.obras = F.obras.filter(q => q !== o); reputa(s, -12); aplica(s, { estresse: 8 }); l.push({ t: `${cliente(o)} cansou de esperar e cancelou o pedido.`, bom: false }); } else if (f < 0) l.push({ t: `${nomeObra(o)} está com atraso. Cada dia tira 10% do pagamento.`, bom: false }); else if (f <= 1) l.push({ t: `${nomeObra(o)}: a entrega é ${f ? 'amanhã' : 'hoje'}.`, bom: pronta(o) }); }
  F.ped = F.ped.filter(o => o.ate >= am); if (rnd() < chance(s)) { const o = proposta(s, rnd); if (o) l.push({ t: `Pedido novo para a ${s.empresa}: ${nomeObra(o)}, por ${reais(o.v)}.`, bom: true }); }
  if (s.dia % 10 === 0) { const v = F.cont.filter(k => k[2] >= s.dia).reduce((a, k) => a + k[1], 0); F.cont = F.cont.filter(k => k[2] > s.dia); if (v) { F.fat += v; aplica(s, { grana: v }); l.push({ t: `Contratos de manutenção: ${reais(v)}.`, bom: true }); } }
  return l;
}
export const custoFirma = (s: State): [string, number][] => (s.firma?.sede ? [['Aluguel da sede', SEDES[s.firma.sede].mes]] : []);
export function alugar(s: State, k: number): Chip[] { const c = SEDES[k]; s.firma!.sede = k; return aplica(s, { grana: -c.entrada, estresse: -8, exp: 80 }); }
/** Reunião de equipe: uma vez por dia, na sede. */
export function reuniaoTime(s: State): { t: string; c: Chip[] } {
  const x = frente(s), n = s.equipe.length + (s.socios?.length || 0); s.h += 1; s.hoje.papo.push('timao'); const c: Chip[] = [], d: Delta = { energia: -4, exp: 14, estresse: -2 }, v = 4 + n * 2;
  if (x && ehObra(x)) { const a = x.p || 0; x.p = Math.min(alvo(x), a + v); c.push({ t: `+${Math.round((x.p - a) / alvo(x) * 100)}% ${nomeObra(x)}`, bom: true }); if (x.b) { x.b--; c.push({ t: '-1 bug', bom: true }); } } else if (x) d.projeto = v;
  return { t: x ? `Vinte minutos de pé, três tarefas divididas e uma decisão: ninguém mais nomeia arquivo de "final2". ${ehObra(x) ? nomeObra(x) : x.nome} andou.` : 'A reunião foi ótima. Faltou só ter um projeto para falar dele.', c: [...c, ...aplica(s, d)] };
}
