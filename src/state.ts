// Regras do jogo, sem nada de tela: dá para rodar em Node e testar o balanceamento.
export type Attr = 'logica' | 'criatividade' | 'foco' | 'comunicacao';
export type Ramo = 'front' | 'back' | 'jogos' | 'seg';
export type Origem = 'autodidata' | 'universidade' | 'tecnico';
export type Defeito = 'procrastinacao' | 'cafe' | 'impostor' | 'noturno';
import { ITENS, pontosEstilo, type Veste } from './estilo';
import { carreiraDe, criadas, CURSOSAMOR, pessoaDe, rendaPar, type Amor } from './amor';
import type { Trampo } from './rotina';
import { adotar, commitar, noite, novoDog, ossinhos, type Dog } from './dog';
import { adotaFirma, assina, custoFirma, noiteFirma, type Firma } from './empresa';
export interface Look { pele: number; cabelo: number; cor: number; camisa: number; oculos: boolean; barba?: number; corpo?: number; cilios?: boolean; batom?: number; veste?: Veste }
export type Sexo = 'f' | 'm';
export type EfSocio = 'produto' | 'vendas' | 'publico' | 'ritmo' | 'cuidado';
/** Um encontro ou rolê que está acontecendo agora, num lugar de verdade. */
export interface Passeio { lugar: string; com: Pid; tipo: 'encontro' | 'role'; fez: string[]; chegou: number }
/** Cada conversa guarda só as últimas mensagens: quem falou (0 você, 1 a pessoa, 2 aviso), o texto, o dia, a hora e, em grupo, o nome. */
export type Msg = [0 | 1 | 2, string, number, number, string?];
export interface Conversa { /** De qual empresa ou curso é este grupo. */ g?: string; m: Msg[]; n?: number; q?: string; v?: string[] }
export interface State {
  /** Perfil no DogHub: dias com código e contribuições. */ dog?: Dog;
  /** A sua empresa: reputação, pedidos, contratos e sede. O nome fica em empresa, e a equipe, em equipe. */ firma?: Firma;
  /** Em local 'escola': verdadeiro no campus da universidade, falso no Instituto Ada. */ uni?: boolean;
  gente?: Amor[]; zap?: Record<string, Conversa>; passeio?: Passeio | null; yt?: { vistos: Record<string, number>; insc: string[]; canal?: { nome: string; inscritos: number; videos: { t: string; v: number; d: number }[] } };
  antigos?: { n: number; receita: number };
  curriculos?: Curriculo[]; convites?: Convite[]; rede?: { conexoes: number; textos: number; feed: Post[] };
  sexo?: Sexo; socios?: { p: Pid; ef: EfSocio }[]; bebeLook?: Look; bebeModo?: 'espera' | 'adocao';
  v: 2; nome: string; look: Look; origem: Origem; defeito: Defeito; attr: Record<Attr, number>;
  dia: number; h: number; local: 'casa' | 'escritorio' | 'rua' | 'escola' | 'centro' | 'pais' | 'passeio' | 'sede';
  energia: number; estresse: number; grana: number; desempenho: number; nivel: number; exp: number;
  emprego: Emprego | null;
  idade0: number; comeco: string; matriculas: Matricula[]; diplomas: string[]; familia: { mae: Look; pai: Look; tmae?: Trampo; tpai?: Trampo }; pet: Pet; amor: Amor | null; jogos: string[]; recordes: Record<string, number>;
  dev: Produto | null; produtos: Produto[]; ideias: number; freelas: number; equipe: string[]; empresa: string;
  setup: Record<Peca, number>; casa: number; carro: number; carros: number[]; console: number; pais?: string;
  seguidores: number; feed: Post[]; publi: number; segue?: string[];
  afeto: Partial<Record<Pid, number>>; par: Pid | null; fase: 'solteiro' | 'namoro' | 'juntos' | 'casados'; bebe: number; bebeNome: string; filhos: Filho[];
  xp: Record<Ramo, number>; caio: number; davi: number; divida: number; faltas: number; faltasCiclo: number;
  flags: Record<string, number>; vistos: string[]; metas: string[]; armario: string[]; ganho: number; colapso: boolean;
  hoje: { foi: boolean; tickets: number; cafes: number; refeicoes: number; gato: boolean; freela: boolean; projeto: number; posts: number; carinho: boolean; filhos: boolean; papo: string[]; aulas: string[]; vagas: string[]; jogou: number };
}
export interface Emprego { empresa: string; cargo: CargoId; remoto: boolean; desde: number; mult?: number; mais?: number; dolar?: boolean; /** Notebook da firma, só no remoto: dia em que chega e se já foi montado. */ nd?: number; na?: 1; /** Guardado como reserva, fora da mesa. */ ng?: 1 }
export interface Matricula { id: CursoId; feitas: number; total: number; soma: number; provas: number }
export interface Pet { tipo: 'gato' | 'cachorro'; nome: string; cor: number }
export type Delta = Partial<Record<'energia' | 'estresse' | 'grana' | 'desempenho' | 'projeto' | 'bugs' | 'usuarios' | 'exp' | 'seguidores' | 'caio' | 'davi' | Attr | Ramo, number>>;

export const ATTRS: Record<Attr, [string, string]> = {
  logica: ['Lógica', 'Elimina linhas erradas ao caçar bug'],
  criatividade: ['Criatividade', 'Faz seu projeto andar mais rápido'],
  foco: ['Foco', 'Mais tempo e mais margem nos minigames'],
  comunicacao: ['Comunicação', 'Freela paga mais e abre respostas nas conversas'],
};
export const ORIGENS: Record<Origem, [string, string, string]> = {
  autodidata: ['Autodidata', 'Aprendeu em videoaula às duas da manhã.', '+2 criatividade, +80 seguidores'],
  universidade: ['Cabeça de exatas', 'Faz conta por diversão e pede troco errado.', '+2 lógica, começa com 1 ponto em back-end'],
  tecnico: ['‹Técnico|Técnica› da família', 'Já formatou o PC de todos os tios.', '+1 foco, +1 comunicação, +R$ 400'],
};
export const DEFEITOS: Record<Defeito, [string, string, string]> = {
  procrastinacao: ['Procrastinação', '+2 criatividade', 'A primeira sessão de projeto do dia leva 1 hora a mais'],
  cafe: ['Vício em café', 'Café rende o dobro de energia', 'Dia sem café dá 8 de estresse'],
  impostor: ['Síndrome do impostor', 'Estudar rende mais', 'Errar um minigame dá o dobro de estresse'],
  noturno: ['Vida noturna', 'Projeto rende +25% depois das 20h', 'Acorda sempre às 10h'],
};
export const RAMOS: Record<Ramo, { nome: string; perks: [string, string][] }> = {
  front: { nome: 'Front-end', perks: [['Centralizou a div', 'Projeto rende +15%'], ['Portfólio bonito', 'Freela paga +R$ 80'], ['Design que vende', 'Usuários crescem +30%']] },
  back: { nome: 'Back-end', perks: [['Query afiada', 'Ticket perfeito dá +1 de desempenho'], ['Testes de verdade', 'Cada sessão gera 1 bug a menos'], ['Automatizou tudo', 'Ticket leva 2h em vez de 3h']] },
  jogos: { nome: 'Jogos', perks: [['Game feel', 'Margem maior no minigame de flow'], ['Feito por prazer', 'Projeto alivia o estresse'], ['Game jam na veia', 'Projeto rende +25%']] },
  seg: { nome: 'Segurança', perks: [['Desconfiômetro', 'Avisa quando a proposta é furada'], ['Pente-fino', 'Corrigir bugs remove o dobro'], ['Plano de contingência', 'Dormir alivia mais estresse']] },
};
export const NIVEL_XP = [2, 5, 9];
export type Peca = 'pc' | 'celular' | 'teclado' | 'mouse' | 'monitor' | 'headset' | 'cadeira' | 'camera';
export const LOJA: Record<Peca, { nome: string; efeito: string; itens: [string, number][] }> = {
  pc: { nome: 'Computador', efeito: 'Projetos andam +15% por nível', itens: [['Notebook lenhado', 0], ['Lenhovo ThinkBad usado', 450], ['Desktop Rizonho montado em casa', 1600], ['MelonBook Pro da WeMelon', 5200], ['Torre Alienada com placa RTXis', 14000], ['Servidor Dellírio debaixo da mesa', 34000]] },
  celular: { nome: 'Celular', efeito: 'Posts alcançam +10% por nível. A partir do nível 3, dá para postar 4 vezes por dia', itens: [['Nókio tijolo da sua mãe', 0], ['Xing-Ling Redmeio 9', 690], ['Samsônico Galático S', 2400], ['WePhone 15 da WeMelon', 6200], ['WePhone Ultra Sem Caroço', 11900]] },
  teclado: { nome: 'Teclado', efeito: 'Projetos andam +5% por nível', itens: [['Teclado do notebook, sem a letra A', 0], ['Multilêiser de lojinha', 90], ['Redragrão mecânico barulhento', 420], ['Kaichorro custom com keycaps de gato', 1500]] },
  mouse: { nome: 'Mouse', efeito: 'Mais margem no minigame de flow', itens: [['Touchpad que clica sozinho', 0], ['Mouse sem marca', 60], ['Logitec-tec gamer', 320], ['Razzor vertical ergonômico', 900]] },
  monitor: { nome: 'Monitor', efeito: 'Mais tempo para caçar bugs', itens: [['Só a tela trincada', 0], ['LGê usado', 380], ['Dois Samsônicos', 1300], ['MelonDisplay ultrawide', 4200]] },
  headset: { nome: 'Fone', efeito: 'Trabalhar dá menos estresse', itens: [['Fone que só pega um lado', 0], ['Headset HiperÉcs', 130], ['Jota-B-Éle com cancelamento de ruído', 850], ['Sonyc de estúdio', 2600]] },
  cadeira: { nome: 'Cadeira', efeito: 'Trabalhar gasta menos energia', itens: [['Cadeira da cozinha', 0], ['Cadeira de escritório usada', 250], ['DXRaça gamer', 1100], ['Hermano Miller ergonômica', 3800]] },
  camera: { nome: 'Câmera e microfone', efeito: 'Seus posts alcançam mais gente', itens: [['Câmera embaçada', 0], ['Webcam Logitec-tec HD', 220], ['Webcam e microfone Azul Iéti', 900], ['Kit de streamer Elgatinho', 3000]] },
};
/** Videogames: você começa sem nenhum. */
export const CONSOLES: { nome: string; preco: number; desc: string }[] = [{ nome: 'Nenhum', preco: 0, desc: '' }, { nome: 'MegaTrem 16', preco: 280, desc: 'De segunda mão. Precisa assoprar.' }, { nome: 'PlayEstação 4,5', preco: 2300, desc: 'O controle já vem com drift.' }, { nome: 'XisCaixa Série Zê', preco: 5400, desc: 'Parece uma geladeira. Gela igual.' }];
export const JOGOS: { id: string; nome: string; preco: number; console: number; desc: string }[] = [
  { id: 'boleto', nome: 'Corre, Boleto!', preco: 0, console: 1, desc: 'Pule os boletos, pegue as moedas. Vem com o console.' }, { id: 'cobra', nome: 'Snake do Cerrado', preco: 60, console: 1, desc: 'A cobra come café e cresce.' },
  { id: 'bugs', nome: 'Invasão dos Bugs', preco: 120, console: 1, desc: 'Eles descem do espaço direto para produção.' }, { id: 'blocos', nome: 'Quebra-Firewall', preco: 180, console: 2, desc: 'Uma bola, uma raquete e muitos blocos.' }, { id: 'thunder', nome: 'Thunder Racing XQC', preco: 260, console: 3, desc: 'Costure o trânsito com o elétrico da Thunder.' },
];
export type Trilha = 'ti' | 'dev' | 'outro';
export type CargoId = 'ti_aprendiz' | 'ti_estagio' | 'ti1' | 'ti2' | 'infra' | 'ti_coord' | 'dev_aprendiz' | 'dev_estagio' | 'exp' | 'jr' | 'pl' | 'sr' | 'lead' | 'padaria';
export type CursoId = 'medio' | 'tecnico' | 'cc' | 'ads' | 'ead' | 'bootcamp' | 'ingles' | 'nuvem';
export interface Curso { nome: string; tipo: 'escola' | 'faculdade' | 'curso'; turno: 'manhã' | 'noite' | 'online'; aulas: number; mes: number; idade: number; medio: boolean; ramo: Ramo | null; prova: boolean; desc: string; abre: string }
export const CURSOS: Record<CursoId, Curso> = {
  medio: { nome: 'Ensino médio', tipo: 'escola', turno: 'manhã', aulas: 36, mes: 0, idade: 14, medio: false, ramo: null, prova: false, desc: 'De segunda a sexta, das 7h ao meio-dia.', abre: 'Aprendiz, estágio e faculdade' },
  tecnico: { nome: 'Técnico em informática', tipo: 'curso', turno: 'online', aulas: 14, mes: 90, idade: 14, medio: false, ramo: 'back', prova: false, desc: 'Dá para fazer junto com a escola.', abre: 'Estágio, T.I. e a primeira vaga de dev' },
  ads: { nome: 'Análise e Desenvolvimento de Sistemas', tipo: 'faculdade', turno: 'noite', aulas: 26, mes: 0, idade: 17, medio: true, ramo: 'front', prova: false, desc: 'Curso mais curto da UFLH, à noite. Também é público.', abre: 'Estágio e vagas que pedem diploma' },
  ead: { nome: 'Sistemas de Informação EAD', tipo: 'faculdade', turno: 'online', aulas: 28, mes: 160, idade: 17, medio: true, ramo: 'back', prova: false, desc: 'Pelo computador, na hora que der.', abre: 'Estágio e vagas que pedem diploma' },
  cc: { nome: 'Ciência da Computação', tipo: 'faculdade', turno: 'noite', aulas: 40, mes: 0, idade: 17, medio: true, ramo: 'back', prova: true, desc: 'Na UFLH, a universidade federal, à noite. Pública e de graça.', abre: 'Salário inicial maior e mais lógica' },
  bootcamp: { nome: 'Bootcamp Do Zero ao Deploy', tipo: 'curso', turno: 'online', aulas: 9, mes: 480, idade: 16, medio: false, ramo: 'front', prova: false, desc: 'Rápido, intenso e cheio de post-it.', abre: 'A primeira vaga de dev' },
  ingles: { nome: 'Inglês na Wizardoida', tipo: 'curso', turno: 'online', aulas: 12, mes: 140, idade: 14, medio: false, ramo: null, prova: false, desc: 'The book is on the table, e muito mais.', abre: 'Vagas em dólar e no exterior' },
  nuvem: { nome: 'Certificação em nuvem AWesomeS', tipo: 'curso', turno: 'online', aulas: 10, mes: 350, idade: 16, medio: false, ramo: 'seg', prova: false, desc: 'O computador de outra pessoa, com carteirinha.', abre: 'Infraestrutura e cargos altos de T.I.' },
};
export const DIPLOMAS = ['tecnico', 'ads', 'ead', 'cc', 'bootcamp'];
export interface Casa { nome: string; desc: string; nivel: number; entrada: number; mes: number; pessoas: number }
export const CASAS: Casa[] = [
  { nome: 'Kitnet 3000', desc: 'Sala com cozinha, quarto, banheiro, um bicho e um sonho.', nivel: 1, entrada: 900, mes: 850, pessoas: 1 },
  { nome: 'Apê de dois quartos', desc: 'Cozinha separada e um quartinho a mais. Dá para morar a dois.', nivel: 4, entrada: 4000, mes: 1500, pessoas: 3 },
  { nome: 'Casa com quintal', desc: 'Quarto das crianças, churrasqueira, rede e planta que sobrevive.', nivel: 8, entrada: 22000, mes: 2200, pessoas: 5 },
  { nome: 'Cobertura', desc: 'Escritório, terraço com piscina e a cidade inteira na janela.', nivel: 13, entrada: 80000, mes: 4200, pessoas: 5 },
  { nome: 'Mansão', desc: 'Tem sala de servidor. E sala para a sala de servidor.', nivel: 18, entrada: 260000, mes: 9000, pessoas: 6 },
];
export const CASAPAIS: Casa = { nome: 'Casa dos pais', desc: 'Cozinha, sala, seu quarto e o dos seus pais. Comida pronta, roupa lavada e perguntas.', nivel: 1, entrada: 0, mes: 0, pessoas: 1 };
export const casaDe = (i: number) => (i < 0 ? CASAPAIS : CASAS[i]);
export interface Carro { nome: string; desc: string; preco: number; mes: number; viagem: number; cor: string; tipo: 'bici' | 'moto' | 'hatch' | 'sedan' | 'suv' | 'esportivo' | 'lata' | 'super' | 'luxo' }
export const CARROS: Carro[] = [
  { nome: 'Pedalex Barra-Dura', desc: 'Ônibus nunca mais. Suor sempre.', preco: 350, mes: 0, viagem: .5, cor: '#2f9e8f', tipo: 'bici' },
  { nome: 'Ronda Biz-Cate 125', desc: 'Corta o trânsito e o seu rosto no vento.', preco: 3800, mes: 90, viagem: .5, cor: '#d8433b', tipo: 'moto' },
  { nome: 'Fiasco Uninho 98', desc: 'Com escada no teto ele voa.', preco: 9500, mes: 180, viagem: .5, cor: '#e9e4d8', tipo: 'hatch' },
  { nome: 'Volts Golpe 1.6', desc: 'Ar-condicionado! Bluetooth! Um dono só, jura o vendedor!', preco: 32000, mes: 320, viagem: .5, cor: '#3d7fd1', tipo: 'hatch' },
  { nome: 'Toiúta Coroa XEi', desc: 'Carro de quem já tem plano de previdência.', preco: 78000, mes: 520, viagem: .5, cor: '#4b4f5c', tipo: 'sedan' },
  { nome: 'Thunder XQC', desc: '100% elétrico. Atualiza por Wi-Fi, às vezes no meio da rua.', preco: 165000, mes: 600, viagem: .5, cor: '#e8edf0', tipo: 'suv' },
  { nome: 'Ferrugem F-404', desc: 'Vai de 0 a 100 no trânsito parado. Dono não encontrado.', preco: 420000, mes: 1800, viagem: .5, cor: '#e02f2f', tipo: 'esportivo' },
  { nome: 'Thunder Marmita', desc: 'Picape elétrica à prova de bala e de bom gosto.', preco: 690000, mes: 2000, viagem: .5, cor: '#a9b0ba', tipo: 'lata' },
  { nome: 'Lamborguinho Furacatu', desc: 'O ronco dele tem CNPJ próprio.', preco: 1900000, mes: 5200, viagem: .5, cor: '#c6d02a', tipo: 'super' },
  { nome: 'Rolls-Rolha Fantasminha', desc: 'O guarda-chuva da porta custa um Uninho.', preco: 4200000, mes: 9000, viagem: .5, cor: '#33406e', tipo: 'luxo' },
];
export interface Cargo { nome: string; trilha: Trilha; salario: number; nivel: number; tarefas: number; prox?: CargoId; idade: [number, number] }
export const CARGOS: Record<CargoId, Cargo> = {
  ti_aprendiz: { nome: 'Jovem aprendiz de T.I.', trilha: 'ti', salario: 720, nivel: 1, tarefas: 1, prox: 'ti1', idade: [14, 23] }, ti_estagio: { nome: 'Estágio em suporte', trilha: 'ti', salario: 980, nivel: 1, tarefas: 1, prox: 'ti1', idade: [16, 99] },
  ti1: { nome: '‹Técnico|Técnica› de suporte', trilha: 'ti', salario: 1700, nivel: 1, tarefas: 2, prox: 'ti2', idade: [18, 99] }, ti2: { nome: 'Analista de suporte', trilha: 'ti', salario: 2700, nivel: 4, tarefas: 2, prox: 'infra', idade: [18, 99] },
  infra: { nome: 'Analista de infraestrutura', trilha: 'ti', salario: 4600, nivel: 8, tarefas: 2, prox: 'ti_coord', idade: [18, 99] }, ti_coord: { nome: 'Coordenação de T.I.', trilha: 'ti', salario: 7800, nivel: 13, tarefas: 2, idade: [18, 99] },
  dev_aprendiz: { nome: 'Jovem aprendiz de programação', trilha: 'dev', salario: 740, nivel: 1, tarefas: 1, prox: 'jr', idade: [14, 23] }, dev_estagio: { nome: 'Estágio em desenvolvimento', trilha: 'dev', salario: 1150, nivel: 1, tarefas: 1, prox: 'jr', idade: [16, 99] },
  exp: { nome: 'Dev em experiência', trilha: 'dev', salario: 1100, nivel: 1, tarefas: 2, idade: [18, 99] }, jr: { nome: 'Dev júnior', trilha: 'dev', salario: 1900, nivel: 1, tarefas: 2, prox: 'pl', idade: [18, 99] },
  pl: { nome: 'Dev pleno', trilha: 'dev', salario: 3400, nivel: 6, tarefas: 2, prox: 'sr', idade: [18, 99] }, sr: { nome: 'Dev sênior', trilha: 'dev', salario: 6200, nivel: 10, tarefas: 2, prox: 'lead', idade: [18, 99] }, lead: { nome: 'Tech lead', trilha: 'dev', salario: 9800, nivel: 15, tarefas: 2, idade: [18, 99] },
  padaria: { nome: 'Atendente da padaria', trilha: 'outro', salario: 1250, nivel: 1, tarefas: 1, idade: [16, 99] },
};
export const cargoDe = (s: State) => (s.emprego ? CARGOS[s.emprego.cargo] : null);
export const trilha = (s: State): Trilha | null => cargoDe(s)?.trilha ?? null;
/** Dias desde que você entrou no emprego atual. */
export const diasCasa = (s: State) => (s.emprego ? s.dia - s.emprego.desde + 1 : 0);
export const salario = (s: State) => (s.emprego ? Math.round(CARGOS[s.emprego.cargo].salario * (s.emprego.mult || 1) * (s.diplomas.includes('cc') ? 1.1 : 1) / 10) * 10 + (s.emprego.mais || 0) : 0);
/** Quatro meses de dez dias fazem um ano. */
export const ANO = 40;
export const anos = (s: State) => s.idade0 + Math.floor((s.dia - 1) / ANO);
export type ComecoId = 'estudante' | 'aprendiz_ti' | 'aprendiz_dev' | 'padaria' | 'estagio_ti' | 'estagio_dev' | 'facul' | 'ti' | 'dev' | 'freela';
export const COMECOS: Record<ComecoId, { nome: string; desc: string; efeito: string; idade: [number, number] }> = {
  estudante: { nome: 'Só estudar', desc: 'Escola de manhã, tarde livre para aprender a programar.', efeito: 'Mesada de R$ 120', idade: [14, 17] },
  aprendiz_ti: { nome: 'Jovem aprendiz de T.I.', desc: 'Meio período no suporte: cabo, senha e impressora.', efeito: 'R$ 720 por mês, 1 chamado por dia', idade: [14, 23] },
  aprendiz_dev: { nome: 'Jovem aprendiz de programação', desc: 'Meio período ajudando o time de dev.', efeito: 'R$ 740 por mês, 1 tarefa por dia', idade: [14, 23] },
  estagio_ti: { nome: 'Estágio em T.I.', desc: 'Estuda e atende quem esqueceu a senha.', efeito: 'R$ 980 por mês, 1 chamado por dia', idade: [16, 99] },
  estagio_dev: { nome: 'Estágio de dev', desc: 'Estuda e mexe no código que ninguém quer mexer.', efeito: 'R$ 1.150 por mês, 1 tarefa por dia', idade: [16, 99] },
  facul: { nome: '‹Calouro|Caloura› da faculdade', desc: 'Ciência da Computação na UFLH, a federal, à noite. Sem emprego ainda.', efeito: 'Curso de graça e R$ 900 guardados', idade: [17, 99] },
  ti: { nome: '‹Técnico|Técnica› de T.I.', desc: 'Suporte em tempo integral. Muita gente começa aqui.', efeito: 'R$ 1.700 por mês', idade: [18, 99] },
  dev: { nome: 'Dev em experiência', desc: 'Direto na programação, com 30 dias para provar que dá conta.', efeito: 'R$ 1.100 por mês, vaga no fim do teste', idade: [18, 99] },
  padaria: { nome: 'Balcão da padaria', desc: 'Trabalha com o seu Osmar e estuda código por fora.', efeito: 'R$ 1.250 por mês, meio período', idade: [16, 99] },
  freela: { nome: 'Por conta própria', desc: 'Sem chefe, sem salário e sem horário.', efeito: 'R$ 1.500 e 120 seguidores', idade: [18, 99] },
};
export type Tipo = 'site' | 'app' | 'jogo' | 'sistema' | 'ia';
export type Foco = 'visual' | 'tecnica' | 'diversao';
export type Monet = 'anuncios' | 'pago' | 'assinatura';
export const TIPOS: Record<Tipo, { nome: string; nivel: number; alvo: number; base: number; ramo: Ramo; foco: Foco; monet: Monet; bons: string[]; ruins: string[] }> = {
  site: { nome: 'Site', nivel: 1, alvo: 60, base: 90, ramo: 'front', foco: 'visual', monet: 'anuncios', bons: ['receitas', 'futebol', 'memes'], ruins: ['rpg', 'terror'] },
  app: { nome: 'App de celular', nivel: 2, alvo: 110, base: 190, ramo: 'front', foco: 'visual', monet: 'anuncios', bons: ['delivery', 'academia', 'namoro', 'pets'], ruins: ['terror', 'gestao'] },
  jogo: { nome: 'Jogo', nivel: 3, alvo: 160, base: 260, ramo: 'jogos', foco: 'diversao', monet: 'pago', bons: ['rpg', 'terror', 'futebol', 'pets'], ruins: ['financas', 'gestao'] },
  sistema: { nome: 'Sistema para empresas', nivel: 5, alvo: 200, base: 240, ramo: 'back', foco: 'tecnica', monet: 'assinatura', bons: ['gestao', 'financas', 'delivery'], ruins: ['memes', 'terror', 'rpg'] },
  ia: { nome: 'Assistente com IA', nivel: 9, alvo: 300, base: 620, ramo: 'seg', foco: 'tecnica', monet: 'assinatura', bons: ['estudos', 'financas', 'gestao', 'academia'], ruins: ['terror', 'futebol'] },
};
export const TEMAS: Record<string, string> = { receitas: 'Receitas', futebol: 'Futebol', memes: 'Memes', delivery: 'Delivery', academia: 'Academia', namoro: 'Namoro', pets: 'Pets', rpg: 'RPG', terror: 'Terror', financas: 'Finanças', gestao: 'Gestão de loja', estudos: 'Estudos' };
export const FOCOS: Record<Foco, string> = { visual: 'Visual caprichado', tecnica: 'Técnica sólida', diversao: 'Diversão' };
export const MONETS: Record<Monet, { nome: string; users: number; taxa: number }> = { anuncios: { nome: 'Grátis com anúncios', users: 1, taxa: .05 }, pago: { nome: 'Pago', users: .5, taxa: .14 }, assinatura: { nome: 'Assinatura', users: .32, taxa: .24 } };
export interface Produto { id: number; nome: string; tipo: Tipo; tema: string; foco: Foco; monet: Monet; prog: number; bugs: number; soma: number; sess: number; lancado: number; nota: number; usuarios: number; receita: number; upd: number; motivos: string[];
  /** DogHub: ossinhos, issues abertas (qual, dia) e README caprichado. */ oss?: number; iss?: [number, number][]; rd?: 1 }

export const MAX_PRODUTOS = 100;

/** Gente da rua, com história pronta. As pessoas que o jogador cria são 'amor' (saves antigos) e c0, c1, c2... */
export type PidRua = 'lia' | 'bia' | 'duda' | 'teo' | 'rafa' | 'malu' | 'breno';
export type Pid = PidRua | 'amor' | `c${number}`;
export interface Filho { nome: string; nasceu: number; look: Look }
/** a: assunto, f: imagem, p: pessoa que você conhece, com: quem saiu na foto, k: curtido, r: comentários. */
export interface Post { q: string; t: string; c: number; d: number; eu?: boolean; a?: 'vida' | 'humor' | 'comida' | 'esporte' | 'musica' | 'bichos' | 'moda' | 'cidade' | 'telinha' | 'viagem' | 'arte' | 'tech'; f?: string; p?: Pid; com?: Pid; k?: 1; r?: [string, string][] }
export const AJUDANTES: { id: string; nome: string; desc: string; mes: number; pts: number; bugs: number }[] = [
  { id: 'nina', nome: 'Nina', desc: 'Estagiária. Aprende rápido e pergunta mais rápido ainda.', mes: 900, pts: 6, bugs: 1 },
  { id: 'davi', nome: 'Davi', desc: 'Largou o emprego e trouxe a pipoca.', mes: 2400, pts: 12, bugs: 0 },
  { id: 'caio', nome: 'Caio', desc: 'Aceitou trabalhar com você. Vai reescrever tudo.', mes: 4500, pts: 22, bugs: 0 },
  { id: 'iris', nome: 'Íris', desc: 'Design. O cliente gosta mais do resultado: +0,5 na nota dele.', mes: 1900, pts: 9, bugs: 0 },
  { id: 'elias', nome: 'Elias', desc: 'Vendas. Traz mais clientes, e eles pagam 10% a mais.', mes: 2000, pts: 0, bugs: 0 },
  { id: 'sol', nome: 'Sol', desc: 'Suporte. Resolve um bug por noite nos seus produtos no ar.', mes: 1500, pts: 4, bugs: 0 },
];
const SEMANA = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];

export const semana = (d: number) => SEMANA[(d - 1) % 7];
export const util = (d: number) => (d - 1) % 7 < 5;
export const hora = (h: number) => { const m = Math.round(h * 60); return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
/** Duração por extenso: 6 horas, 5h45, 40 minutos. */
export const duracao = (h: number) => { const m = Math.max(0, Math.round(h * 60)), H = Math.floor(m / 60), r = m % 60; return !H ? `${r} ${r === 1 ? 'minuto' : 'minutos'}` : r ? `${H}h${String(r).padStart(2, '0')}` : `${H} ${H > 1 ? 'horas' : 'hora'}`; };
export const nivel = (s: State, r: Ramo) => NIVEL_XP.filter(n => s.xp[r] >= n).length;
/** Em dia de escola o despertador toca às seis: a aula começa às sete. */
export const acorda = (s: State, dia = s.dia) => (util(dia) && s.matriculas.some(m => m.id === 'medio') ? (s.defeito === 'noturno' ? 6.5 : 6) : s.defeito === 'noturno' ? 10 : 8);
export const reais = (n: number) => (n < 0 ? '-' : '') + 'R$ ' + Math.abs(Math.round(n)).toLocaleString('pt-BR');
const novoHoje = (): State['hoje'] => ({ foi: false, tickets: 0, cafes: 0, refeicoes: 0, gato: false, freela: false, projeto: 0, posts: 0, carinho: false, filhos: false, papo: [], aulas: [], vagas: [], jogou: 0 });
const lim = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
export const expPara = (n: number) => 110 + n * 85;
export const temPC = (s: State) => s.setup.pc;
export const idade = (s: State, f: Filho) => (s.dia - f.nasceu < 25 ? 'bebê' : s.dia - f.nasceu < 90 ? 'criança' : 'adolescente');

export interface Inicio { idade: number; comeco: ComecoId; casa: number; pet: Pet; familia: State['familia']; amor: Amor | null; namora: boolean; sexo?: Sexo; gente?: Amor[] }
export const REDEBOA = 'RedeBoa Suporte', NUVEMZINHA = 'Nuvemzinha';
export function novo(nome: string, look: Look, origem: Origem, defeito: Defeito, pontos: Record<Attr, number>, i: Inicio): State {
  const menor = i.idade < 18, c = i.comeco, vaga: Partial<Record<ComecoId, CargoId>> = { aprendiz_ti: 'ti_aprendiz', aprendiz_dev: 'dev_aprendiz', estagio_ti: 'ti_estagio', estagio_dev: 'dev_estagio', ti: 'ti1', dev: 'exp', padaria: 'padaria' }, cg = vaga[c];
  const s: State = {
    v: 2, sexo: i.sexo || 'm', socios: [], curriculos: [], convites: [], rede: { conexoes: 9, textos: 0, feed: [] }, nome: nome.trim() || 'Dev', look, origem, defeito, attr: { ...pontos }, dia: 1, h: 8, local: 'casa', idade0: i.idade, comeco: c, matriculas: [], diplomas: menor ? [] : ['medio'], familia: i.familia, pet: i.pet, amor: i.amor, jogos: [], recordes: {}, console: 0, pais: 'br',
    energia: 90, estresse: 15, grana: menor ? 180 : 700, desempenho: 30, nivel: 1, exp: 0, emprego: cg ? { empresa: { ti: REDEBOA, dev: NUVEMZINHA, outro: 'Padaria do Osmar' }[CARGOS[cg].trilha], cargo: cg, remoto: false, desde: 1 } : null,
    dev: null, produtos: [], ideias: 0, freelas: 0, equipe: [], empresa: '', setup: { pc: 0, celular: 0, teclado: 0, mouse: 0, monitor: 0, headset: 0, cadeira: 0, camera: 0 },
    casa: menor ? -1 : i.casa, carro: -1, carros: [], seguidores: 37, feed: [], publi: 0, afeto: {}, par: null, fase: 'solteiro', bebe: 0, bebeNome: '', filhos: [],
    xp: { front: 0, back: 0, jogos: 0, seg: 0 }, caio: 0, davi: 0, divida: 0, faltas: 0, faltasCiclo: 0, flags: {}, vistos: [], metas: [], armario: Object.values(look.veste || {}), ganho: 0, colapso: false, hoje: novoHoje(), dog: novoDog({ dia: 1 }),
  };
  if (menor) s.matriculas.push({ id: 'medio', feitas: 0, total: (18 - i.idade) * 12, soma: 0, provas: 0 });
  if (c === 'facul') { matricular(s, 'cc'); s.grana += 200; } if (c === 'estagio_ti' || c === 'estagio_dev') matricular(s, menor ? 'tecnico' : 'ads');
  if (c === 'freela') { s.grana = 1500; s.seguidores += 120; }
  if (s.amor) { s.afeto.amor = i.namora && !menor ? 55 : 14; if (i.namora && !menor) { s.par = 'amor'; s.fase = 'namoro'; } s.amor.forma = 1 + AMORDIAS(s.amor.curso) + (menor ? (18 - i.idade) * ANO : 0); }
  s.gente = (i.gente || []).map((g, k) => ({ ...g, id: `c${k}` as Pid })); s.zap = {}; s.yt = { vistos: {}, insc: [] };
  for (const g of s.gente) { const n = g.idade0 ?? i.idade; s.afeto[g.id!] = AFETO0[g.rel || 'amigo']; if (g.carreira < 0) g.forma = 1 + CURSOSAMOR[g.curso].dias + Math.max(0, 18 - n) * ANO; if (g.rel === 'namoro' && !s.par && podem(i.idade, n)) { s.par = g.id!; s.fase = 'namoro'; } }
  if (origem === 'autodidata') { s.attr.criatividade += 2; s.seguidores += 80; }
  if (origem === 'universidade') { s.attr.logica += 2; s.xp.back = 1; }
  if (origem === 'tecnico') { s.attr.foco++; s.attr.comunicacao++; s.grana += 400; }
  if (defeito === 'procrastinacao') s.attr.criatividade += 2;
  s.h = acorda(s); s.metas = METAS.filter(m => m.ok(s)).map(m => m.id); // o que já veio da história não conta como conquista
  return s;
}
/** Quanto vocês já se gostam no primeiro dia, conforme a relação escolhida. */
export type Rel = 'conhecido' | 'colega' | 'amigo' | 'melhor' | 'paquera' | 'namoro' | 'irmao' | 'primo' | 'rival';
export const AFETO0: Record<Rel, number> = { conhecido: 8, colega: 18, amigo: 35, melhor: 72, paquera: 40, namoro: 55, irmao: 60, primo: 40, rival: 3 };
/** Namoro só a partir dos 16. Com 16 ou 17, só entre pessoas de 16 ou 17. Adulto, só com adulto. */
export const podem = (a: number, b: number) => a >= 16 && b >= 16 && (a < 18) === (b < 18);
const AMORDIAS = (c: string) => CURSOSAMOR[c].dias;
// Estudos
export const matriculado = (s: State, ...t: Curso['tipo'][]) => s.matriculas.filter(m => t.includes(CURSOS[m.id].tipo));
export function matricular(s: State, id: CursoId) { s.matriculas.push({ id, feitas: 0, total: CURSOS[id].aulas, soma: 0, provas: 0 }); }
/** O que falta para poder entrar em um curso. */
export function faltaCurso(s: State, id: CursoId): string[] {
  const c = CURSOS[id], f: string[] = [], n = anos(s); if (s.diplomas.includes(id)) return ['você já concluiu']; if (s.matriculas.some(m => m.id === id)) return ['você já está cursando'];
  if (id === 'medio') f.push('só na idade escolar'); if (n < c.idade) f.push(`${c.idade} anos`); if (c.medio && !s.diplomas.includes('medio')) f.push('terminar o ensino médio');
  if (c.tipo === 'faculdade' && (matriculado(s, 'faculdade').length || s.diplomas.some(d => CURSOS[d as CursoId]?.tipo === 'faculdade'))) f.push('uma faculdade por vez'); if (c.tipo === 'curso' && matriculado(s, 'curso').length) f.push('terminar o curso atual'); if (s.grana < c.mes) f.push(reais(c.mes)); return f;
}
/** A próxima aula é prova? A cada cinco aulas, e sempre na última. */
export const temProva = (m: Matricula) => m.feitas + 1 === m.total || (m.feitas + 1) % 5 === 0;
export const ENTRADA = 7, RECREIO = 9.5;
export type JeitoAula = 'atento' | 'dormir' | 'codar' | 'prova';
export function assistir(s: State, m: Matricula, jeito: JeitoAula, stars = 2): { c: Chip[]; formou: boolean } {
  const C = CURSOS[m.id], online = C.turno === 'online'; const tarde = C.tipo === 'escola' && s.h > 7.5; if (C.tipo === 'escola') s.h = Math.max(ENTRADA, s.h) + 2.5; else s.h += online ? 2 : 3; s.hoje.aulas.push(m.id); const passou = jeito !== 'prova' || stars > 0, conta = jeito === 'atento' || (jeito === 'prova' && passou) || (jeito === 'codar' && m.feitas % 2 === 0);
  if (conta) m.feitas++; if (jeito === 'prova') { m.soma += stars; m.provas++; }
  const d: Delta = jeito === 'dormir' ? { energia: 12, estresse: -5 } : jeito === 'codar' ? { projeto: 5, exp: 8, energia: -8 } : { exp: 12 + (jeito === 'prova' ? stars * 8 : 0), energia: online ? -9 : -8, estresse: jeito === 'prova' ? 6 - stars * 2 : 2 };
  if (C.ramo && conta && m.feitas % 4 === 0) d[C.ramo] = 1; if (m.id === 'ingles' && conta && m.feitas % 6 === 0) d.comunicacao = 1;
  const c = aplica(s, d); if (tarde) c.push(...aplica(s, { estresse: 3 }), { t: 'Entrou na segunda aula', bom: false }); c.unshift({ t: conta ? `Aula ${m.feitas} de ${m.total}` : jeito === 'prova' ? 'Ficou de recuperação' : 'Aula perdida', bom: conta });
  const formou = m.feitas >= m.total; if (formou) { s.matriculas = s.matriculas.filter(x => x !== m); s.diplomas.push(m.id); c.push(...aplica(s, { exp: 60 + m.total * 4, estresse: -15, logica: m.id === 'cc' ? 1 : 0 })); } return { c, formou };
}
/** Dá para ir à aula presencial agora? Escola de manhã, faculdade à noite. */
export const aulaAgora = (s: State) => s.matriculas.find(m => { const t = CURSOS[m.id].turno; return util(s.dia) && !s.hoje.aulas.includes(m.id) && (t === 'manhã' ? s.h <= 9 : t === 'noite' ? s.h >= 14 && s.h <= 20.5 : false); });
// Vagas
/** Por onde a vaga chegou. */
export type Via = 'vagou' | 'linkedout' | 'porta' | 'recrutador' | 'indicacao';
export interface Curriculo { v: Vaga; dia: number; volta: number; via: Via; chance: number }
/** Entrevista marcada. Quem vem por indicação pula a conversa com o RH. */
export interface Convite { v: Vaga; ate: number; via: Via; pula?: boolean; por?: string }
export interface Vaga { id: string; empresa: string; cargo: CargoId; remoto: boolean; pais: string; dolar: boolean; mult: number }
export const EMPRESAS: Record<Trilha, string[]> = { ti: ['RedeBoa Suporte', 'Hospital Santa Tecla', 'Banco Itaúba', 'Mercado Livrinho', 'Colégio Dona Cida'], dev: ['Nuvemzinha', 'Órbita', 'iFome', 'Nubanco Roxinho', 'Mercado Livrinho', 'Vapor Games', 'Thunder Motors'], outro: ['Padaria do Osmar'] };
export const GRINGAS = ['WeMelon', 'Gúgou', 'Macrossófite', 'Netflúcia', 'Spotifoi', 'Thunder Motors'];
const PAIS: Record<string, string> = { pt: 'Portugal', ca: 'Canadá', de: 'Alemanha' };
export const nomePais = (p: string) => PAIS[p] || 'Brasil';
/** Doze vagas que mudam a cada três dias, sempre com alguma ao seu alcance. */
export function vagasDoDia(s: State): Vaga[] {
  const lote = Math.floor(s.dia / 3), rnd = (n: number) => { const x = Math.sin(lote * 91.7 + n * 37.3) * 43758.5; return x - Math.floor(x); }, aqui = s.pais || 'br', out: Vaga[] = [], fora = aqui !== 'br';
  const ordem: CargoId[] = ['ti_aprendiz', 'dev_aprendiz', 'ti_estagio', 'dev_estagio', 'padaria', 'ti1', 'jr', 'ti2', 'pl', 'infra', 'sr', 'ti_coord', 'lead'], n = anos(s);
  ordem.forEach((c, i) => { const C = CARGOS[c]; if (n > C.idade[1] || (fora && C.idade[0] < 18) || C.nivel > s.nivel + 4 || C.nivel < s.nivel - 9) return; const E = EMPRESAS[C.trilha]; if (n >= 24 && s.diplomas.length > 1 && /aprendiz|padaria/.test(c)) return; out.push({ id: c + lote, empresa: fora ? GRINGAS[Math.floor(rnd(i) * GRINGAS.length)] : E[Math.floor(rnd(i) * E.length)], cargo: c, remoto: C.nivel >= 4 && rnd(i + 20) > .45, pais: aqui, dolar: false, mult: (fora ? 2.7 : 1) * (.95 + Math.round(rnd(i + 40) * 6) * .05) }); });
  const nivelCerto = (t: Trilha): CargoId => (Object.entries(CARGOS) as [CargoId, Cargo][]).filter(([, c]) => c.trilha === t && c.nivel <= Math.max(4, s.nivel) && c.idade[0] >= 18 && c.nome !== CARGOS.exp.nome).sort((a, b) => b[1].nivel - a[1].nivel)[0][0];
  if (!fora) { const t: Trilha = trilha(s) === 'ti' ? 'ti' : 'dev'; out.push({ id: 'd' + lote, empresa: GRINGAS[Math.floor(rnd(60) * 6)], cargo: nivelCerto('dev'), remoto: true, pais: 'br', dolar: true, mult: 2.4 }); const ps = ['pt', 'ca', 'de'], a = Math.floor(rnd(70) * 3); for (const k of [0, 1]) { const p = ps[(a + k) % 3]; out.push({ id: p + lote, empresa: GRINGAS[Math.floor(rnd(80 + k) * 6)], cargo: nivelCerto(k ? (t === 'ti' ? 'dev' : 'ti') : t), remoto: false, pais: p, dolar: true, mult: p === 'pt' ? 2.2 : 2.9 }); } }
  return out;
}
/** Requisitos que ainda faltam. Lista vazia quer dizer que dá para se candidatar. */
export function faltaVaga(s: State, v: Vaga): string[] {
  const C = CARGOS[v.cargo], f: string[] = [], n = anos(s), dip = s.diplomas.some(d => DIPLOMAS.includes(d)), livros = Object.values(s.xp).reduce((a, b) => a + b, 0);
  if (n < C.idade[0]) f.push(`${C.idade[0]} anos`); if (n > C.idade[1]) f.push(`até ${C.idade[1]} anos`); if (s.nivel < C.nivel) f.push(`nível ${C.nivel}`);
  if (/aprendiz/.test(v.cargo) && !s.diplomas.includes('medio') && !s.matriculas.length) f.push('estar estudando');
  if (/estagio/.test(v.cargo) && !s.matriculas.some(m => m.id !== 'ingles')) f.push('estar matriculado em um curso'); if (C.idade[0] >= 18 && !s.diplomas.includes('medio')) f.push('ensino médio');
  if (v.cargo === 'dev_aprendiz' && livros < 2) f.push('2 aulas no YouTuto'); if (v.cargo === 'jr' && !dip && !s.produtos.length && livros < 4) f.push('diploma, 1 projeto publicado ou 4 aulas no YouTuto'); if (v.cargo === 'infra' && !dip && !s.diplomas.includes('nuvem') && s.nivel < 11) f.push('diploma ou certificação em nuvem');
  if (v.dolar && v.pais !== 'pt' && !s.diplomas.includes('ingles')) f.push('inglês'); if (v.dolar && s.nivel < 5) f.push('nível 5'); if (v.dolar && n < 18) f.push('18 anos'); return [...new Set(f)];
}
export const pagaVaga = (s: State, v: Vaga) => Math.round(CARGOS[v.cargo].salario * v.mult * (s.diplomas.includes('cc') ? 1.1 : 1) / 10) * 10;
export function contratar(s: State, v: Vaga): Linha[] {
  const l: Linha[] = [], antes = trilha(s); s.emprego = { empresa: v.empresa, cargo: v.cargo, remoto: v.remoto, desde: s.dia + 1, mult: v.mult, dolar: v.dolar, ...(v.remoto ? { nd: s.dia + 1 } : {}) }; s.desempenho = 40; s.faltasCiclo = 0; s.hoje.foi = true; if (antes === 'ti' && CARGOS[v.cargo].trilha === 'dev') s.flags.migrou = 1; s.flags.empregos = (s.flags.empregos || 0) + 1;
  if (v.pais !== (s.pais || 'br')) l.push(...mudarPais(s, v.pais)); return l;
}
export function mudarPais(s: State, p: string): Linha[] {
  const l: Linha[] = []; s.pais = p; s.local = 'casa'; s.curriculos = []; s.convites = []; if (p !== 'br') s.flags.morouFora = 1;
  if (s.carro >= 0) { const v = revenda(s); s.carros = s.carros.filter(c => c !== s.carro); s.carro = -1; s.grana += v; l.push({ t: `Você vendeu o seu veículo por ${reais(v)}.`, bom: true }); }
  if (s.casa < 0 && p !== 'br') { s.casa = 0; l.push({ t: 'Você saiu da casa dos pais. A mala foi com três potes de feijão.', bom: true }); }
  if (s.par && s.fase === 'namoro') { s.afeto[s.par] = Math.max(20, (s.afeto[s.par] || 0) - 15); l.push({ t: 'O namoro agora é à distância. Ligue sempre, pelo app Contatos.', bom: false }); } else if (s.par) l.push({ t: 'Seu amor e a família embarcaram junto.', bom: true }); l.push({ t: `${s.pet.nome} viajou na cabine e roubou o lanche.`, bom: true }); return l;
}

const NOMES: Record<string, string> = { energia: 'energia', estresse: 'estresse', desempenho: 'desempenho', exp: 'XP', seguidores: 'seguidores', caio: 'respeito do Caio', davi: 'amizade com Davi' };
export interface Chip { t: string; bom: boolean }
/** Aplica a mudança com limites e devolve o que mudou de verdade, para mostrar na tela. */
export function aplica(s: State, d: Delta): Chip[] {
  const out: Chip[] = [];
  const poe = (m: number, nome: string, inverso = false) => { if (m) out.push({ t: `${m > 0 ? '+' : '-'}${Math.abs(m).toLocaleString('pt-BR')}${nome}`, bom: inverso ? m < 0 : m > 0 }); };
  for (const [k, v0] of Object.entries(d) as [string, number][]) {
    const v = Math.round(v0); if (!v) continue;
    if (k in s.attr) { const a = k as Attr, x = s.attr[a]; s.attr[a] = lim(x + v, 0, 10); poe(s.attr[a] - x, ' ' + ATTRS[a][0].toLowerCase()); }
    else if (k in s.xp) { const r = k as Ramo, x = s.xp[r]; s.xp[r] = lim(x + v, 0, 9); poe(s.xp[r] - x, ' estudo de ' + RAMOS[r].nome); }
    else if (k === 'projeto') { if (s.dev) { const x = s.dev.prog; s.dev.prog = lim(x + v, 0, TIPOS[s.dev.tipo].alvo); poe(Math.round((s.dev.prog - x) / TIPOS[s.dev.tipo].alvo * 100), '% projeto'); } }
    else if (k === 'bugs') { const p = s.dev || s.produtos[s.produtos.length - 1]; if (p) { const x = p.bugs; p.bugs = Math.max(0, x + v); poe(p.bugs - x, Math.abs(p.bugs - x) === 1 ? ' bug' : ' bugs', true); } }
    else if (k === 'grana') { s.grana += v; if (v > 0) s.ganho += v; out.push({ t: (v > 0 ? '+' : '-') + reais(Math.abs(v)), bom: v > 0 }); }
    else if (k === 'exp') { s.exp += v; poe(v, ' XP'); while (s.exp >= expPara(s.nivel) && s.nivel < 30) { s.exp -= expPara(s.nivel); s.nivel++; s.flags.subiu = (s.flags.subiu || 0) + 1; } }
    else { const q = k as 'energia', x = s[q]; s[q] = lim(x + v, 0, ['seguidores', 'caio', 'davi'].includes(k) ? Infinity : 100); poe(s[q] - x, ' ' + NOMES[k], k === 'estresse'); }
  }
  if (s.estresse >= 100) s.colapso = true;
  return out;
}
const erro = (s: State, stars: number, n: number) => (stars === 0 ? n * (s.defeito === 'impostor' ? 2 : 1) : 0);
const gasto = (s: State, n: number) => -Math.max(4, n - s.setup.cadeira * 1.5);
const tensao = (s: State, n: number) => Math.max(0, n - s.setup.headset);

/** O que uma sessão de projeto cansa. */
export const gastoProjeto = (s: State, stars: number): Delta => ({ energia: gasto(s, 12), estresse: tensao(s, 3) + erro(s, stars, 4) });
export const tarefas = (s: State) => cargoDe(s)?.tarefas ?? 0;
export const duraTicket = (s: State) => (nivel(s, 'back') >= 3 ? 2 : 3);
export function trabalhar(s: State, stars: number) {
  s.h += duraTicket(s); s.hoje.tickets++; s.hoje.foi = true; if (trilha(s) === 'dev' && stars) commitar(s, stars);
  return aplica(s, { desempenho: [-2, 0, 1, 2][stars] + (stars === 3 && nivel(s, 'back') >= 1 ? 1 : 0) + (tarefas(s) === 1 && stars ? 1 : 0), exp: 8 + stars * 6, energia: gasto(s, 13), estresse: tensao(s, 4) + erro(s, stars, 5) });
}
export function pedirPromocao(s: State): { ok: boolean; t: string } {
  const e = s.emprego!, prox = CARGOS[e.cargo].prox ? CARGOS[CARGOS[e.cargo].prox!] : null;
  if (e.cargo === 'exp') return { ok: false, t: 'Primeiro termina a experiência, no trigésimo dia. Depois a gente conversa.' };
  if (!prox) return { ok: false, t: 'Acima de você só tem a diretoria. E ela não sabe ligar o computador.' };
  if (anos(s) < prox.idade[0]) return { ok: false, t: `Quando você fizer ${prox.idade[0]} anos, a gente efetiva. Por enquanto, estuda e não deixa a escola de lado.` };
  if (prox.idade[0] >= 18 && !s.diplomas.includes('medio')) return { ok: false, t: 'Termina o ensino médio primeiro. A vaga espera, prometo.' };
  if (s.nivel < prox.nivel) return { ok: false, t: `Para ${prox.nome} eu preciso de alguém no nível ${prox.nivel}. Você está no ${s.nivel}. Falta pouco, continua.` };
  const min = CARGOS[e.cargo].tarefas === 1 ? 70 : 85; if (s.desempenho < min) return { ok: false, t: `Seu desempenho está em ${s.desempenho}. Com ${min} eu consigo defender você na diretoria.` };
  e.cargo = CARGOS[e.cargo].prox!; s.desempenho = 45;
  return { ok: true, t: `Aprovado! Seu novo cargo é ${prox.nome}, com salário de ${reais(salario(s))}. A régua sobe junto, viu?` };
}
export function criarProduto(s: State, nome: string, tipo: Tipo, tema: string, foco: Foco, monet: Monet) {
  s.dev = { id: ++s.ideias, nome: nome.trim() || TEMAS[tema] + ' ' + s.ideias, tipo, tema, foco, monet, prog: 0, bugs: 0, soma: 0, sess: 0, lancado: 0, nota: 0, usuarios: 0, receita: 0, upd: 0, motivos: [] };
}
export const multProjeto = (s: State) => 1 + (s.local === 'sede' ? .2 : 0) + s.setup.pc * .15 + s.setup.teclado * .05 + (nivel(s, 'front') >= 1 ? .15 : 0) + (nivel(s, 'jogos') >= 3 ? .25 : 0) + (s.h >= 22 ? .25 : 0) + (s.defeito === 'noturno' && s.h >= 20 ? .25 : 0);
export const duraProjeto = (s: State) => 2 + (s.defeito === 'procrastinacao' && !s.hoje.projeto ? 1 : 0);
export function programar(s: State, stars: number) {
  const noite = s.h >= 22, p = s.dev!, m = multProjeto(s), travou = s.setup.pc === 0 && Math.random() < .2;
  s.h += duraProjeto(s) + (travou ? .5 : 0); s.hoje.projeto++; p.soma += stars; p.sess++; commitar(s, 1 + stars);
  const bugs = Math.max(0, (stars === 3 ? 0 : stars === 2 ? 1 : 2) + (noite ? 2 : 0) - (nivel(s, 'back') >= 2 ? 1 : 0));
  const c = aplica(s, { projeto: (6 + stars * 4 + s.attr.criatividade * .8) * m, bugs, exp: 10 + stars * 5, energia: gasto(s, 12), estresse: (nivel(s, 'jogos') >= 2 ? -3 : tensao(s, 3)) + erro(s, stars, 4) });
  if (travou) c.push({ t: 'O notebook travou: +30 min', bom: false }); return c;
}
export function corrigir(s: State, p: Produto, stars: number) {
  s.h += 2; commitar(s, 1 + stars); const x = p.bugs; p.bugs = Math.max(0, x - (1 + stars) * (nivel(s, 'seg') >= 2 ? 2 : 1));
  const c = aplica(s, { exp: 8 + stars * 3, energia: gasto(s, 10), estresse: tensao(s, 2) + erro(s, stars, 4) });
  if (p.bugs - x) c.unshift({ t: `${p.bugs - x} bugs em ${p.nome}`, bom: true });
  return c;
}
/** Nota da publicação, com os motivos escritos: o jogador sempre sabe por que foi bem ou mal. */
export function avaliar(s: State, p: Produto) {
  const T = TIPOS[p.tipo], m: string[] = [], media = p.sess ? p.soma / p.sess : 1.5; let n = 2 + media * .8;
  m.push(media >= 2.3 ? '+ Código muito bem feito' : media >= 1.4 ? '+ Código honesto' : '- Feito às pressas, dá para sentir');
  const lv = nivel(s, T.ramo); n += lv * .6; m.push(lv >= 2 ? `+ Você domina ${RAMOS[T.ramo].nome}` : `- Falta estudar ${RAMOS[T.ramo].nome}`);
  n += (s.attr.criatividade + s.attr.logica) * .07 + s.setup.pc * .12;
  if (T.bons.includes(p.tema)) { n += 1; m.push(`+ ${TEMAS[p.tema]} combina demais com ${T.nome.toLowerCase()}`); } else if (T.ruins.includes(p.tema)) { n -= 1.2; m.push(`- ${TEMAS[p.tema]} não combina com ${T.nome.toLowerCase()}`); }
  if (T.foco === p.foco) { n += .6; m.push(`+ ${FOCOS[p.foco]} era o que o público queria`); } else m.push(`- O público esperava ${FOCOS[T.foco].toLowerCase()}`);
  const rep = s.produtos.filter(q => q.tipo === p.tipo && q.tema === p.tema && s.dia - q.lancado < 60).length; if (rep) { n -= Math.min(2, rep) * .7; m.push('- Você já fez um parecido, o público quer novidade'); }
  if (p.bugs) { n -= p.bugs * .15; m.push(`- ${p.bugs} ${p.bugs === 1 ? 'bug chegou' : 'bugs chegaram'} ao público`); }
  if (T.monet !== p.monet) m.push(`- ${MONETS[T.monet].nome} renderia mais neste tipo`);
  return { nota: Math.round(lim(n, 1, 10) * 10) / 10, motivos: m };
}
export const rendaDia = (p: Produto) => p.usuarios * MONETS[p.monet].taxa * (TIPOS[p.tipo].monet === p.monet ? 1.4 : 1);
export const temSocio = (s: State, ef: EfSocio) => !!s.socios?.some(x => x.ef === ef);
export function lancar(s: State, stars: number) {
  const p = s.dev!; s.h += 2; p.bugs += 3 - stars; Object.assign(p, avaliar(s, p)); if (temSocio(s, 'produto')) p.nota = Math.min(10, Math.round((p.nota + .5) * 10) / 10); p.lancado = p.upd = s.dia; commitar(s, 2);
  p.usuarios = Math.round(TIPOS[p.tipo].base * (p.nota / 5) ** 2.4 * MONETS[p.monet].users * (1 + Math.sqrt(s.seguidores) / 70) + s.seguidores * .01); if (temSocio(s, 'publico')) p.usuarios = Math.round(p.usuarios * 1.2);
  const rep = assina(s, p); p.oss = Math.round(p.usuarios * .02 * (p.nota / 5) ** 2 + s.seguidores * .002); s.produtos.push(p); s.dev = null;
  const c = aplica(s, { exp: p.nota * 18, seguidores: p.nota * p.nota * .6 * (1 + Math.sqrt(s.seguidores) / 60), energia: -8, estresse: p.nota >= 6 ? -8 : 4 });
  if (rep) c.unshift(rep); c.unshift({ t: `+${p.usuarios.toLocaleString('pt-BR')} usuários`, bom: true });
  return { p, c };
}
export function atualizar(s: State, p: Produto, stars: number) {
  s.h += 2; commitar(s, 1 + stars); p.upd = s.dia; p.nota = Math.round(Math.min(10, p.nota + stars * .08) * 10) / 10; p.bugs += Math.max(0, 2 - stars);
  const g = Math.round(p.usuarios * (.02 + stars * .02) + 8); p.usuarios += g;
  const c = aplica(s, { exp: 10 + stars * 4, energia: gasto(s, 11), estresse: tensao(s, 3) + erro(s, stars, 4) });
  c.unshift({ t: `+${g.toLocaleString('pt-BR')} usuários`, bom: true }); return c;
}
export function freela(s: State, stars: number) {
  s.h += 3; s.hoje.freela = true; if (stars) { s.freelas++; commitar(s, 1); }
  const paga = (stars ? 110 + stars * 50 + s.attr.comunicacao * 12 + (nivel(s, 'front') >= 2 ? 80 : 0) : 60) * (1 + (s.nivel - 1) * .12);
  return aplica(s, { grana: paga, exp: 8 + stars * 5, energia: gasto(s, 14), estresse: tensao(s, 6) + erro(s, stars, 5) });
}
export function estudar(s: State, r: Ramo): { chips: Chip[]; perk?: [string, string] } {
  const antes = nivel(s, r); s.h += 2; s.flags.estudos = (s.flags.estudos || 0) + 1;
  const bonus = s.defeito === 'impostor' && s.flags.estudos % 2 === 0 ? 1 : 0;
  const chips = aplica(s, { [r]: 1 + bonus, exp: 14, energia: gasto(s, 10), estresse: 2 });
  const dep = nivel(s, r);
  if (dep > antes) { chips.push(...aplica(s, { [{ front: 'criatividade', back: 'logica', jogos: 'criatividade', seg: 'foco' }[r]]: 1 })); return { chips, perk: RAMOS[r].perks[dep - 1] }; }
  return { chips };
}
export function cafe(s: State) { const n = s.hoje.cafes++; s.h += .5; return aplica(s, { energia: Math.max(3, 14 - n * 5) * (s.defeito === 'cafe' ? 2 : 1), estresse: n * 3 }); }
export function comer(s: State, delivery: boolean) { s.hoje.refeicoes++; s.h += delivery ? .5 : 1; return aplica(s, delivery ? { grana: -32, energia: 20, estresse: -4 } : { grana: s.casa < 0 && s.local === 'casa' ? 0 : -12, energia: 18 }); }
/** Sem videogame, a TV distrai pouco. Com videogame, jogar bem relaxa mais. */
export function relaxar(s: State, stars = 0) { const v = s.console; s.h += v ? 1.5 : 1; s.hoje.jogou++; const cansa = s.hoje.jogou > 2 ? .4 : 1; return aplica(s, { estresse: -(v ? 8 + v * 2 + stars * 3 + Math.max(0, s.casa) : 5) * cansa, energia: -2, criatividade: stars === 3 && Math.random() < .12 ? 1 : 0 }); }
export function cochilar(s: State) { s.h += 2; return aplica(s, { energia: 18, estresse: -2 }); }
export function gato(s: State) { s.hoje.gato = true; s.h += .5; return aplica(s, { estresse: -5 }); }
export const viagem = (s: State) => (s.carro >= 0 ? CARROS[s.carro].viagem : 1);
export function deslocar(s: State, para: State['local']) { s.h += viagem(s); s.local = para;  return aplica(s, { energia: s.carro > 0 ? -1 : -4 }); }
export const revenda = (s: State) => Math.round((s.carro >= 0 ? CARROS[s.carro].preco : 0) * .6);

/** Saves das versões anteriores continuam abrindo: o que não existia ganha um valor que combina com aquela vida. */
export function atualizaSave(s: State): State {
  s.armario ??= []; s.look.veste ??= {};
  if (s.idade0 === undefined) {
    s.idade0 = 22; s.comeco = 'dev'; s.matriculas = []; s.diplomas = ['medio']; s.pet = { tipo: 'gato', nome: 'Null', cor: 0 }; s.amor = null; s.jogos = ['boleto']; s.recordes = {}; s.console = 1; s.pais = 'br'; s.setup.celular = 1; if (s.setup.pc >= 3) s.setup.pc++;
    s.familia = { mae: { pele: s.look.pele, cabelo: 3, cor: 1, camisa: 5, oculos: true, cilios: true, corpo: 1 }, pai: { pele: s.look.pele, cabelo: 20, cor: 5, camisa: 2, oculos: false, barba: 2, corpo: 2 } };
    if (s.emprego && typeof s.emprego.cargo === 'number') { s.emprego.cargo = (['exp', 'jr', 'pl', 'sr', 'lead'] as const)[s.emprego.cargo as unknown as number] || 'jr'; if (s.emprego.remoto) s.emprego.mais = 1500; }
  }
  if (!s.sexo) { s.sexo = s.look.cilios && !s.look.barba ? 'f' : 'm'; s.flags.perguntaSexo = 1; for (const p of Object.keys(s.afeto)) s.flags['abre_' + p] = 1; }
  s.curriculos ??= []; s.convites ??= []; s.rede ??= { conexoes: Math.min(150, 9 + s.dia), textos: 0, feed: [] };
  s.gente ??= []; s.zap ??= {}; s.yt ??= { vistos: {}, insc: [] }; s.familia.tmae ??= 'hospital'; s.familia.tpai ??= 'onibus'; if (s.amor) { s.amor.idade0 ??= s.idade0; s.amor.rel ??= s.par === 'amor' ? 'namoro' : 'amigo'; } if (s.local === 'passeio' && !s.passeio) s.local = 'casa';
  s.uni ??= s.local === 'escola' && s.h >= 14; s.socios ??= []; s.hoje.aulas ??= []; s.hoje.vagas ??= []; s.hoje.jogou ??= 0; adotar(s); adotaFirma(s); return s;
}
/** Estilo aumenta o alcance dos posts e o valor das publis: +1% por ponto, até 60%. */
export const bonusEstilo = (s: State) => Math.min(.6, pontosEstilo(s.look.veste) * .01);
export function comprarRoupa(s: State, id: string): Chip[] { const k = ITENS[id]; s.armario.push(id); s.look.veste = { ...s.look.veste, [k.slot]: id }; return [...aplica(s, { grana: -k.preco, estresse: -4, exp: 5 + k.est * 2 }), { t: k.nome, bom: true }]; }
/** Com fama, as marcas mandam presente: uma peça que o jogador ainda não tem. */
export function recebido(s: State): string | null {
  if (s.seguidores < 5000 || s.dia - (s.flags.recebido || 0) < 12) return null;
  const l = Object.keys(ITENS).filter(k => !s.armario.includes(k) && ITENS[k].fama >= 0 && ITENS[k].fama <= s.seguidores && ITENS[k].preco <= 300 + s.seguidores * .08); if (!l.length) return null;
  s.flags.recebido = s.dia; const id = l[Math.floor(Math.random() * l.length)]; s.armario.push(id); return id;
}
// Rede social
export type PostTipo = 'meme' | 'tutorial' | 'projeto' | 'polemica' | 'foto' | 'look' | 'bicho' | 'comida' | 'desabafo' | 'momento' | 'livre';
export function postar(s: State, k: PostTipo, rnd = Math.random): { ganho: number; viral: boolean; c: Chip[] } {
  s.hoje.posts++; s.h += .5; const base = 4 + Math.sqrt(s.seguidores) * .55, cam = 1 + s.setup.camera * .25 + s.setup.celular * .1 + bonusEstilo(s);
  let g = base * cam * (.5 + rnd());
  if (k === 'tutorial') g *= .8 + s.nivel * .06; if (k === 'projeto') g *= .7;
  if (k === 'foto') g *= s.passeio ? 1.3 : .9; if (k === 'look') g *= .7 + Math.min(.8, pontosEstilo(s.look.veste) * .025); if (k === 'bicho') g = base * cam * (.8 + rnd() * .4); if (k === 'desabafo') g *= .5; if (k === 'momento') g *= 1.35;
  if (k === 'polemica') g *= rnd() < .5 ? 3 : -1.5;
  const viral = rnd() < .05 + s.setup.camera * .015; if (viral) g = Math.abs(g) * 8;
  if (k === 'projeto') { const p = s.produtos[s.produtos.length - 1]; if (p) p.usuarios += Math.round(5 + Math.sqrt(s.seguidores) * .6 * (viral ? 5 : 1)); }
  const c = aplica(s, { seguidores: g, exp: k === 'tutorial' ? 10 : 4, estresse: k === 'polemica' ? 7 : k === 'desabafo' ? -7 : k === 'meme' || k === 'bicho' ? -3 : k === 'foto' || k === 'livre' ? -2 : 0, energia: k === 'tutorial' ? -5 : -1 });
  return { ganho: Math.round(g), viral, c };
}
export const postsPorDia = (s: State) => (s.setup.celular >= 3 ? 4 : 3);
export const valorPubli = (s: State) => Math.round(Math.min(12000, (80 + s.seguidores * .12) * (1 + bonusEstilo(s))) / 10) * 10;

export interface Linha { t: string; bom: boolean }
export const contasMes = (s: State): [string, number][] => {
  const vida = (s.pais || 'br') === 'br' ? 1 : 2, c: [string, number][] = [s.casa < 0 ? ['Ajuda em casa', anos(s) >= 18 ? 250 : 0] : [vida > 1 ? 'Moradia no exterior' : s.casa ? 'Prestação da casa' : 'Aluguel', CASAS[s.casa].mes * vida]]; if (!c[0][1]) c.pop();
  for (const m of s.matriculas) if (CURSOS[m.id].mes) c.push(['Mensalidade: ' + CURSOS[m.id].nome, CURSOS[m.id].mes]);
  if (s.carro >= 0 && CARROS[s.carro].mes) c.push(['Seguro e gasolina', CARROS[s.carro].mes]);
  if (s.filhos.length) c.push(['Filhos', s.filhos.length * 380]);
  for (const e of s.equipe) { const a = AJUDANTES.find(a => a.id === e)!; c.push(['Salário: ' + a.nome, a.mes]); }
  c.push(...custoFirma(s)); return c;
};
/** Fecha o dia: sono, contas, usuários, família, e abre o próximo. */
export function dormir(s: State): Linha[] {
  const l: Linha[] = [], horas = Math.min(10, acorda(s, s.dia + 1) + 24 - s.h), n = (x: number) => Math.round(x).toLocaleString('pt-BR');
  const d: Delta = { energia: horas * 11, estresse: horas >= 7 ? -8 : horas >= 5 ? 0 : 8 };
  if (nivel(s, 'seg') >= 3) d.estresse! -= 4; if (temSocio(s, 'cuidado')) d.estresse! -= 4;
  const k = carreiraDe(s); if (s.fase === 'juntos' || s.fase === 'casados') { d.estresse! -= k?.efeito === 'estresse' ? 7 : 3; if (k?.efeito === 'energia') d.energia! += 10; if (k?.efeito === 'seguidores') d.seguidores = 6 + Math.sqrt(s.seguidores) * .5; }
  l.push({ t: `Você dormiu ${duracao(horas)}.`, bom: horas >= 7 });
  if (!s.hoje.refeicoes) { d.energia! -= 15; l.push({ t: 'Foi dormir sem comer nada. Acordou sem força.', bom: false }); }
  if (s.defeito === 'cafe' && !s.hoje.cafes) { d.estresse! += 8; l.push({ t: 'Um dia inteiro sem café. A cabeça lateja.', bom: false }); }
  if (s.emprego && util(s.dia) && !s.hoje.foi && s.emprego.desde <= s.dia) { d.desempenho = -6; s.faltas++; s.faltasCiclo++; l.push({ t: 'Você faltou ao trabalho. Notaram.', bom: false }); }
  if (s.matriculas.some(m => m.id === 'medio') && util(s.dia) && !s.hoje.aulas.includes('medio')) { d.estresse! += 3; l.push({ t: 'Você matou aula. A escola ligou para os seus pais.', bom: false }); }
  if (s.par && !s.hoje.carinho) { s.afeto[s.par] = Math.max(s.fase === 'namoro' ? 0 : 15, (s.afeto[s.par] || 0) - 3); if (s.afeto[s.par]! < 45) l.push({ t: 'Seu amor sente sua falta. Que tal um tempo juntos?', bom: false }); }
  if (s.filhos.length && !s.hoje.filhos) d.estresse! += 2;
  aplica(s, d);
  let renda = 0, novos = 0;
  for (const p of s.produtos) {
    const x = p.usuarios, fade = .93 ** (s.dia - p.upd); p.usuarios = Math.max(0, Math.round(x * (1 + (p.nota - 4.5) * .022 * fade - p.bugs * .004 - .016 - .03 * (1 - fade))));
    const r = rendaDia(p); p.receita += r; renda += r; novos += p.usuarios - x;
  }
  if (s.produtos.length) { const ns = s.socios!.length; renda = Math.round(renda * (temSocio(s, 'vendas') ? 1.25 : 1) * (1 - ns * .1)); aplica(s, { grana: renda }); l.push({ t: `Seus produtos renderam ${reais(renda)} e ${novos >= 0 ? 'ganharam' : 'perderam'} ${n(Math.abs(novos))} usuários.`, bom: novos >= 0 }); }
  // O save não pode crescer para sempre: passou de 100 projetos, o antigo que menos rende sai do ar e vira um número no portfólio
  const sai: Produto[] = []; while (s.produtos.length > MAX_PRODUTOS) { const p = s.produtos.slice(0, -20).reduce((a, b) => (rendaDia(b) < rendaDia(a) ? b : a)); s.produtos.splice(s.produtos.indexOf(p), 1); s.antigos = { n: (s.antigos?.n || 0) + 1, receita: Math.round((s.antigos?.receita || 0) + p.receita) }; sai.push(p); }
  l.push(...noite(s));
  for (const p of s.produtos.slice(0, -40)) if (p.motivos.length) p.motivos = []; // projeto antigo guarda a nota, não a explicação
  if (sai.length) l.push({ t: sai.length === 1 ? `${sai[0].nome} saiu do ar depois de uma vida longa. Fica no seu portfólio.` : `${sai.length} projetos antigos saíram do ar. Ficam no seu portfólio.`, bom: true });
  l.push(...noiteFirma(s));
  if (s.dev && temSocio(s, 'ritmo')) { s.dev.prog = Math.min(TIPOS[s.dev.tipo].alvo, s.dev.prog + 8); l.push({ t: `A sociedade rendeu: ${s.dev.nome} avançou durante a noite.`, bom: true }); }
  if (s.dia % 10 === 0) {
    if (s.emprego) { const parte = Math.min(1, Math.max(0, diasCasa(s)) / 10), sal = Math.max(0, Math.round(salario(s) * parte * (1 - Math.min(1, s.faltasCiclo * .12)))); if (sal) { aplica(s, { grana: sal }); l.push({ t: `Caiu o salário: ${reais(sal)}${s.emprego.dolar ? ', já convertido' : ''}.`, bom: true }); } }
    else if (s.casa < 0 && anos(s) < 18) { aplica(s, { grana: 120 }); l.push({ t: 'Mesada: R$ 120. "Não gasta tudo em jogo."', bom: true }); }
    s.faltasCiclo = 0;
    if (s.fase === 'juntos' || s.fase === 'casados') { const q = rendaPar(s); aplica(s, { grana: q }); l.push({ t: `Vocês dividem as contas: ${reais(q)}.`, bom: true }); }
    const tot = contasMes(s).reduce((a, c) => a + c[1], 0); s.grana -= tot; if (tot) l.push({ t: `Contas do mês pagas: ${reais(tot)}.`, bom: true });
    if (s.grana < 0) {
      s.divida++; aplica(s, { estresse: 12 });
      if (s.divida >= 2) {
        s.divida = 0;
        if (s.firma?.sede) { s.firma.sede = 0; s.grana += 2000; l.push({ t: 'Você devolveu a sala da sede para cobrir as dívidas. A equipe voltou a trabalhar de casa.', bom: false }); }
        else if (s.carro > 0) { const v = revenda(s); s.carros = s.carros.filter(c => c !== s.carro); s.carro = -1; s.grana += v; l.push({ t: `Você vendeu o carro por ${reais(v)} para cobrir as dívidas.`, bom: false }); }
        else if (s.casa > 0) { s.casa--; s.grana += Math.round(CASAS[s.casa + 1].entrada * .5); l.push({ t: `Não deu para manter a casa. Mudança para: ${CASAS[s.casa].nome}.`, bom: false }); }
        if (s.grana < 0) { l.push({ t: `Seus pais cobriram ${reais(-s.grana)}. "Depois a gente vê isso, meu bem."`, bom: true }); s.grana = 0; }
      } else l.push({ t: 'Você ficou no vermelho. Mais um mês assim e vai ter que abrir mão de alguma coisa.', bom: false });
    } else s.divida = 0;
  }
  if (s.bebe && s.dia + 1 >= s.bebe) {
    const r = (n: number) => Math.floor(Math.random() * n);
    s.filhos.push({ nome: s.bebeNome, nasceu: s.dia + 1 - (s.bebeModo === 'adocao' ? 25 : 0), look: s.bebeLook || ((P => ({ pele: P && r(2) ? P.look.pele : s.look.pele, cabelo: P ? [s.look.cabelo, P.look.cabelo][r(2)] : [s.look.cabelo, 0, 2, 5, 6, 7, 8, 10][r(8)], cor: P && r(2) ? P.look.cor : s.look.cor, camisa: r(8), oculos: false }))(s.par ? pessoaDe(s, s.par) : undefined)) }); s.bebe = 0; s.bebeLook = undefined; s.flags.nasceu = 1; l.push({ t: `${s.bebeNome} chegou! A família cresceu.`, bom: true });
  }
  void criadas; if ((s.dia % ANO) === 0) { l.push({ t: `Feliz aniversário! Você faz ${anos(s) + 1} anos.`, bom: true }); s.flags.niver = 1; }
  s.dia++; s.h = acorda(s); s.local = 'casa'; s.passeio = null; s.hoje = novoHoje();
  return l;
}
/** Estresse em 100: o corpo desliga. Custa dias e dinheiro, mas a vida continua. */
export function colapso(s: State): Linha[] {
  s.colapso = false; const l: Linha[] = [{ t: 'Seu corpo pediu para parar. Você passou três dias em repouso.', bom: false }];
  const custo = Math.min(Math.max(0, s.grana), 180 + s.nivel * 40); s.grana -= custo; if (custo) l.push({ t: `Consulta e remédios: ${reais(custo)}.`, bom: false });
  for (let i = 0; i < 3; i++) { s.hoje.foi = true; s.hoje.refeicoes = 1; s.hoje.cafes = 1; s.hoje.carinho = true; s.hoje.filhos = true; s.hoje.aulas.push('medio'); s.h = 22; l.push(...dormir(s).slice(1)); }
  s.estresse = 40; s.energia = 85; s.desempenho = Math.max(0, s.desempenho - 6); s.colapso = false; s.flags.colapsos = (s.flags.colapsos || 0) + 1; return l;
}

export const METAS: { id: string; t: string; ok: (s: State) => boolean; xp: number }[] = [
  { id: 'publicou', t: 'Publicar seu primeiro projeto', ok: s => s.produtos.length > 0, xp: 60 },
  { id: 'contrato', t: 'Ter um emprego de gente grande', ok: s => !!s.emprego && s.emprego.cargo !== 'exp' && cargoDe(s)!.idade[0] >= 18 && diasCasa(s) > 10, xp: 80 },
  { id: 'formou', t: 'Terminar um curso ou a escola', ok: s => s.diplomas.length > (s.idade0 < 18 ? 0 : 1), xp: 100 },
  { id: 'facul', t: 'Pegar o diploma da faculdade', ok: s => s.diplomas.some(d => CURSOS[d as CursoId]?.tipo === 'faculdade'), xp: 250 },
  { id: 'migrou', t: 'Sair da T.I. e virar dev', ok: s => !!s.flags.migrou, xp: 180 },
  { id: 'fora', t: 'Morar fora do país', ok: s => !!s.flags.morouFora, xp: 250 },
  { id: 'dolar', t: 'Receber em dólar sem sair de casa', ok: s => !!s.emprego?.dolar && s.emprego.remoto, xp: 200 },
  { id: 'game', t: 'Comprar o primeiro videogame', ok: s => s.console > 0, xp: 50 },
  { id: 'jogatina', t: 'Ter todos os jogos', ok: s => JOGOS.every(j => s.jogos.includes(j.id)), xp: 120 },
  { id: 'melon', t: 'Virar cliente fiel da WeMelon', ok: s => s.setup.celular >= 3 && s.setup.pc === 3, xp: 120 },
  { id: 'jogo', t: 'Publicar um jogo', ok: s => s.produtos.some(p => p.tipo === 'jogo'), xp: 80 },
  { id: 'sistema', t: 'Publicar um sistema para empresas', ok: s => s.produtos.some(p => p.tipo === 'sistema'), xp: 100 },
  { id: 'nota8', t: 'Tirar nota 8 ou mais em um projeto', ok: s => s.produtos.some(p => p.nota >= 8), xp: 100 },
  { id: 'nota9', t: 'Tirar nota 9,5 ou mais', ok: s => s.produtos.some(p => p.nota >= 9.5), xp: 250 },
  { id: 'user10k', t: 'Ter 10 mil usuários somados', ok: s => s.produtos.reduce((a, p) => a + p.usuarios, 0) >= 10000, xp: 200 },
  { id: 'osso1k', t: 'Juntar 1.000 ossinhos no DogHub', ok: s => ossinhos(s) >= 1000, xp: 150 },
  { id: 'praceito', t: 'Ter um pull request aceito no projeto de outra pessoa', ok: s => !!s.dog?.ac, xp: 100 },
  { id: 'seq7', t: 'Programar 7 dias seguidos', ok: s => (s.dog?.rec || 0) >= 7, xp: 120 },
  { id: 'seg1k', t: 'Chegar a 1.000 seguidores', ok: s => s.seguidores >= 1000, xp: 100 },
  { id: 'seg50k', t: 'Chegar a 50 mil seguidores', ok: s => s.seguidores >= 50000, xp: 300 },
  { id: 'rodas', t: 'Comprar o primeiro veículo', ok: s => s.carros.length > 0, xp: 60 },
  { id: 'carro', t: 'Comprar um carro', ok: s => s.carros.some(c => c >= 2), xp: 120 },
  { id: 'thunder', t: 'Dirigir um Thunder', ok: s => s.carros.includes(5) || s.carros.includes(7), xp: 200 },
  { id: 'esportivo', t: 'Ter o Ferrugem F-404', ok: s => s.carros.includes(6), xp: 400 },
  { id: 'mudou', t: 'Sair do aluguel', ok: s => s.casa >= 1, xp: 120 },
  { id: 'mansao', t: 'Morar na mansão', ok: s => s.casa >= 4, xp: 500 },
  { id: 'setup', t: 'Comprar um item de cada periférico', ok: s => Object.values(s.setup).every(n => n >= 1), xp: 120 },
  { id: 'setupmax', t: 'Montar o setup dos sonhos', ok: s => (Object.keys(LOJA) as Peca[]).every(k => s.setup[k] === LOJA[k].itens.length - 1), xp: 400 },
  { id: 'namoro', t: 'Começar a namorar', ok: s => s.fase !== 'solteiro', xp: 80 },
  { id: 'casou', t: 'Casar', ok: s => s.fase === 'casados', xp: 200 },
  { id: 'filho', t: 'Ter um filho', ok: s => s.filhos.length > 0, xp: 200 },
  { id: 'amizade', t: 'Fazer uma amizade para a vida toda', ok: s => (Object.keys(s.afeto) as Pid[]).some(p => p !== s.par && s.afeto[p]! >= 70), xp: 120 },
  { id: 'socio', t: 'Fechar uma sociedade', ok: s => !!s.socios?.length, xp: 120 },
  { id: 'indicado', t: 'Conseguir emprego por indicação', ok: s => !!s.flags.indicado, xp: 120 },
  { id: 'porta', t: 'Conseguir emprego na porta da empresa', ok: s => !!s.flags.naporta, xp: 120 },
  { id: 'rede', t: 'Ter 500 conexões no LinkedOut', ok: s => (s.rede?.conexoes || 0) >= 500, xp: 150 },
  { id: 'empresa', t: 'Abrir a própria empresa', ok: s => !!s.empresa, xp: 150 },
  { id: 'cliente', t: 'Entregar um sistema para um cliente', ok: s => !!s.firma?.ent, xp: 120 },
  { id: 'sede', t: 'Abrir a sede da empresa', ok: s => !!s.firma?.sede, xp: 250 },
  { id: 'referencia', t: 'Virar referência da cidade', ok: s => (s.firma?.nv || 0) >= 5, xp: 500 },
  { id: 'lead', t: 'Virar tech lead', ok: s => s.emprego?.cargo === 'lead', xp: 300 },
  { id: 'estilo', t: 'Chegar a 30 pontos de estilo', ok: s => pontosEstilo(s.look.veste) >= 30, xp: 150 },
  { id: 'grife', t: 'Comprar uma peça de mais de R$ 10 mil', ok: s => s.armario.some(k => ITENS[k]?.preco >= 10000), xp: 200 },
  { id: 'milhao', t: 'Juntar R$ 1 milhão', ok: s => s.grana >= 1e6, xp: 600 },
];
export function conferirMetas(s: State) { const f = METAS.filter(m => !s.metas.includes(m.id) && m.ok(s)); for (const m of f) { s.metas.push(m.id); aplica(s, { exp: m.xp }); } return f; }
