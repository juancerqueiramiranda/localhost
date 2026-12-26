// Conta e save na nuvem (Supabase). Aqui não tem tela: a parte visível fica em conta.ts.
// Sem endereço configurado no build, nada disto liga e o jogo segue salvando só no navegador.
import { AuthClient, type Session } from '@supabase/auth-js';

declare const NUVEM_URL: string, NUVEM_CHAVE: string, NUVEM_ENTRADAS: string;
export const CHAVE = 'localhost.save.v2';
const META = 'localhost.nuvem.v1', ESPERA = 4000, TETO = 20000, REDE = 12000;
export const ligada = !!NUVEM_URL && !!NUVEM_CHAVE;
/** Jeitos de entrar que estão abertos: google, email. */
export const entradas = NUVEM_ENTRADAS.split(',').filter(Boolean);

/** O que este navegador lembra da última conversa com a nuvem. */
export interface Meta { dono: string; rev: number; sujo: boolean; aparelho: string }
export interface Remoto { rev: number; dados: unknown | null; aparelho: string; quando: string }
export type Passo = 'nada' | 'enviar' | 'baixar' | 'adotar' | 'escolher';
export type Situacao = 'fora' | 'salvo' | 'salvando' | 'offline' | 'conflito';

/** Quem ganha quando o navegador e a nuvem se encontram. Nunca joga fora progresso sem perguntar. */
export function decidir(local: string | null, meta: Meta, dono: string, r: Remoto | null): Passo {
  const daConta = meta.dono === dono, vida = r?.dados ?? null, igual = !!local && !!vida && JSON.stringify(JSON.parse(local)) === JSON.stringify(vida);
  if (daConta) {
    if (!r) return local ? 'enviar' : 'nada';
    if (r.rev === meta.rev) return meta.sujo ? 'enviar' : local || !vida ? 'nada' : 'baixar';
    if (!meta.sujo || !local) return 'baixar';
    if (igual) return 'adotar';
    // Quem gravou por último foi este mesmo aparelho: a resposta se perdeu no caminho, não é conflito.
    return !vida || r.aparelho === meta.aparelho ? 'enviar' : 'escolher';
  }
  if (!local) return r ? 'baixar' : 'nada';
  return !vida ? 'enviar' : igual ? 'adotar' : 'escolher';
}

const ler = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const por = (k: string, v: string | null) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch { return false; } };
function meta(): Meta {
  let m: Partial<Meta> = {}; try { m = JSON.parse(ler(META) || '{}') || {}; } catch { /* anotação estragada: começa outra */ }
  const r = { dono: m.dono || '', rev: m.rev || 0, sujo: !!m.sujo, aparelho: m.aparelho || Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join('') };
  if (!m.aparelho) por(META, JSON.stringify(r)); return r;
}
const anota = (m: Partial<Meta>) => por(META, JSON.stringify({ ...meta(), ...m }));
export const vidaLocal = () => { const t = ler(CHAVE); if (!t) return null; try { return JSON.parse(t)?.v === 2 ? t : null; } catch { return null; } };

let auth: InstanceType<typeof AuthClient> | null = null, sessao: Session | null = null, sit: Situacao = 'fora', travado = false, relogio = 0, desde = 0, voo: Promise<void> | null = null, falhas = 0;
const ouvintes = new Set<() => void>();
export const aoMudar = (f: () => void) => { ouvintes.add(f); return () => void ouvintes.delete(f); };
const muda = (x: Situacao) => { sit = x; ouvintes.forEach(f => f()); };
export const situacao = () => sit;
export const conta = () => (sessao ? { email: sessao.user.email || '' } : null);
/** Falso depois que a vida da nuvem foi baixada e a página está para recarregar: nada pode gravar por cima. */
export const podeSalvar = () => !travado;

const rede = (u: RequestInfo | URL, o: RequestInit = {}) => fetch(u, { ...o, signal: AbortSignal.timeout(REDE) });
async function api(caminho: string, corpo?: unknown): Promise<unknown> {
  const t = (await auth!.getSession()).data.session?.access_token; if (!t) throw Error('sem sessão');
  const b = corpo === undefined ? undefined : JSON.stringify(corpo);
  // keepalive deixa o envio terminar mesmo se a aba fechar (o navegador só aceita corpos pequenos)
  const r = await rede(NUVEM_URL + '/rest/v1/' + caminho, { method: b ? 'POST' : 'GET', body: b, keepalive: !!b && new Blob([b]).size < 60000, headers: { apikey: NUVEM_CHAVE, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' } });
  if (!r.ok) throw Error('nuvem respondeu ' + r.status); return r.status === 204 ? null : r.json();
}
async function buscar(): Promise<Remoto | null> {
  const [x] = await api('saves?select=rev,dados,aparelho,atualizado_em') as { rev: number; dados: unknown; aparelho: string; atualizado_em: string }[];
  return x ? { rev: x.rev, dados: x.dados, aparelho: x.aparelho, quando: x.atualizado_em } : null;
}

/** Liga a conta ao abrir a página. Devolve um aviso se a volta do login deu errado. */
export async function iniciar(): Promise<string> {
  if (!ligada) return '';
  const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1)), erro = q.get('error') || h.get('error');
  auth = new AuthClient({ url: NUVEM_URL + '/auth/v1', headers: { apikey: NUVEM_CHAVE }, storageKey: 'localhost.conta', flowType: 'pkce', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true, fetch: rede });
  auth.onAuthStateChange((ev: string, x: Session | null) => { sessao = x; if (ev === 'SIGNED_OUT') { clearTimeout(relogio); relogio = 0; muda('fora'); } });
  sessao = (await auth.getSession()).data.session;
  const falhou = !!erro || (q.has('code') && !sessao);
  if (erro || q.has('code')) history.replaceState(null, '', location.pathname);
  addEventListener('online', () => void enviar()); document.addEventListener('visibilitychange', () => { if (document.hidden && relogio) void enviar(); });
  return falhou ? 'Não deu para entrar agora. Sua vida continua salva neste navegador. Tente de novo.' : '';
}

/** Chamado a cada save do jogo: junta várias gravações e manda uma só. */
export function mudou() {
  if (!ligada || travado) return; anota({ sujo: true }); // anota mesmo sem sessão: se ela venceu, a próxima entrada sabe que houve progresso aqui
  if (!sessao || sit === 'conflito' || meta().dono !== sessao.user.id) return; // ainda não conciliou com esta conta
  if (!desde) desde = Date.now(); clearTimeout(relogio); relogio = window.setTimeout(() => void enviar(), Math.max(0, Math.min(ESPERA, desde + TETO - Date.now())));
  if (sit !== 'offline') muda('salvando');
}

export async function enviar(): Promise<void> {
  if (voo) { await voo; if (!meta().sujo || sit !== 'salvando') return; }
  if (!sessao || travado || sit === 'conflito' || meta().dono !== sessao.user.id || !meta().sujo) return;
  clearTimeout(relogio); relogio = 0; desde = 0; muda('salvando');
  voo = (async () => {
    const texto = vidaLocal();
    try {
      const m = meta(), [r] = await api('rpc/salvar_vida', { dados: texto && JSON.parse(texto), base: m.rev, aparelho: m.aparelho }) as { ok: boolean; rev: number }[];
      falhas = 0;
      if (r.ok) { const igual = vidaLocal() === texto; anota({ rev: r.rev, sujo: !igual }); if (igual) muda('salvo'); else mudou(); return; }
      const rem = await buscar(), p = decidir(vidaLocal(), meta(), sessao!.user.id, rem);
      if (p === 'escolher') { muda('conflito'); return; }
      if (p === 'baixar' || p === 'nada') { muda('conflito'); return; }
      anota({ rev: rem?.rev ?? 0, sujo: p === 'enviar' }); if (p === 'enviar') mudou(); else muda('salvo');
    } catch { muda('offline'); desde = 0; relogio = window.setTimeout(() => void enviar(), Math.min(120000, 5000 * 2 ** falhas++)); }
  })();
  await voo; voo = null;
}

/** Compara navegador e nuvem. `escolher` pergunta qual vida fica; `desistiu` corta tudo se demorou demais. */
export async function conciliar(escolher: (local: string, r: Remoto) => Promise<'local' | 'nuvem'>, desistiu = () => false): Promise<boolean> {
  if (!sessao) return false; const dono = sessao.user.id;
  try {
    const r = await buscar(); if (desistiu()) return false;
    const local = vidaLocal(); let p = decidir(local, meta(), dono, r);
    if (p === 'escolher') p = await escolher(local!, r!) === 'nuvem' ? 'baixar' : 'enviar';
    if (p === 'baixar') { if (!por(CHAVE, r?.dados ? JSON.stringify(r.dados) : null)) throw Error('sem armazenamento'); anota({ dono, rev: r!.rev, sujo: false }); muda('salvo'); return true; }
    anota({ dono, rev: r?.rev ?? 0, sujo: p === 'enviar' }); muda('salvo'); if (p === 'enviar') await enviar(); return false;
  } catch { if (!desistiu()) muda('offline'); return false; }
}
export const travar = () => { travado = true; };
export const semRede = () => muda('offline');

const msg = (e: { status?: number; code?: string } | null) => !e ? '' : e.code === 'over_email_send_rate_limit' || e.status === 429 ? 'Muitos pedidos seguidos. Espere um pouco e tente de novo.' : e.code === 'otp_expired' ? 'Código errado ou vencido. Confira no e-mail ou peça outro.' : e.code === 'email_address_invalid' || e.code === 'validation_failed' ? 'Esse e-mail não parece certo. Confira e tente de novo.' : e.code === 'email_address_not_authorized' ? 'A entrada por e-mail ainda não está aberta para todo mundo.' : 'Não deu para falar com o servidor. Confira a internet e tente de novo.';
export const entrarGoogle = async () => msg((await auth!.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } })).error);
export const pedirCodigo = async (email: string) => msg((await auth!.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } })).error);
export const usarCodigo = async (email: string, token: string) => { const r = await auth!.verifyOtp({ email, token, type: 'email' }); sessao = r.data.session ?? sessao; return msg(r.error); };
/** Sai da conta e tira a vida deste navegador. Só funciona se tudo já subiu. */
export async function sair(): Promise<boolean> {
  await enviar(); if (meta().sujo && meta().dono) return false;
  travar(); await auth!.signOut({ scope: 'local' }); por(CHAVE, null); por(META, null); return true;
}
/** Apaga conta e save da nuvem. A vida continua neste navegador. */
export async function apagarConta(): Promise<boolean> {
  try { await api('rpc/apagar_conta', {}); } catch { return false; }
  await auth!.signOut({ scope: 'local' }).catch(() => {}); por('localhost.conta', null); por(META, null); sessao = null; muda('fora'); return true;
}
