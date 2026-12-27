// Telas da conta: entrar, sair, escolher entre duas vidas. A conversa com o servidor fica em nuvem.ts.
// Usa uma janela só dela (#conta), para nunca passar por cima de uma conversa aberta no jogo.
import * as N from './nuvem';
import { anos, atualizaSave, reais, type State } from './state';
import { botao, el } from './ui';

let recomeca = () => {}, noMenu = () => true;
function janela<T>(titulo: string, monta: (c: HTMLElement, fim: (v: T) => void) => void, aoFechar?: T): Promise<T> {
  return new Promise(res => {
    const antes = document.activeElement as HTMLElement | null, v = el('div.jconta', { tabindex: '-1' }), c = el('div.corpo'), fim = (x: T) => { v.remove(); antes?.focus?.({ preventScroll: true }); res(x); };
    // As teclas digitadas aqui não podem andar com o personagem nem fechar o celular que está atrás.
    v.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape' && aoFechar !== undefined) fim(aoFechar); });
    v.append(el('section.painel', { role: 'dialog', 'aria-modal': 'true', 'aria-label': titulo }, el('header', {}, el('h2', {}, titulo), aoFechar !== undefined && botao('Fechar', () => fim(aoFechar), 'fechar')), c));
    document.body.append(v); monta(c, fim); (c.querySelector('input,button') as HTMLElement ?? v).focus({ preventScroll: true });
  });
}
const vida = (texto: string) => atualizaSave(JSON.parse(texto) as State);
const resumo = (s: State) => `${anos(s)} anos, dia ${s.dia}, nível ${s.nivel}, ${reais(s.grana)}`;
const escolher = (local: string, r: N.Remoto) => janela<'local' | 'nuvem'>('Duas vidas diferentes', (c, fim) => {
  const a = vida(JSON.stringify(r.dados)), b = vida(local), q = new Date(r.quando).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  const op = (t: string, s: State, onde: string, k: 'local' | 'nuvem') => { const x = botao('', () => void certeza(t, s === a ? b : a, k), 'op'); x.append(el('span', {}, `Continuar com ${s.nome}`), el('small', {}, resumo(s)), el('small', {}, onde)); return x; };
  const certeza = async (_: string, perde: State, k: 'local' | 'nuvem') => { if (await janela<boolean>('Tem certeza?', (d, f) => d.append(el('p', {}, `A outra vida, de ${perde.nome} (${resumo(perde)}), vai ser apagada. Não dá para desfazer.`), botao('Voltar', () => f(false), 'op'), botao('Ficar com a que escolhi', () => f(true), 'forte')), false)) fim(k); };
  c.append(el('p', {}, 'A vida deste aparelho não é a mesma da sua conta. Só dá para ficar com uma.'), op('nuvem', a, `Na sua conta, salva em ${q}`, 'nuvem'), op('local', b, 'Neste aparelho', 'local'));
});
let juntando = false, pronto = false;
async function conciliar(desistiu?: () => boolean) {
  if (juntando) return; juntando = true;
  try { if (await N.conciliar(escolher, desistiu)) { if (!noMenu()) { N.travar(); location.reload(); } else if (pronto) recomeca(); } } finally { juntando = false; }
}

/** Antes do primeiro menu: recupera a conta e a vida da nuvem, sem prender ninguém se a internet falhar. */
export async function abrir(menu: () => void, estaNoMenu: () => boolean) {
  recomeca = menu;
  if (!N.ligada) return menu();
  N.aoMudar(() => { if (N.situacao() === 'conflito') void conciliar(); });
  // Voltou para esta aba depois de jogar em outro aparelho: pega a vida mais nova antes de continuar.
  document.addEventListener('visibilitychange', () => { if (!document.hidden && N.conta() && pronto) void conciliar(); });
  const txt = document.querySelector('#carregando') as HTMLElement, era = txt.textContent, cortar = <T,>(p: Promise<T>, ms: number, r: T) => Promise.race([p, new Promise<T>(f => setTimeout(() => f(r), ms))]);
  txt.hidden = false; txt.textContent = 'Procurando sua vida salva...';
  let tarde = false, perguntou = false; const erro = await cortar(N.iniciar(), 6000, '');
  if (N.conta()) { const ver = setInterval(() => { if (document.querySelector('.jconta')) perguntou = true; }, 100); const p = conciliar(() => tarde); await cortar(p, 6000, undefined); clearInterval(ver); if (perguntou) await p; else if (juntando) { tarde = true; N.semRede(); } }
  txt.hidden = true; txt.textContent = era; noMenu = estaNoMenu; pronto = true; menu();
  if (erro) await janela<void>('Conta', (c, f) => c.append(el('p', {}, erro), botao('Entendi', () => f(), 'forte')));
}

/** Quem sai para ver o e-mail no celular pode voltar com a página recarregada: guarda por meia hora para quem foi o código. */
const soCodigo = N.entradas.includes('codigo'), PEDIDO = 'localhost.codigo';
const espera = (email: string | null) => { try { if (email) sessionStorage.setItem(PEDIDO, JSON.stringify({ email, t: Date.now() })); else sessionStorage.removeItem(PEDIDO); } catch { /* sem armazenamento, só perde o atalho */ } };
const esperando = (): { email: string; t: number } | null => { try { const p = JSON.parse(sessionStorage.getItem(PEDIDO) || 'null'); return p && Date.now() - p.t < 18e5 ? p : null; } catch { return null; } };

async function entrar() {
  const entrou = await janela<boolean>('Entrar na conta', (c, fim) => {
    const erro = el('p.aviso', { role: 'alert' }), ocupa = async (b: HTMLButtonElement, f: () => Promise<string>) => { b.disabled = true; erro.textContent = ''; let e: string; try { e = await f(); } catch { e = 'Não deu para falar com o servidor. Confira a internet e tente de novo.'; } b.disabled = false; erro.textContent = e; return !e; };
    const campo = (id: string, rot: string, p: Record<string, string>) => { const i = el('input', { id, ...p }) as HTMLInputElement; return [i, el('div.campo', {}, el('label', { for: id }, rot), i)] as const; };
    const inicio = () => {
      const [mail, cm] = campo('c-email', 'Seu e-mail', { type: 'email', autocomplete: 'email', inputmode: 'email', placeholder: 'voce@exemplo.com' });
      const g = botao('Entrar com Google', () => void ocupa(g, N.entrarGoogle), 'forte'), b = botao('Entrar por e-mail', () => void pedir(), 'op'), pedir = async () => { const e = mail.value.trim(); if (!/^\S+@\S+\.\S+$/.test(e)) { erro.textContent = 'Escreva seu e-mail completo.'; mail.focus(); return; } if (await ocupa(b, () => N.pedirCodigo(e))) { espera(e); codigo(e); } };
      mail.onkeydown = e => { if (e.key === 'Enter' && !b.disabled) void pedir(); };
      c.replaceChildren(el('p', {}, 'Com uma conta, sua vida fica guardada e você continua de qualquer aparelho. O que você já jogou aqui vai junto.'), ...(N.entradas.includes('google') ? [g] : []), ...(N.entradas.includes('email') ? [cm, b] : []), erro, el('small', {}, 'Guardamos só seu e-mail e o save. ', el('a', { href: 'privacidade.html', target: '_blank', rel: 'noopener' }, 'Privacidade'))); 
    };
    const codigo = (email: string) => {
      const [cod, cc] = campo('c-codigo', 'Código do e-mail', { inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: '10' });
      const b = botao('Entrar com o código', () => void usar(), 'forte'), usar = async () => { const t = cod.value.replace(/\D/g, ''); if (t.length < 6) { erro.textContent = 'Digite o código inteiro, só os números.'; cod.focus(); return; } if (await ocupa(b, () => N.usarCodigo(email, t))) { espera(null); fim(true); } };
      cod.onkeydown = e => { if (e.key === 'Enter' && !b.disabled) void usar(); }; erro.textContent = '';
      const outro = botao('Usar outro e-mail', () => { espera(null); inicio(); }, 'op');
      if (!soCodigo) c.replaceChildren(el('p', {}, `Mandamos um e-mail para ${email}. Abra o link dele neste mesmo navegador ou, se vier um código, digite aqui. Se não achar, olhe o spam.`), cc, b, erro, outro);
      else {
        // O servidor só aceita um pedido por minuto para o mesmo e-mail.
        const de = botao('', () => void (async () => { if (await ocupa(de, () => N.pedirCodigo(email))) { espera(email); conta(); } })(), 'op'), conta = () => { const f = Math.ceil(((esperando()?.t || 0) + 60000 - Date.now()) / 1000); de.disabled = f > 0; de.textContent = f > 0 ? `Mandar outro código em ${f} s` : 'Mandar outro código'; if (f > 0) setTimeout(() => { if (de.isConnected) conta(); }, 1000); };
        c.replaceChildren(el('p', {}, `Mandamos um código para ${email}. Digite aqui os números que chegaram. Se não achar o e-mail, olhe o spam.`), cc, b, erro, de, outro); conta();
      }
      cod.focus();
    };
    const p = soCodigo && esperando(); if (p) codigo(p.email); else inicio();
  }, false);
  if (entrou) await conciliar(); return entrou;
}
const sair = () => janela<void>('Sair da conta', (c, f) => {
  const t = el('p', {}, 'Sua vida continua guardada na conta e sai deste aparelho.'), b = botao('Sair', async () => { b.disabled = true; if (await N.sair()) location.reload(); else { b.disabled = false; t.textContent = 'A última parte do jogo ainda não subiu para a sua conta. Confira a internet e tente de novo.'; t.className = 'aviso'; } }, 'forte');
  c.append(t, b, botao('Continuar na conta', () => f(), 'op'));
});
const apagarConta = () => janela<boolean>('Apagar a conta?', (c, f) => {
  const t = el('p', {}, 'A conta e a vida guardada nela somem do servidor, e não dá para desfazer. A cópia deste navegador continua aqui.'), b = botao('Apagar a conta', async () => { b.disabled = true; if (await N.apagarConta()) f(true); else { b.disabled = false; t.textContent = 'Não deu para apagar agora. Confira a internet e tente de novo.'; t.className = 'aviso'; } }, 'op');
  c.append(t, botao('Não apagar', () => f(false), 'forte'), b);
}, false);

const SIT: Record<N.Situacao, string> = { salvo: 'Tudo salvo na sua conta.', salvando: 'Salvando na sua conta...', offline: 'Sem conexão com a conta. Por enquanto, salvo só neste navegador.', fora: 'Sem conexão com a conta. Por enquanto, salvo só neste navegador.', conflito: 'Esperando você escolher uma vida.' };
/** Botão do menu inicial. */
export function botaoMenu(): HTMLButtonElement | null {
  if (!N.ligada) return null; const c = N.conta(), b = botao('', async () => { if (c) await gerir(); else await entrar(); if (noMenu()) recomeca(); }, 'op');
  b.append(el('span', {}, c ? 'Minha conta' : 'Entrar na conta'), el('small', {}, c ? c.email : 'Para continuar em qualquer aparelho')); return b;
}
const gerir = () => janela<void>('Minha conta', (c, f) => c.append(cartao(() => f())), undefined as void);
/** Bloco da conta na tela de Ajustes. */
export function cartao(re: () => void): HTMLElement {
  if (!N.ligada) return el('p', {}, 'O jogo salva sozinho neste navegador, depois de cada ação.');
  const c = N.conta(); if (!c) return el('div.cartao', {}, el('p', {}, 'O jogo salva sozinho, mas só neste navegador. Com uma conta, você continua de qualquer aparelho.'), botao('Entrar na conta', async () => { if (await entrar()) re(); }, 'forte'));
  const t = el('p', { role: 'status' }, SIT[N.situacao()]), tenta = botao('Tentar de novo', () => void conciliar(), 'op'), ver = () => { t.textContent = SIT[N.situacao()]; tenta.hidden = !['offline', 'fora'].includes(N.situacao()); }; ver();
  const larga = N.aoMudar(() => { if (t.isConnected) ver(); else larga(); });
  return el('div.cartao', {}, el('b.email', {}, c.email), t, tenta, botao('Sair da conta', () => void sair(), 'op'), botao('Apagar minha conta', async () => { if (await apagarConta()) re(); }, 'op'));
}
/** Texto para quando a pessoa vai apagar a vida. */
export const ondeApaga = () => (N.conta() ? 'deste navegador e da sua conta' : 'deste navegador');
