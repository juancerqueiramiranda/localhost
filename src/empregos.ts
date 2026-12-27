// Como se arranja emprego: currículo no Vagou, perfil no LinkedOut e a porta da empresa.
import { ITENS } from './estilo';
import { quem } from './data';
import { perfilDog } from './dog';
import { anos, aplica, CARGOS, CURSOS, DIPLOMAS, diasCasa, EMPRESAS, faltaVaga, GRINGAS, pagaVaga, salario, trilha, util, type CargoId, type Chip, type Convite, type CursoId, type Pid, type State, type Vaga, type Via } from './state';

export type Traje = 'social' | 'livre';
export interface Firma { traje: Traje; cor: string; placa: string; jeito: 'vidro' | 'tijolo' | 'coluna' | 'hospital' | 'colegio' | 'galpao'; oi: string; ramo: string }
/** As empresas da cidade. Cada uma é um prédio no Centro. */
export const FIRMAS: Record<string, Firma> = {
  'RedeBoa Suporte': { traje: 'livre', cor: '#2f8f86', placa: '#1f3f4a', jeito: 'galpao', ramo: 'Suporte de T.I.', oi: '"RedeBoa, bom dia, já tentou desligar e ligar?" Desculpa. Força do hábito.' },
  'Colégio Dona Cida': { traje: 'social', cor: '#e0a24a', placa: '#7a2f2a', jeito: 'colegio', ramo: 'Educação', oi: 'Silêncio no corredor, por favor. Veio matricular alguém ou se matricular?' },
  'Nuvemzinha': { traje: 'livre', cor: '#7fb7dc', placa: '#2f5fa8', jeito: 'vidro', ramo: 'Startup de nuvem', oi: 'Oi! Quer kombucha? Água não tem. Água é muito corporativo.' },
  'Banco Itaúba': { traje: 'social', cor: '#e8dcc2', placa: '#c2602a', jeito: 'coluna', ramo: 'Banco', oi: 'Senha, crachá, documento, comprovante do documento. Pois não?' },
  'iFome': { traje: 'livre', cor: '#d8433b', placa: '#fff3dc', jeito: 'tijolo', ramo: 'Entregas', oi: 'Entrega é pela lateral. Ah, é currículo? Chegou quentinho, pelo menos?' },
  'Hospital Santa Tecla': { traje: 'social', cor: '#eef0ea', placa: '#2f8f86', jeito: 'hospital', ramo: 'Saúde', oi: 'Emergência é à esquerda. Currículo é aqui, mas dói parecido.' },
  'Órbita': { traje: 'livre', cor: '#5d4a96', placa: '#2a1f4a', jeito: 'vidro', ramo: 'Produto digital', oi: 'Bem-vindo à Órbita! Somos uma família. A família também tem banco de horas.' },
  'Mercado Livrinho': { traje: 'livre', cor: '#f0c23c', placa: '#33508f', jeito: 'galpao', ramo: 'Loja virtual', oi: 'Você já é o centésimo currículo hoje. Os outros 99 vieram com frete grátis.' },
  'Nubanco Roxinho': { traje: 'social', cor: '#8a3fb0', placa: '#3a1a52', jeito: 'vidro', ramo: 'Banco digital', oi: 'A gente não tem agência, então estranhei quando a porta abriu.' },
  'Vapor Games': { traje: 'livre', cor: '#4a4e6a', placa: '#e5483f', jeito: 'tijolo', ramo: 'Jogos', oi: 'Você tem três vidas nesta recepção. Já gastou uma pisando no tapete.' },
  'Thunder Motors': { traje: 'social', cor: '#d5dbe2', placa: '#22303f', jeito: 'vidro', ramo: 'Carros elétricos', oi: 'A porta é automática. Ela só não abriu porque está atualizando.' },
  'WeMelon': { traje: 'livre', cor: '#eef0ea', placa: '#3b9158', jeito: 'vidro', ramo: 'Eletrônicos', oi: 'Bem-vindo ao futuro. A recepção é vendida separadamente.' },
  'Gúgou': { traje: 'livre', cor: '#f3d15c', placa: '#2f6fb0', jeito: 'galpao', ramo: 'Busca', oi: 'Você quis dizer: "vim deixar meu currículo"?' },
  'Macrossófite': { traje: 'social', cor: '#5f8fb8', placa: '#1f3f6a', jeito: 'vidro', ramo: 'Sistemas', oi: 'Só um minuto. Estou em 99% há uma hora.' },
  'Netflúcia': { traje: 'livre', cor: '#3a2f3f', placa: '#c2262d', jeito: 'tijolo', ramo: 'Séries', oi: 'Você ainda está aí?' },
  'Spotifoi': { traje: 'livre', cor: '#3f9a5c', placa: '#1c2f24', jeito: 'galpao', ramo: 'Música', oi: 'Pode falar. Mas a cada três frases entra um anúncio.' },
};
export const doCentro = (s: State) => ((s.pais || 'br') === 'br' ? Object.keys(FIRMAS).slice(0, 11) : [...GRINGAS]);
export const hash = (t: string) => { let h = 7; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h % 9973) / 9973; };
const entre = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x)), sorte = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

/** O que uma empresa tem para você hoje. As que cabem no seu currículo vêm primeiro. */
export function vagasNa(s: State, empresa: string, dolar = false): { v: Vaga; falta: string[] }[] {
  const aqui = s.pais || 'br', gringa = GRINGAS.includes(empresa) && (aqui !== 'br' || dolar), lote = Math.floor(s.dia / 6), sou = trilha(s) === 'dev' ? 'dev' : 'ti', out: { v: Vaga; falta: string[] }[] = [];
  for (const t of ['ti', 'dev'] as const) {
    if (!gringa && !EMPRESAS[t].includes(empresa)) continue;
    const l = (Object.keys(CARGOS) as CargoId[]).filter(c => CARGOS[c].trilha === t && c !== 'exp').map(c => { const v: Vaga = { id: `${empresa}-${c}-${lote}`, empresa, cargo: c, remoto: dolar, pais: aqui, dolar, mult: Math.round((dolar ? 2.4 : aqui !== 'br' ? 2.7 : 1) * (.95 + hash(empresa + c + lote) * .3) * 100) / 100 }; return { v, falta: faltaVaga(s, v) }; }).filter(x => !(dolar && CARGOS[x.v.cargo].idade[0] < 18));
    const ok = l.filter(x => !x.falta.length).sort((a, b) => pagaVaga(s, b.v) - pagaVaga(s, a.v)); if (ok.length) out.push(...ok.slice(0, 1)); else { const f = l.filter(x => CARGOS[x.v.cargo].idade[1] >= anos(s)).sort((a, b) => a.falta.length - b.falta.length || CARGOS[a.v.cargo].nivel - CARGOS[b.v.cargo].nivel)[0]; if (f) out.push(f); }
  }
  return out.sort((a, b) => a.falta.length - b.falta.length || (CARGOS[a.v.cargo].trilha === sou ? -1 : 1));
}
const minha = (s: State, v: Vaga) => s.emprego?.empresa === v.empresa && s.emprego.cargo === v.cargo;
export const jaCorre = (s: State, v: Vaga) => s.curriculos!.some(c => c.v.empresa === v.empresa && c.v.cargo === v.cargo) ? 'Currículo em análise' : s.convites!.some(c => c.v.empresa === v.empresa && c.v.cargo === v.cargo) ? 'Entrevista marcada' : minha(s, v) ? 'É o seu emprego' : '';

/** A nota do currículo, de 0 a 100, com o que conta e o que ainda falta. */
export function forca(s: State): { pts: number; linhas: [string, string, number, number][] } {
  const dip = s.diplomas.filter(d => d !== 'medio'), est = Object.values(s.xp).reduce((a, b) => a + b, 0), bons = s.produtos.filter(p => p.nota >= 5).length, emp = (s.flags.empregos || 0) + (s.emprego ? 1 : 0), tempo = s.emprego ? Math.max(0, diasCasa(s)) : 0;
  const linhas: [string, string, number, number][] = [
    ['Formação', dip.length ? dip.map(d => CURSOS[d as CursoId]?.nome || d).join(', ') : s.matriculas.length ? 'Cursando: ' + CURSOS[s.matriculas[0].id].nome : s.diplomas.length ? 'Ensino médio completo' : 'Ainda sem diploma', Math.min(30, (s.diplomas.includes('medio') ? 6 : 0) + (s.matriculas.length ? 5 : 0) + dip.reduce((a, d) => a + (DIPLOMAS.includes(d) ? 14 : 7), 0)), 30],
    ['Projetos', bons ? `${bons} no ar com nota 5 ou mais` : 'Publique um projeto com nota 5 ou mais', Math.min(25, bons * 6), 25],
    ['Experiência', emp ? `${emp} ${emp > 1 ? 'empregos' : 'emprego'} na carteira` : 'Nenhum emprego ainda', Math.min(25, emp * 6 + Math.floor(tempo / 6)), 25],
    ['Estudos', est ? `${est} no YouTuto` : 'Aprenda alguma coisa no YouTuto', Math.min(20, est * 2), 20],
    ['DogHub', perfilDog(s).pts ? `perfil de ${perfilDog(s).nome}` : 'Publique, programe e ajude projetos dos outros', Math.round(perfilDog(s).pts / 10), 10],
  ];
  return { pts: Math.min(100, linhas.reduce((a, l) => a + l[2], 0)), linhas };
}
export function perfil(s: State): { pts: number; linhas: [string, string, number, number][] } {
  const f = forca(s), r = s.rede!, con = Math.min(25, Math.floor(r.conexoes / 14)), txt = Math.min(15, r.textos * 2);
  const linhas: [string, string, number, number][] = [...f.linhas.map(([a, b, c, d]): [string, string, number, number] => [a, b, Math.round(c * .6), Math.round(d * .6)]), ['Conexões', `${r.conexoes} pessoas na sua rede`, con, 25], ['Textões', r.textos ? `${r.textos} ${r.textos > 1 ? 'publicados' : 'publicado'}` : 'Escreva sobre qualquer coisa. Qualquer uma', txt, 15]];
  return { pts: Math.min(100, linhas.reduce((a, l) => a + l[2], 0)), linhas };
}
export const nomeForca = (p: number) => (p >= 75 ? 'Disputado a tapa' : p >= 50 ? 'Chama atenção' : p >= 28 ? 'Honesto' : 'Começando');
export function titulo(s: State) { const c = s.emprego ? CARGOS[s.emprego.cargo].nome : s.matriculas.length ? 'Estudante' : 'Em busca de novos desafios'; return `${c} | ${s.empresa ? '‹Fundador|Fundadora› da ' + s.empresa : trilha(s) === 'ti' ? '‹Apaixonado|Apaixonada› por cabos' : '‹Apaixonado|Apaixonada› por tecnologia'} | Pessoa do ${s.pet.nome}`; }

export const MAXENVIOS = 3;
/** Chance de o currículo virar entrevista. Cada "não" seguido aumenta um pouco a próxima. */
export function chance(s: State, v: Vaga, via: Via, carta = false) {
  const C = CARGOS[v.cargo], p = via === 'linkedout' ? perfil(s).pts : forca(s).pts;
  return entre(.26 + p * .005 + (s.nivel - C.nivel) * .03 + (C.tarefas === 1 ? .16 : 0) + (carta ? .15 : 0) + (via === 'porta' ? .15 : 0) - (v.dolar ? .1 : 0) + (s.flags.naos || 0) * .13, .1, .95);
}
export const nomeChance = (c: number) => (c >= .7 ? 'chance alta' : c >= .45 ? 'chance boa' : c >= .28 ? 'chance pequena' : 'chance mínima');
export function enviar(s: State, v: Vaga, via: Via, carta = false, extra = 0): Chip[] {
  s.hoje.vagas.push(v.id); if (via !== 'porta') s.h += carta ? 1.5 : .5;
  s.curriculos!.push({ v, dia: s.dia, volta: s.dia + (via === 'porta' ? sorte(1, 2) : sorte(1, 3)), via, chance: Math.min(.95, chance(s, v, via, carta) + extra) });
  const c = aplica(s, { energia: carta ? -5 : -2, exp: carta ? 6 : 2 }); c.unshift({ t: 'Currículo enviado', bom: true }); return c;
}
export function convidar(s: State, c: Omit<Convite, 'ate'>, dias = 4) { s.convites = s.convites!.filter(x => !(x.v.empresa === c.v.empresa && x.v.cargo === c.v.cargo)); s.curriculos = s.curriculos!.filter(x => !(x.v.empresa === c.v.empresa && x.v.cargo === c.v.cargo)); s.convites.push({ ...c, ate: s.dia + dias }); }
const NAOS = ['Agradecemos o interesse. Seguimos com outros candidatos.', 'Seu perfil é incrível, mas neste momento buscamos alguém com 12 anos de experiência em uma ferramenta de 5.', 'Vamos guardar seu currículo no nosso banco de talentos. O banco é uma gaveta.', 'A vaga foi congelada. O orçamento também.', 'Recebemos 4.812 currículos. O seu foi o 4.813.', 'Optamos por seguir com o sobrinho do diretor.', 'Infelizmente não foi desta vez. Este e-mail é automático, a tristeza não.'];
export interface Resposta { empresa: string; cargo: CargoId; t: string; bom: boolean }
/** De manhã, as empresas respondem. Ou somem. */
export function respostas(s: State, rnd = Math.random): Resposta[] {
  const out: Resposta[] = [], fica: State['curriculos'] = [];
  for (const c of s.curriculos!) {
    if (c.volta > s.dia) { fica!.push(c); continue; } if (faltaVaga(s, c.v).some(f => /^até/.test(f))) continue;
    if (rnd() < c.chance || (s.flags.naos || 0) >= 4) { s.flags.naos = 0; s.convites!.push({ v: c.v, via: c.via, ate: s.dia + 4 }); out.push({ empresa: c.v.empresa, cargo: c.v.cargo, t: `Queremos conhecer você! A entrevista vale até o dia ${s.dia + 4}.`, bom: true }); }
    else { s.flags.naos = (s.flags.naos || 0) + 1; out.push({ empresa: c.v.empresa, cargo: c.v.cargo, t: rnd() < .25 ? 'Visualizou o seu currículo e nunca mais deu notícia.' : NAOS[Math.floor(rnd() * NAOS.length)], bom: false }); }
  }
  s.curriculos = fica; const foi = s.convites!.filter(c => c.ate < s.dia); for (const c of foi) out.push({ empresa: c.v.empresa, cargo: c.v.cargo, t: 'O prazo da entrevista passou, e a vaga foi preenchida.', bom: false }); s.convites = s.convites!.filter(c => c.ate >= s.dia); return out;
}
/** Perfil forte chama recrutador. Eles pagam um pouco mais do que a vaga aberta. */
export function recrutador(s: State, rnd = Math.random): Vaga | null {
  if (anos(s) < 16 || s.convites!.length > 2 || s.dia - (s.flags.recruta || 0) < 5) return null; const p = perfil(s).pts; if (p < 35 || rnd() > p / 160) return null;
  const br = (s.pais || 'br') === 'br', lado = trilha(s) === 'ti' ? 'ti' : 'dev', firmas = [...EMPRESAS[lado]].sort(() => rnd() - .5), fora = br && p >= 60 && rnd() < .45 ? [...GRINGAS].sort(() => rnd() - .5) : [];
  for (const e of [...fora, ...(br ? firmas : [...GRINGAS].sort(() => rnd() - .5))]) {
    const v = vagasNa(s, e, fora.includes(e)).find(x => !x.falta.length && CARGOS[x.v.cargo].trilha === lado && !jaCorre(s, x.v))?.v; if (!v) continue;
    v.mult = Math.round(v.mult * 115) / 100; if (!v.dolar && rnd() < .5 && CARGOS[v.cargo].nivel >= 4) v.remoto = true; if (s.emprego && pagaVaga(s, v) <= salario(s) * 1.05) continue; s.flags.recruta = s.dia; return v;
  }
  return null;
}
/** Quem conhece gente em cada empresa. */
const CONHECE: Partial<Record<Pid, string>> = { lia: 'iFome', bia: 'Colégio Dona Cida', duda: 'Nubanco Roxinho', teo: 'Vapor Games', rafa: 'Banco Itaúba', malu: 'Mercado Livrinho', breno: 'Hospital Santa Tecla', amor: 'Órbita' };
const ONDETRABALHA: Record<string, string> = { psicologia: 'Hospital Santa Tecla', medicina: 'Hospital Santa Tecla', enfermagem: 'Hospital Santa Tecla', direito: 'Banco Itaúba', design: 'iFome', gastronomia: 'iFome', veterinaria: 'Mercado Livrinho', educafisica: 'Colégio Dona Cida', pedagogia: 'Colégio Dona Cida', arquitetura: 'Nubanco Roxinho', computacao: 'Vapor Games', musica: 'Vapor Games' };
export const INDICA = 40;
export interface Ponte { id: string; nome: string; empresa: string; laco: number; min: number; look?: State['look'] }
export function pontes(s: State): Ponte[] {
  if ((s.pais || 'br') !== 'br') return []; const l: Ponte[] = (Object.keys(CONHECE) as Pid[]).filter(p => (p !== 'amor' || s.amor) && (p in s.afeto)).map(p => ({ id: p, nome: quem(s, p).nome, empresa: CONHECE[p]!, laco: s.afeto[p]!, min: INDICA, look: quem(s, p).look })); for (const g of s.gente || []) if (g.carreira >= 0) l.push({ id: g.id!, nome: g.nome, empresa: ONDETRABALHA[g.curso] || 'iFome', laco: s.afeto[g.id!] || 0, min: INDICA, look: g.look });
  if (s.davi) l.push({ id: 'davi', nome: 'Davi', empresa: 'Nuvemzinha', laco: s.davi * 10, min: INDICA }); return l.sort((a, b) => b.laco - a.laco);
}
export const esperaPonte = (s: State, p: Ponte) => Math.max(0, 10 - (s.dia - (s.flags['ind_' + p.id] ?? -99)));

// LinkedOut: conexões e textões
export function conectar(s: State): Chip[] { const n = 8 + s.attr.comunicacao * 3 + sorte(0, 8) + Math.floor(s.rede!.conexoes * .03); s.rede!.conexoes += n; s.flags.conectou = s.dia; s.h += .5; const c = aplica(s, { energia: -2, exp: 3 }); c.unshift({ t: `+${n} conexões`, bom: true }); return c; }
const FATO = ['o meu boleto vencido', 'a fila da padaria', 'o elevador quebrado', 'um tombo de bicicleta', 'a minha avó', 'o ônibus lotado', 'uma marmita esquecida', 'a panela de pressão'], ADULTO = ['o meu término', 'o meu divórcio com o Java', 'o meu primeiro condomínio'], LICAO = ['deploy', 'liderança', 'resiliência', 'código limpo', 'trabalho em equipe', 'gestão de prazos', 'segurança da informação', 'metodologia ágil'];
/** Três temas por dia, sempre os mesmos naquele dia. */
export function temasDoDia(s: State): [string, string][] { const f = [...(anos(s) >= 18 ? ADULTO : []), ...FATO]; return [0, 1, 2].map(i => [f[Math.floor(hash('f' + s.dia) * 97 + i * 2) % f.length], LICAO[Math.floor(hash('l' + s.dia) * 89 + i * 3) % LICAO.length]]); }
const CORPO = [(f: string, l: string) => `Hoje ${f} me ensinou uma lição sobre ${l}. No começo eu chorei. Depois eu documentei. E você, já documentou hoje?`, (f: string, l: string) => `Ninguém fala sobre isso, então eu vou falar: ${f} e ${l} são a mesma coisa. Pense nisso. Eu pensei, e são quatro da manhã.`, (f: string, l: string) => `O que ${f} me ensinou sobre ${l}: 1. Respire. 2. Tente de novo. 3. Culpe o cache. Concorda?`, (f: string, l: string) => `Me perguntaram o que eu entendo de ${l}. Eu olhei nos olhos da pessoa e contei sobre ${f}. A sala aplaudiu. A sala era o meu bicho.`];
export const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
export function textao(s: State, [f, l]: [string, string], rnd = Math.random): { t: string; r: string; c: Chip[] } {
  const r = s.rede!, sorteio = rnd() + s.attr.comunicacao * .03, viral = sorteio > .92, ruim = sorteio < .16, n = Math.round((10 + s.attr.comunicacao * 3 + r.conexoes * .04) * (viral ? 6 : ruim ? .2 : 1)); r.textos++; r.conexoes += n; s.flags.textao = s.dia; s.h += 1;
  const t = CORPO[Math.floor(rnd() * CORPO.length)](f, l), c = aplica(s, { energia: -5, exp: 8, estresse: ruim ? 4 : -2, seguidores: ruim ? 25 : viral ? 40 : 2 }); c.unshift({ t: `+${n} conexões`, bom: true });
  r.feed.unshift({ q: s.nome, t, c: Math.round(n * 4 + 3), d: s.dia, eu: true }, { q: ['Recrutadora Vânia', 'Coach Everton', 'Diretor de Sinergia', 'Tia Neide'][Math.floor(rnd() * 4)], t: ruim ? 'Print. Isto vai direto para o Commitei.' : ['Que aula!', 'Reflexão necessária. Vou aplicar com o meu time de duas pessoas.', 'Emocionante. Estamos contratando.', 'Gratidão por compartilhar essa vulnerabilidade escalável.'][Math.floor(rnd() * 4)], c: sorte(2, 60), d: s.dia }); r.feed.length = Math.min(r.feed.length, 12);
  return { t, c, r: viral ? 'O texto explodiu. Um CEO comentou "isso". Só "isso".' : ruim ? 'O texto virou piada no Commitei. Pelo menos rendeu seguidores lá.' : 'Muita gente se emocionou. Ninguém sabe dizer com o quê.' };
}

// Porta da empresa
const CHIQUE = /^(terno|blazer|blazerrosa|vestidopreto|vestidoazul|vestidolongo|gala|cardigan|bufante|alfaiataria|pantalona|saialonga|saiaplissada|salto|lubuta|sapatilha|aco|ouro|perola|prata|polo)$/, LARGADO = /^(chinelo|moletom|moletompreto|jogger|bermuda|short|regata|cropped|bone|bonegrife|gorro|bucket|escuros|espelhado|rasgada|coroa)$/;
/** Como a sua roupa cai naquela recepção: de -2 a 2. */
export function roupa(s: State, traje: Traje): { pts: number; t: string } {
  const v = Object.values(s.look.veste || {}).filter(id => ITENS[id]), ch = v.filter(id => CHIQUE.test(id)).length, la = v.filter(id => LARGADO.test(id)).length, terno = v.some(id => ITENS[id].tipo === 'terno');
  if (traje === 'social') { const p = entre((terno ? 1 : 0) + ch - la, -2, 2); return { pts: p, t: p >= 2 ? 'Roupa impecável para este lugar' : p === 1 ? 'Roupa boa para este lugar' : p === 0 ? 'Roupa comum. Aqui pedem algo mais arrumado' : 'Roupa largada demais para este lugar' }; }
  if (v.includes('chinelo')) return { pts: -1, t: 'Até aqui, chinelo é demais' }; if (terno) return { pts: -1, t: 'De terno, vão achar que você veio vender seguro' }; const p = v.reduce((a, id) => a + ITENS[id].est, 0) >= 8 ? 2 : 1; return { pts: p, t: p === 2 ? 'Seu estilo combina com a casa' : 'Roupa tranquila, do jeito que eles gostam' };
}
export function horario(s: State): { aberto: boolean; pts: number; t: string } {
  if (!util(s.dia)) return { aberto: false, pts: 0, t: 'Fechado no fim de semana. O segurança acenou.' }; if (s.h < 8 || s.h >= 17.5) return { aberto: false, pts: 0, t: 'A recepção atende das 8:00 às 17:30, em dia útil.' };
  if (s.h >= 12 && s.h < 13) return { aberto: true, pts: -1, t: 'Hora do almoço: ninguém está com paciência' }; return s.h < 11 ? { aberto: true, pts: 1, t: 'De manhã o RH ainda está de bom humor' } : { aberto: true, pts: 0, t: 'Horário comum' };
}
export const esperaPorta = (s: State, e: string) => Math.max(0, 3 - (s.dia - (s.flags['porta_' + e] ?? -9)));
export type Porta = 'entrevista' | 'pilha' | 'barrado';
/** Pedir para falar com o RH na hora: roupa, horário e lábia decidem. */
export function labia(s: State, e: string, v: Vaga, rnd = Math.random): Porta {
  const n = roupa(s, FIRMAS[e].traje).pts + horario(s).pts + s.attr.comunicacao * .5 + (CARGOS[v.cargo].tarefas === 1 ? 1 : 0) + (forca(s).pts >= 45 ? 1 : 0) + rnd() * 3 - 1.5; s.flags['porta_' + e] = s.dia; return n >= 4 ? 'entrevista' : n >= 1.7 ? 'pilha' : 'barrado';
}
