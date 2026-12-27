// DogHub: regras do repositório, sem nada de tela. Cada projeto publicado é um repositório, com ossinhos, issues e README.
import { aplica, nivel, type Chip, type Linha, type Produto, type Ramo, type State } from './state';
/** a: um número de 0 a 9 por dia de programação, do mais antigo até o dia d. prs: contribuições nos projetos dos outros. */
export interface Dog { d: number; a: string; rec: number; ac: number; mar: number; prs: PR[] }
/** e: 0 em análise, 1 aceito, 2 pediram mudança, 3 fechado. n: estrelas do minigame. v: quantas vezes você reenviou. */
export interface PR { r: number; t: number; n: number; d: number; e: 0 | 1 | 2 | 3; v?: number; c?: number }
export const DIAS = 84;
const lim = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x)), sorte = (x: number) => Math.floor(x + Math.random());
export const novoDog = (s: { dia: number }): Dog => ({ d: s.dia, a: '0', rec: 0, ac: 0, mar: 0, prs: [] });
/** Saves antigos: o que já foi publicado vira repositório, com os ossinhos que teria juntado até hoje. */
export function adotar(s: State) {
  if (s.dog) return; const g = s.dog = novoDog(s), dias = Math.min(DIAS, s.dia), q = Array(dias).fill(0), marca = (d: number, v: number) => { const i = dias - 1 - (s.dia - d); if (i >= 0 && i < dias) q[i] = Math.max(q[i], v); };
  for (const p of s.produtos) { p.oss ??= Math.round(p.usuarios * .02 * (p.nota / 5) ** 2 + Math.min(60, s.dia - p.lancado) * Math.max(0, p.nota - 3) * .3); marca(p.lancado, 4); marca(p.lancado - 1, 2); marca(p.lancado - 2, 1); if (p.upd > p.lancado) marca(p.upd, 2); }
  g.a = q.join(''); g.rec = sequencia(s); g.mar = MARCOS.filter(m => ossinhos(s) >= m).length;
}
function alinha(s: State) { const g = s.dog!; if (s.dia - g.d >= DIAS) g.a = '0'.repeat(DIAS - 1); else g.a += '0'.repeat(Math.max(0, s.dia - g.d)); g.d = Math.max(g.d, s.dia); g.a = g.a.slice(-DIAS); return g; }
/** Anota que hoje teve código. */
export function commitar(s: State, n = 1) { if (!s.dog) return; const g = alinha(s); g.a = g.a.slice(0, -1) + Math.min(9, +g.a.slice(-1) + n); g.rec = Math.max(g.rec, sequencia(s)); }
/** Dias seguidos com código. O dia de hoje só conta depois do primeiro commit, mas não quebra a sequência antes disso. */
export function sequencia(s: State) { const a = alinha(s).a; let i = a.length - 1, n = 0; if (a[i] === '0') i--; while (i >= 0 && a[i] !== '0') { n++; i--; } return n; }
export const quadro = (s: State) => alinha(s).a.padStart(DIAS, '-');
export const ossinhos = (s: State) => s.produtos.reduce((a, p) => a + (p.oss || 0), 0);
export const copias = (p: Produto) => Math.floor((p.oss || 0) * .13), commits = (p: Produto) => p.sess * 4 + 3 + Math.min(60, Math.max(0, p.upd - p.lancado));
export const usuario = (s: State) => (s.nome.normalize('NFD').replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'dev') + '-dev';
export const slug = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'sem-nome';
const MARCOS = [50, 250, 1000, 5000, 25000, 100000, 500000];

// Issues: o que os usuários abrem nos seus repositórios
export type TipoIssue = 'bug' | 'pedido' | 'duvida';
export interface Modelo { k: TipoIssue; t: string; de: string; ops?: [string, number, string][] }
export const ISSUES: Modelo[] = [
  { k: 'bug', t: 'Não funciona', de: 'usuario_1987' }, { k: 'bug', t: 'O botão de salvar apaga tudo', de: 'marlene.contabil' }, { k: 'bug', t: 'Abre normal, mas só às terças', de: 'tio_do_cafe' }, { k: 'bug', t: 'Na tela do meu primo fica torto', de: 'primo_do_primo' },
  { k: 'bug', t: 'Digitei um emoji no nome e caiu o servidor', de: 'bia_fox' }, { k: 'bug', t: 'O celular esquenta e dá para fritar um ovo', de: 'chef_wagner' }, { k: 'bug', t: 'O sistema me chamou de undefined', de: 'nao_sou_undefined' }, { k: 'bug', t: 'Fiz login e entrei na conta da minha sogra', de: 'genro_aflito' },
  { k: 'pedido', t: 'Coloca modo escuro, por favor', de: 'coruja.dev' }, { k: 'pedido', t: 'Dá para imprimir?', de: 'cartorio_central' }, { k: 'pedido', t: 'Queria uma versão para a minha geladeira', de: 'casa_esperta' }, { k: 'pedido', t: 'Botão de desfazer. Urgente. Muito urgente', de: 'arrependido77' },
  { k: 'pedido', t: 'Podia ter um cachorrinho na tela de carregar', de: 'dona_da_pipoca' }, { k: 'pedido', t: 'Traduzir para mineirês', de: 'uai_so' }, { k: 'pedido', t: 'Exportar para planilha', de: 'rh_da_firma' }, { k: 'pedido', t: 'Som de moeda quando clica', de: 'arcade_vive' },
  { k: 'duvida', t: 'Como instala?', de: 'comecei_ontem', ops: [['Mandar o passo a passo', 2, 'Consegui! Vou colocar no currículo.'], ['Mandar o link do README', 1, 'Não sabia que aquilo era para ler.'], ['"Funciona na minha máquina"', 0, 'Então me empresta a sua máquina.']] },
  { k: 'duvida', t: 'É de graça mesmo? Qual é a pegadinha?', de: 'ja_cai_em_golpe', ops: [['Explicar de onde vem o dinheiro', 2, 'Honesto. Indiquei para o grupo do prédio.'], ['"Sem pegadinha, palavra"', 1, 'Foi o que o último disse. Mas gostei de você.'], ['Fechar sem responder', 0, 'Sabia. SABIA.']] },
  { k: 'duvida', t: 'Posso usar no meu trabalho da escola?', de: 'grupo_do_7b', ops: [['Pode, e boa sorte!', 2, 'Tiramos dez. A gente citou você na bibliografia.'], ['Só se colocar meu nome', 1, 'Colocamos. Bem pequenininho.'], ['Mandar um contrato de 40 páginas', 0, 'A gente vai fazer em cartolina.']] },
  { k: 'duvida', t: 'Por que o cachorro da logo está me olhando?', de: 'insone_404', ops: [['"Ele gosta de você"', 2, 'Também gosto dele. Obrigado, precisava disso.'], ['"Que cachorro?"', 1, 'Agora eu não durmo mais.'], ['Marcar como spam', 0, 'O cachorro viu isso.']] },
  { k: 'duvida', t: 'Meu nome tem acento, vai dar problema?', de: 'joao_sem_til', ops: [['Testar com o nome dele e responder', 2, 'Primeira vez que um site me chama de João. Chorei.'], ['"Acho que não"', 1, 'Virou JoÃ£o. Mas valeu a tentativa.'], ['"Já pensou em trocar de nome?"', 0, 'Minha mãe quer falar com você.']] },
  { k: 'duvida', t: 'Isso aqui substitui um advogado?', de: 'processado_mas_feliz', ops: [['Não, procure um advogado de verdade', 2, 'Procurei. Ela também usa o seu projeto.'], ['"Depende"', 1, 'Falou igual a um advogado.'], ['"Sim"', 0, 'O juiz não achou graça.']] },
  { k: 'duvida', t: 'Quem fez isso merece um abraço, é aqui?', de: 'fa_numero_um', ops: [['Agradecer e contar a história do projeto', 2, 'Que história linda. Mandei para a minha família toda.'], ['Mandar um coração', 1, 'Coração recebido.'], ['"Isto não é uma issue"', 0, 'Desculpa. Retiro o abraço.']] },
];
export const abertas = (s: State) => s.produtos.flatMap(p => (p.iss || []).map(([m, d]) => ({ p, m, d, M: ISSUES[m] || ISSUES[0], resta: Math.max(0, PRAZO - (s.dia - d)) }))).sort((a, b) => a.d - b.d);
export const PRAZO = 6, MAXISSUES = 6;
const tira = (p: Produto, m: number, d: number) => { const i = (p.iss || []).findIndex(x => x[0] === m && x[1] === d); if (i >= 0) p.iss!.splice(i, 1); if (!p.iss?.length) delete p.iss; };
const nota = (p: Produto, v: number) => { const x = p.nota; p.nota = Math.round(lim(p.nota + v, 1, 10) * 10) / 10; const k = Math.round((p.nota - x) * 10) / 10; return k ? [{ t: `${k > 0 ? '+' : '-'}${Math.abs(k).toLocaleString('pt-BR')} na nota de ${p.nome}`, bom: k > 0 }] : []; };
const osso = (p: Produto, v: number): Chip[] => { const x = p.oss || 0; p.oss = Math.max(0, x + Math.round(v)); const k = p.oss - x; return k ? [{ t: `${k > 0 ? '+' : '-'}${Math.abs(k).toLocaleString('pt-BR')} ${Math.abs(k) === 1 ? 'ossinho' : 'ossinhos'}`, bom: k > 0 }] : []; };
/** Resolver no computador: bug ou pedido, com minigame. Zero estrela não fecha a issue. */
export function resolver(s: State, p: Produto, m: number, d: number, n: number): Chip[] {
  const bug = (ISSUES[m] || ISSUES[0]).k === 'bug'; s.h += bug ? 1.5 : 2; const c = aplica(s, { exp: 10 + n * 5, energia: -9, estresse: n ? 1 : 5 }); commitar(s, 1 + n); if (!n) return [{ t: 'A correção não passou nos testes', bom: false }, ...c];
  if (bug) p.bugs = Math.max(0, p.bugs - 1 - n); else p.upd = s.dia; tira(p, m, d); return [{ t: bug ? 'Issue resolvida' : 'Pedido atendido', bom: true }, ...nota(p, .1 + (n - 1) * .1), ...osso(p, 2 + n + (p.oss || 0) * .01 * n), ...c];
}
export function responder(s: State, p: Produto, m: number, d: number, pts: number): Chip[] { s.h += .25; tira(p, m, d); return [...(pts === 0 ? [...nota(p, -.1), ...osso(p, -1 - (p.oss || 0) * .02)] : osso(p, pts * 2)), ...aplica(s, { exp: 4 + pts * 3, estresse: pts ? -1 : 2, seguidores: pts === 2 ? 3 + Math.sqrt(s.seguidores) * .1 : 0 })]; }
/** Dizer não a um pedido também é trabalho: com jeito, ninguém fica bravo. */
export function recusar(s: State, p: Produto, m: number, d: number): { ok: boolean; c: Chip[] } { s.h += .25; tira(p, m, d); const ok = Math.random() < .35 + s.attr.comunicacao * .08; return { ok, c: [...(ok ? osso(p, 1) : nota(p, -.1)), ...aplica(s, { exp: 5, estresse: ok ? -2 : 2 })] }; }
export function readme(s: State, p: Produto): Chip[] { s.h += 1; p.rd = 1; commitar(s); return [{ t: 'README caprichado: mais ossinhos por dia', bom: true }, ...osso(p, 3 + (p.oss || 0) * .05), ...aplica(s, { exp: 14, energia: -4 })]; }

// Projetos dos outros
export interface Aberto { nome: string; dono: string; desc: string; ramo: Ramo; dif: number; oss: number }
export const ABERTOS: Aberto[] = [
  { nome: 'leftpaw', dono: 'patinha', desc: 'Onze linhas de código. Metade da internet depende delas.', ramo: 'front', dif: 0, oss: 2100 }, { nome: 'riacte', dono: 'metade', desc: 'Interfaces feitas de pedacinhos. Muitos pedacinhos.', ramo: 'front', dif: 2, oss: 231000 }, { nome: 'jotaquerry', dono: 'vovo-da-web', desc: 'Ninguém admite que usa. Está em todo lugar.', ramo: 'front', dif: 1, oss: 59000 },
  { nome: 'paitom', dono: 'cobra-mansa', desc: 'A linguagem que é feita de espaços e boa vontade.', ramo: 'back', dif: 2, oss: 64000 }, { nome: 'dogker', dono: 'baleia-de-coleira', desc: 'Coloca o programa numa caixinha. Aí funciona em qualquer máquina.', ramo: 'back', dif: 1, oss: 71000 }, { nome: 'linuquis', dono: 'pinguim-bravo', desc: 'O sistema que roda em servidor, foguete e torradeira. O dono é exigente.', ramo: 'back', dif: 3, oss: 190000 },
  { nome: 'godogue', dono: 'canil-de-jogos', desc: 'Motor de jogos livre, leve e carente de atenção.', ramo: 'jogos', dif: 1, oss: 93000 }, { nome: 'pixel-petisco', dono: 'dona_da_pipoca', desc: 'Biblioteca de pixel art em que tudo parece comida.', ramo: 'jogos', dif: 0, oss: 1800 }, { nome: 'fisica-de-gelatina', dono: 'blob', desc: 'Tudo quica. Inclusive o que não devia.', ramo: 'jogos', dif: 2, oss: 12000 },
  { nome: 'cadeado-aberto', dono: 'seu-tranca', desc: 'Criptografia que protege o mundo, mantida por duas pessoas cansadas.', ramo: 'seg', dif: 3, oss: 26000 }, { nome: 'senha-nao', dono: 'dona-senha', desc: 'Avisa quando alguém tenta usar 123456. Avisa muito.', ramo: 'seg', dif: 0, oss: 3400 }, { nome: 'farejador', dono: 'focinho-digital', desc: 'Encontra falha em biblioteca velha pelo cheiro.', ramo: 'seg', dif: 1, oss: 15000 },
];
export const TAREFAS: Record<Ramo, string[]> = {
  front: ['Centralizar o que nunca foi centralizado', 'Consertar o menu que some no celular', 'Deixar o site usável só com o teclado', 'Trocar 14 tons de cinza por 3'],
  back: ['Achar a consulta que demora 9 segundos', 'Escrever o teste que todo mundo prometeu', 'Tratar o erro que só diz "erro"', 'Atualizar a biblioteca que ninguém tem coragem'],
  jogos: ['Corrigir o personagem que atravessa a parede', 'Deixar o pulo mais gostoso', 'Fazer o jogo pausar de verdade no pause', 'Tirar o tremor da câmera'],
  seg: ['Conferir o que o usuário digita, no servidor', 'Tirar uma senha que ficou no código', 'Atualizar o certificado antes de sexta', 'Limitar as tentativas de login'],
};
export const REVISAO = ['"Funciona. Não sei por quê, e isso me preocupa. Explica no comentário?"', '"Troca aspas simples por aspas duas. É uma questão de princípio."', '"Faltou teste. Eu sei que você sabe que faltou teste."', '"O nome da variável é \'coisa2\'. Cadê a \'coisa1\'?"', '"Você mexeu em 48 arquivos para mudar uma cor. Vamos conversar."', '"Quase! Dá para fazer em três linhas. Vou deixar você descobrir quais."'];
/** Três pedidos de ajuda por dia, um deles sempre ao alcance de quem está começando. */
export function ofertas(s: State): { r: number; t: number }[] {
  const x = (n: number) => { const v = Math.sin(s.dia * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); }, usados = new Set(s.dog!.prs.filter(p => p.e === 0 || p.e === 2).map(p => p.r)), l = ABERTOS.map((a, r) => ({ a, r, k: x(r) })).filter(o => !usados.has(o.r)).sort((a, b) => a.k - b.k), facil = l.find(o => o.a.dif === 0) || l[0];
  return [facil, ...l.filter(o => o !== facil)].slice(0, 3).map(o => ({ r: o.r, t: Math.floor(x(o.r + 50) * 4) }));
}
export const chancePR = (s: State, r: number, n: number, v = 0) => lim(.1 + n * .2 + nivel(s, ABERTOS[r].ramo) * .1 + s.attr.logica * .015 - ABERTOS[r].dif * .13 + v * .2, .05, .96);
export const MAXPR = 2; export const emAnalise = (s: State) => s.dog!.prs.filter(p => p.e === 0).length;
export function enviarPR(s: State, r: number, t: number, n: number): Chip[] { s.h += 2; commitar(s, 1 + n); const g = s.dog!; g.prs.push({ r, t, n, d: s.dia, e: 0 }); while (g.prs.length > 8) { const i = g.prs.findIndex(p => p.e === 1 || p.e === 3); g.prs.splice(i < 0 ? 0 : i, 1); } return [{ t: 'Pull request enviado', bom: true }, ...aplica(s, { exp: 10 + n * 4, energia: -11, estresse: n ? 2 : 5 })]; }
export function ajustarPR(s: State, p: PR, n: number): Chip[] { s.h += 1; commitar(s); p.n = Math.max(p.n, n); p.v = (p.v || 0) + 1; p.e = 0; p.d = s.dia; delete p.c; return [{ t: 'Reenviado para análise', bom: true }, ...aplica(s, { exp: 8 + n * 3, energia: -6 })]; }

/** De noite: ossinhos novos, issues que chegam ou vencem e resposta dos pull requests. Roda depois da renda dos produtos. */
export function noite(s: State): Linha[] {
  adotar(s); const g = s.dog!, l: Linha[] = []; let ganho = 0, venceu = 0, qual = '';
  for (const p of s.produtos) {
    const x = p.usuarios * .0035 * (p.nota / 6) ** 2 * (p.rd ? 1.3 : 1) * .97 ** Math.min(60, s.dia - p.upd), k = sorte(x); p.oss = (p.oss || 0) + k; ganho += k;
    for (const [m, d] of [...(p.iss || [])]) if (s.dia - d >= PRAZO) { tira(p, m, d); nota(p, -.2); p.oss = Math.floor(p.oss * .95); venceu++; qual = p.nome; }
  }
  if (venceu) l.push({ t: venceu === 1 ? `Uma issue de ${qual} ficou sem resposta. A nota caiu 0,2.` : `${venceu} issues ficaram sem resposta, e as notas caíram.`, bom: false });
  if (ganho) aplica(s, { seguidores: ganho * .12 });
  const tot = ossinhos(s), marco = MARCOS.filter(m => tot >= m).length; if (marco > g.mar) { g.mar = marco; const m = MARCOS[marco - 1]; aplica(s, { seguidores: 15 + m * .08, exp: 40 + marco * 20 }); l.push({ t: `Você passou de ${m.toLocaleString('pt-BR')} ossinhos no DogHub e apareceu nos destaques do dia!`, bom: true }); }
  const alvo = s.produtos.slice(-12), users = alvo.reduce((a, p) => a + p.usuarios, 0);
  if (alvo.length && abertas(s).length < MAXISSUES && Math.random() < Math.min(.55, .1 + Math.log10(1 + users) * .1)) {
    const p = alvo[Math.floor(Math.random() * alvo.length)], r = Math.random(), k: TipoIssue = p.bugs > 0 && r < .6 ? 'bug' : r < .8 ? 'duvida' : 'pedido', L = ISSUES.map((_, i) => i).filter(i => ISSUES[i].k === k && !(p.iss || []).some(x => x[0] === i));
    if (L.length && (p.iss || []).length < 3) { const m = L[Math.floor(Math.random() * L.length)]; (p.iss ??= []).push([m, s.dia + 1]); l.push({ t: `Nova issue em ${p.nome}: "${ISSUES[m].t}".`, bom: true }); }
  }
  for (const p of g.prs) if (p.e === 0) {
    const A = ABERTOS[p.r]; p.d = s.dia + 1;
    if (Math.random() < chancePR(s, p.r, p.n, p.v)) { p.e = 1; g.ac++; aplica(s, { exp: 30 + A.dif * 25, estresse: -6, seguidores: 5 + A.dif * 10 + Math.sqrt(A.oss) * .12, ...(g.ac % 3 === 0 ? { [A.ramo]: 1 } : {}) }); l.push({ t: `Seu pull request no ${A.nome} foi aceito! Seu código agora está no projeto.`, bom: true }); }
    else if ((p.v || 0) >= 2) { p.e = 3; l.push({ t: `O ${A.nome} fechou o seu pull request. "Valeu demais, mas alguém resolveu antes."`, bom: false }); }
    else { p.e = 2; p.c = Math.floor(Math.random() * REVISAO.length); l.push({ t: `O ${A.nome} pediu mudanças no seu pull request.`, bom: false }); }
  }
  return l;
}
/** Quanto o seu perfil impressiona, de 0 a 100. Vale pontos no currículo e na entrevista. */
export function perfilDog(s: State) {
  const g = s.dog!, o = ossinhos(s), L: [string, string, number, number][] = [
    ['Ossinhos', `${o.toLocaleString('pt-BR')} nos seus repositórios`, Math.min(35, Math.round(Math.log10(1 + o) * 7)), 35],
    ['Contribuições', g.ac ? `${g.ac} ${g.ac > 1 ? 'aceitas' : 'aceita'} em projetos dos outros` : 'Tenha um pull request aceito', Math.min(25, g.ac * 3), 25],
    ['Repositórios', s.produtos.length ? `${s.produtos.length} no ar` : 'Publique um projeto', Math.min(20, s.produtos.length * 2), 20],
    ['Constância', g.rec ? `Recorde de ${g.rec} ${g.rec > 1 ? 'dias seguidos' : 'dia'}` : 'Programe em dias seguidos', Math.min(20, g.rec), 20]];
  const pts = L.reduce((a, x) => a + x[2], 0); return { pts, linhas: L, nome: pts >= 80 ? 'Lenda do canil' : pts >= 60 ? 'Pastor de código' : pts >= 40 ? 'Cão de guarda' : pts >= 20 ? 'Vira-lata esperto' : 'Filhote' };
}
export const LINGUAS: Record<Produto['tipo'], [string, number, string][]> = { site: [['TipoEscrito', 58, '#3d7fd1'], ['CSS chorado', 34, '#8a5bb8'], ['HTML', 8, '#e5703f']], app: [['TipoEscrito', 71, '#3d7fd1'], ['Cotlin', 22, '#8a5bb8'], ['Gambiarra', 7, '#f0b93f']], jogo: [['Cê mais mais', 52, '#c2455a'], ['Sombreador', 27, '#2f9e8f'], ['Gambiarra', 21, '#f0b93f']], sistema: [['Jáva', 64, '#b0541f'], ['SQL', 29, '#5b6478'], ['Planilha', 7, '#3f8f5a']], ia: [['Paitom', 83, '#3f8f5a'], ['Caderninho', 14, '#e88a3c'], ['Fé', 3, '#8a5bb8']] };
const RECADOS = ['arruma', 'arruma de verdade', 'agora vai', 'vai sim', 'final', 'final_v2', 'apaga o console.log', 'devolve o console.log', 'não sei por que funciona', 'não mexer nesta linha', 'tira o que o bicho digitou', 'desculpa', 'melhora o botão', 'piora o botão, a pedido', 'primeiro commit do dia', 'ajuste fino', 'ajuste grosso', 'funciona na minha máquina'];
/** As últimas mensagens de commit do projeto em andamento. Mudam conforme ele anda, sem guardar nada no save. */
export const recados = (p: Produto) => [0, 1, 2].filter(i => p.sess > i).map(i => RECADOS[(p.id * 7 + (p.sess - i) * 5) % RECADOS.length]);
