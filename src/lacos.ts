// Laços: a mesma pessoa pode ser amizade, namoro, sociedade, ou mais de um ao mesmo tempo.
import { PAQUERAS, quem } from './data';
import { type EfSocio, type Delta, type Pid, type Sexo, type State } from './state';

export const PARTE = .1, MAXSOCIOS = 2;
/** O coração de cada pessoa: quem ela pode namorar depende de quem você é. */
export const quer = (s: State, p: Pid) => p === 'amor' || s.par === p || !!s.flags['abre_' + p] || PAQUERAS[p].quer.includes(s.sexo!);
export const nomeQuer = (q: string) => (q === 'f' ? 'mulheres' : q === 'm' ? 'homens' : 'mulheres e homens');
const g = (x: Sexo, m: string, f: string) => (x === 'f' ? f : m);
export const socio = (s: State, p: Pid) => s.socios!.find(x => x.p === p);
/** Todos os nomes que a relação tem hoje, do mais forte para o mais leve. */
export function lacos(s: State, p: Pid): string[] {
  const P = quem(s, p), a = s.afeto[p] || 0, l: string[] = [];
  if (s.par === p) l.push(s.fase === 'casados' ? g(P.sexo, 'Marido', 'Esposa') : g(P.sexo, 'Namorado', 'Namorada') + (s.fase === 'juntos' ? ', morando junto' : ''));
  if (socio(s, p)) l.push(g(P.sexo, 'Sócio', 'Sócia'));
  if (s.par !== p) l.push(s.flags['ex_' + p] && a < 40 ? 'Ex' : a >= 70 ? g(P.sexo, 'Melhor amigo', 'Melhor amiga') : a >= 25 ? g(P.sexo, 'Amigo', 'Amiga') : g(P.sexo, 'Conhecido', 'Conhecida'));
  return l;
}
export const ROLES: { nome: string; preco: number; t: string }[] = [
  { nome: 'Pastel na feira', preco: 20, t: 'Vocês discutiram qual pastel é o melhor. Ninguém venceu. Todo mundo comeu.' },
  { nome: 'Fliperama', preco: 35, t: 'Uma ficha virou doze. O recorde da máquina agora tem as iniciais de vocês.' },
  { nome: 'Caminhada no parque', preco: 0, t: 'Andaram, reclamaram da subida e resolveram três problemas do mundo.' },
  { nome: 'Noite de jogo de tabuleiro', preco: 15, t: 'A regra da casa foi inventada na hora. A amizade sobreviveu por pouco.' },
];
export interface Favor { rot: string; t: string; d: (s: State) => Delta }
const FAVOR: Record<Exclude<Pid, 'amor'>, Favor> = {
  lia: { rot: 'uma olhada no seu projeto', t: 'Ela mudou três cores e um botão. Parece outro produto.', d: s => (s.dev ? { projeto: 12, exp: 15 } : { criatividade: s.attr.criatividade < 8 ? 1 : 0, exp: 30 }) },
  bia: { rot: 'uma tarde com os cachorros', t: 'Sete cachorros em cima de você. É difícil ter estresse com sete cachorros em cima.', d: () => ({ estresse: -24 }) },
  duda: { rot: 'um treino juntos', t: 'Você caiu vinte vezes e levantou vinte e uma. Que disposição é essa?', d: () => ({ energia: 22, estresse: -8 }) },
  teo: { rot: 'uma música para o seu perfil', t: 'Ele fez um jingle com o seu nome. Já tem gente dançando.', d: s => ({ seguidores: 40 + Math.sqrt(s.seguidores) * 2 }) },
  rafa: { rot: 'uma aula sobre qualquer coisa', t: 'Você pediu cinco minutos sobre a imprensa. Foram duas horas. Valeu cada uma.', d: () => ({ exp: 70, estresse: -5 }) },
  malu: { rot: 'fotos novas para o seu perfil', t: 'Sessão de fotos com a geladeira ao fundo. Ficou com cara de capa de revista.', d: s => ({ seguidores: 40 + Math.sqrt(s.seguidores) * 2 }) },
  breno: { rot: 'uma ajuda com a casa', t: 'Ele trocou a lâmpada, apertou a torneira e achou R$ 80 atrás do fogão.', d: () => ({ grana: 80, estresse: -8 }) },
};
export const favor = (p: Pid): Favor => (p === 'amor' ? { rot: 'um ombro amigo', t: 'Vocês conversaram até o assunto acabar. O assunto não acabou.', d: () => ({ estresse: -18, exp: 15 }) } : FAVOR[p]);
export const EFSOCIO: Record<EfSocio, string> = {
  produto: 'Projetos lançados ganham +0,5 na nota.', vendas: 'Seus produtos rendem 25% a mais.', publico: 'Projetos lançados atraem 20% mais usuários.', ritmo: 'O projeto atual avança 8 pontos por noite.', cuidado: 'Você descansa melhor: menos 4 de estresse por noite.',
};
const PAPEL: Record<Exclude<Pid, 'amor'>, [string, EfSocio]> = { lia: ['Direção de design', 'produto'], bia: ['Gente e cultura', 'cuidado'], duda: ['Vendas', 'vendas'], teo: ['Som e divulgação', 'publico'], rafa: ['Conteúdo e pesquisa', 'ritmo'], malu: ['Imagem e campanhas', 'publico'], breno: ['Operação', 'ritmo'] };
const CURSOPAPEL: Record<string, [string, EfSocio]> = { psicologia: ['Gente e cultura', 'cuidado'], medicina: ['Produtos de saúde', 'produto'], direito: ['Contratos e vendas', 'vendas'], design: ['Direção de design', 'produto'], veterinaria: ['Gente e bichos', 'cuidado'], educafisica: ['Bem-estar', 'cuidado'], gastronomia: ['Clientes e café', 'vendas'], arquitetura: ['Planejamento', 'produto'], enfermagem: ['Operação', 'ritmo'], pedagogia: ['Conteúdo', 'ritmo'], computacao: ['Tecnologia', 'ritmo'], musica: ['Som e divulgação', 'publico'] };
export const papel = (s: State, p: Pid): [string, EfSocio] => (p === 'amor' ? CURSOPAPEL[s.amor!.curso] || ['Operação', 'ritmo'] : PAPEL[p]);
