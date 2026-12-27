import { faculdade, farda, visto } from './farda';
import { capa, moveis, PAISES, pessoa } from './art';
import { bicho } from './coisas';
import { pontosEstilo, ITENS } from './estilo';
import { guarda } from './guarda';
import { CRITICAS, EVENTOS, PAPOS, PESSOAS, PAQUERAS, quem, temAviso, type Evento, type Mini, type Quem } from './data';
import { criadas, CURSOSAMOR, EFEITOS, pessoaDe } from './amor';
import { agendaPais, impede, TRAMPOS } from './rotina';
import { chegar, combinar, comElx, despedida, fazer, recolher } from './encontros';
import { extra, segundaParte, type Acoes } from './extras';
import { manda, mensagensDoDia, naoLidas } from './falai';
import { sincroniza, vozDoTime } from './grupos';
import { noiteDoCanal, yoututo } from './yoututo';
import * as R from './state';
import type { Attr, Look, Pid, State } from './state';
import { tratar, $, aviso, barra, botao, chips, el, fala, hud, jogoBug, jogoFlow, jogoOrdem, painel, type Escolha } from './ui';
import { jogoCabos, jogoChamado, jogoImprime, jogoPecas, jogoPhishing, jogoProva, jogoTroco } from './minis';
import { jogar, metasDe } from './arcade';
import { criar } from './criar';
import { abastecer } from './commitei';
import { afeto, celular, garagem, loja, melon, type Pos } from './celular';
import { namorar } from './contatos';
import { quer } from './lacos';
import { caixaDeEntrada, recepcao, vagaPadaria } from './entrevista';
import { doCentro } from './empregos';
import * as D from './dog';
import { abrirAba, doghubPc, pendentes } from './doghub';
import { Mundo, NPCS, TURING, type Alvo } from './world';
import { falaUni, ouvinte } from './uni';
import { sigla, universidade } from './campus';
import { ligar, som } from './audio';
import * as conta from './conta';
import { abreCaixa, guardaNote, seuPc, temNote, avisaPedido, contaExpediente, correio, devolve, faltaExpediente, fechaPedido, pedido, reuniao, reuniaoAberta } from './remoto';
import * as E from './empresa';
import { abrirFirma, COMO, firmaPc, mostraEntrega } from './firma';
import { agirSede } from './sede';
import { CHAVE, mudou as sobe, podeSalvar } from './nuvem';

const um = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
let s: State, mundo: Mundo, ocupado = true;
const salvar = () => { if (!podeSalvar()) return; try { localStorage.setItem(CHAVE, JSON.stringify(s)); sobe(); } catch { /* sem armazenamento: segue só na memória */ } };
const carregar = (): State | null => { try { const x = JSON.parse(localStorage.getItem(CHAVE) || 'null'); return x?.v === 2 ? R.atualizaSave(x) : null; } catch { return null; } };
const CARAS: Partial<Record<Quem, Look>> = { ...NPCS, osmar: { pele: 2, cabelo: 4, cor: 5, camisa: 5, oculos: false, barba: 2, corpo: 2 }, cida: { pele: 4, cabelo: 1, cor: 5, camisa: 7, oculos: true, corpo: 2, cilios: true }, recrutador: { pele: 1, cabelo: 2, cor: 2, camisa: 2, oculos: false } };
const cara = (q: Quem) => (q === 'eu' ? visto(s) : q === 'gato' ? bicho(s.pet) : q === 'mae' || q === 'pai' ? s.familia[q] : q === 'ivone' && faculdade(s) ? TURING.look : CARAS[q]!);
const nomeQuem = (q: Quem) => (q === 'gato' ? s.pet.nome : q === 'ivone' && faculdade(s) ? TURING.nome : PESSOAS[q]);
const menor = () => R.anos(s) < 18, jovem = () => R.tarefas(s) === 1;

const pos: Pos = { atualiza: () => { hud(s); salvar(); }, apagar: () => { try { localStorage.removeItem(CHAVE); sobe(); } catch { /* nada salvo */ } menuInicial(); } };
function solta(v: boolean) { ocupado = !v; mundo.livre = v; $('#acao').hidden = !v || !mundo.perto; $('#cel').toggleAttribute('disabled', !v); if (v) objetivo(); }
const nomeEscola = () => PAISES[s.pais || 'br'].escola;
const nomeAula = (m: R.Matricula) => (R.CURSOS[m.id].tipo === 'escola' ? 'escola' : 'faculdade');
function objetivo() {
  const d = s.dev, u = R.util(s.dia), aula = R.aulaAgora(s), T = R.tarefas(s), casa = s.local === 'casa', medio = s.matriculas.some(m => m.id === 'medio'), nl = naoLidas(s); $('#celn').hidden = !nl; $('#celn').textContent = String(nl); $('#cel').className = 'c' + s.setup.celular; let t = '';
  if (s.estresse >= 75) t = 'Você está no limite: descanse, veja o seu bicho ou durma cedo'; else if (s.energia <= 20) t = 'Pouca energia: coma algo ou durma';
  else if (s.local === 'passeio') t = `${s.passeio!.fez.length ? 'Escolha a próxima parada ou vá embora quando quiser' : 'Escolha o que fazer: tudo que tem nome dá para usar'}${R.anos(s) < 18 ? '. Volta às 21:00' : ''}`; else if (s.local === 'pais') t = 'Visita na casa dos seus pais'; else if (s.local === 'sede') { const o = s.firma!.obras[0]; t = o ? `${E.nomeObra(o)}: ${E.pct(o)}%, entrega no dia ${o.ate}` : s.firma!.ped.length ? `${s.firma!.ped.length > 1 ? 'Clientes esperam' : 'Um cliente espera'} resposta: use a sua mesa` : 'Sua empresa: trabalhe na sua mesa ou fale com a equipe'; } else if (faculdade(s)) t = aula ? (s.h < 18 ? 'Aula às 18:00: aproveite o campus ou vá para o seu lugar no anfiteatro' : 'Vá até o seu lugar no anfiteatro para assistir à aula') : s.h >= 22 ? 'O último circular já vai sair: vá até o ponto' : 'Campus aberto: explore à vontade e saia pelo ponto do circular'; else if (s.local === 'escola') t = aula ? 'Vá até a sua carteira para assistir à aula' : medio && s.h < 11 && s.hoje.aulas.includes('medio') && !s.hoje.aulas.includes('segunda') ? 'Recreio! Aproveite, e volte para a carteira para a segunda parte' : 'Aula encerrada: saia pela porta, ou fique para um clube';
  else if (aula && R.CURSOS[aula.id].turno === 'manhã') t = casa ? 'Escola às 7:00: saia pela porta' : `Hora da escola: ${nomeEscola()}, depois da WeMelon`; else if (podeTrampo()) t = casa ? 'Hoje tem trabalho: saia pela porta' : trilhaPadaria() ? 'Seu turno é na padaria' : 'Hoje tem trabalho: vá até o ponto ou o seu veículo';
  else if (reuniaoAberta(s)) t = `Reunião da ${s.emprego!.empresa} às ${R.hora(pedido(s)!.h)}, pelo computador de casa`; else if (faltaExpediente(s)) t = `A ${s.emprego!.empresa} pediu expediente hoje: tarefas entre 9:00 e 18:00`;
  else if (s.emprego?.remoto && u && s.hoje.tickets < T) t = 'Trabalho remoto: use o computador'; else if (s.local === 'escritorio' && s.hoje.tickets < T) t = `Resolva ${R.trilha(s) === 'ti' ? 'chamados na bancada' : 'tickets na sua mesa'} (${s.hoje.tickets} de ${T})`; else if (s.local === 'escritorio') t = 'Tudo entregue: pegue o elevador para sair';
  else if (s.convites!.length && s.h >= 8 && s.h < 20) t = `Entrevista marcada: ${s.convites![0].v.empresa}, pelo celular`; else if (s.local === 'centro') t = 'Escolha uma empresa e entre na recepção'; else if (aula) t = casa ? `Hoje tem aula na ${sigla(s)}, às 18:00: saia pela porta` : `Aula na ${sigla(s)}, às 18:00: o portão fica no fim da rua`; else if (!s.hoje.refeicoes && s.h > 17) t = 'Você ainda não comeu hoje'; else if (nl) t = `${nl} ${nl > 1 ? 'mensagens novas' : 'mensagem nova'} no Falaí`; else if (!s.emprego && !menor() && !s.produtos.length && s.dia < 12) t = s.curriculos!.length ? 'Currículo enviado: a resposta chega de manhã' : 'Procure emprego: Vagou, LinkedOut ou a porta das empresas, no Centro';
  else if (s.firma?.obras.length) { const o = s.firma.obras[0]; t = E.pronta(o) ? `${E.nomeObra(o)} está pronto: entregue pelo computador` : `${E.nomeObra(o)}: ${E.pct(o)}%, entrega no dia ${o.ate}`; } else if (s.firma?.ped.length) t = 'Pedido de cliente esperando resposta, no app Empresa'; else if (!d) t = 'Comece um projeto seu no computador de casa'; else if (d.prog >= R.TIPOS[d.tipo].alvo) t = `${d.nome} está pronto: publique no computador`; else t = `Projeto ${d.nome}: ${Math.floor(d.prog / R.TIPOS[d.tipo].alvo * 100)}%`;
  $('#obj').textContent = t;
}
const MINIS: Record<Mini, () => Promise<number>> = { bug: () => jogoBug(s), ordem: () => jogoOrdem(s), flow: () => jogoFlow(s, undefined, R.nivel(s, 'jogos') >= 1 ? 8 : 0), imprime: () => jogoImprime(s), chamado: () => jogoChamado(s), cabos: () => jogoCabos(s), pecas: () => jogoPecas(s), phishing: () => jogoPhishing(s), prova: () => jogoProva(s), troco: () => jogoTroco(s) };
const RODIZIO: Record<R.Trilha, Mini[]> = { ti: ['chamado', 'cabos', 'phishing', 'pecas'], dev: ['bug', 'ordem', 'imprime'], outro: ['troco'] };
const TAREFA: Partial<Record<Mini, string>> = { chamado: 'Alguém abriu um chamado', cabos: 'O rack virou macarrão', phishing: 'E-mails suspeitos na fila', pecas: 'Pedido de máquina nova', bug: 'Tem um bug no caminho', ordem: 'Montar uma lógica nova', imprime: 'Ler o código de outra pessoa', troco: 'Fila no balcão' };
/** Pergunta se joga à mão ou no automático. null = desistiu. */
async function esforco(k: Mini, t: string, forca: Attr): Promise<number | null> {
  const auto = s.attr[forca] >= 6 ? 2 : 1, i = await fala(t, 'Como você quer fazer?', [{ t: 'Com atenção', sub: 'Minigame, até 3 estrelas' }, { t: 'No automático', sub: `Sem minigame, ${auto} ${auto > 1 ? 'estrelas' : 'estrela'}. ${R.ATTRS[forca][0]} 6 melhora isto.` }], null, true);
  return i < 0 ? null : i === 1 ? auto : MINIS[k]();
}
const cansou = async (n = 10) => { if (s.energia >= n) return false; await aviso('Sem energia', 'Você olha para a tela e a tela olha de volta. Coma, tome um café ou durma.', visto(s)); return true; };

async function evento(onde: Evento['onde']) {
  if (s.flags.evDia === s.dia) return; if ((onde === 'escritorio' && s.emprego?.empresa !== R.NUVEMZINHA) || (onde === 'suporte' && s.emprego?.empresa !== R.REDEBOA)) return;
  const e = EVENTOS.find(e => e.onde === onde && !s.vistos.includes(e.id) && e.se(s)); if (!e) return;
  s.flags.evDia = s.dia; s.vistos.push(e.id); som('post'); const antes = s.emprego;
  const i = await fala(nomeQuem(e.quem), e.t(s), e.ops.map((o): Escolha => ({ t: o.t, dis: !!o.req && s.attr[o.req[0]] < o.req[1], sub: o.req ? `${R.ATTRS[o.req[0]][0]} ${o.req[1]}` + (s.attr[o.req[0]] < o.req[1] ? ` (você tem ${s.attr[o.req[0]]})` : '') : o.mini ? 'Minigame' : undefined, aviso: temAviso(s) ? o.aviso : undefined })), cara(e.quem));
  const o = e.ops[i], r = o.r(s, o.mini ? await MINIS[o.mini]() : 0); if (r.d) chips(R.aplica(s, { exp: 12, ...r.d })); hud(s); await aviso(nomeQuem(e.quem), r.t, cara(e.quem)); if (antes !== s.emprego && s.local === 'escritorio') await viajar('casa');
}
const linhas = (l: R.Linha[], c: HTMLElement) => c.append(el('ul.resumo', {}, ...l.map(x => el('li' + (x.bom ? '' : '.ruim'), {}, x.t))));
async function dormir() {
  const d = s.dia, f = fechaPedido(s), l = R.dormir(s); if (f) l.push(f); abastecer(s, 8); mensagensDoDia(s); const av = avisaPedido(s); if (av) l.push(av); noiteDoCanal(s); som('porta'); mundo.montar(s); hud(s);
  await painel(`Fim do dia ${d}`, (c, fim) => { linhas(l, c); const b = botao(`Começar o dia ${s.dia}`, () => fim(), 'forte'); c.append(b); b.focus(); }, false); await manha();
}
const ABRE: Record<number, string> = { 16: 'Agora dá para fazer estágio e trabalhar no balcão da padaria.', 17: 'Com a escola concluída, a faculdade já aceita você.', 18: 'Vaga de gente grande, carteira de motorista, casa própria e CNPJ: tudo liberado.', 24: 'As vagas de jovem aprendiz ficaram para trás. Ainda bem que sobrou o resto do mundo.' };
/** Aniversário muda o que pode. Quem faz 18 antes do par espera como amizade, e os dois decidem depois. */
async function pausa() {
  if (s.par && s.fase === 'namoro' && impede(s, s.par)) { const p = s.par, P = quem(s, p); s.flags['pausa_' + p] = 1; s.par = null; s.fase = 'solteiro'; await aviso(P.nome, 'A gente conversou bastante e combinou: por enquanto, amizade. Quando nós dois tivermos 18, a gente vê. Você continua sendo minha pessoa preferida para dividir pastel.', P.look); return; }
  const v = !s.par && criadas(s).find(g => s.flags['pausa_' + g.id] && !impede(s, g.id)); if (!v) return; s.flags['pausa_' + v.id] = 0; if (await fala(v.nome, 'Oi! Lembra do que a gente combinou? Agora nós dois temos 18. Eu continuo querendo. E você?', [{ t: 'Eu também. Vamos voltar?' }, { t: 'Prefiro a nossa amizade como está' }], v.look) === 0) { namorar(s, v.id); await aviso(v.nome, 'Valeu a pena esperar. E olha que eu odeio fila.', v.look); } else await aviso(v.nome, 'Justo. O pastel de sábado continua de pé, tá?', v.look);
}
/** Quem gosta de você também pode tomar a iniciativa. Só quando a idade permite, e só se houver interesse dos dois lados. */
async function declaracao() {
  if (R.anos(s) < 16 || s.par || s.pais !== 'br' || s.dia - (s.flags.declarou || -9) < 6) return; const p = (Object.keys(s.afeto) as Pid[]).find(p => s.afeto[p]! >= 55 && !s.flags['so_' + p] && !impede(s, p) && quer(s, p) && ['amigo', 'melhor', 'paquera', undefined].includes(pessoaDe(s, p)?.rel)); if (!p || Math.random() > .4) return;
  const P = quem(s, p); s.flags.declarou = s.dia; som('post'); const i = await fala(P.nome, 'Ensaiei isso no espelho e esqueci tudo. Então vai do jeito que sair: eu gosto de você. De um jeito que não é só amizade. E você?', [{ t: 'Eu também. Vamos namorar?' }, { t: 'Gosto demais da nossa amizade', sub: 'A amizade continua igual' }, { t: 'Preciso de um tempo para pensar' }], P.look);
  if (i === 0) { namorar(s, p); await aviso(P.nome, 'Sério? SÉRIO? Pera, vou fingir que estou calmamente feliz. Não consegui.', P.look); } if (i === 1) { s.flags['so_' + p] = 1; chips([afeto(s, p, 4)]); await aviso(P.nome, 'Obrigação zero de ser outra coisa. Amizade boa é raridade, e a nossa é das boas. Pastel hoje?', P.look); } if (i === 2) await aviso(P.nome, 'O tempo que precisar. Eu espero com um pastel na mão.', P.look);
}
async function manha() {
  if (s.colapso) return;
  if (s.flags.niver) { s.flags.niver = 0; const a = R.anos(s); som('nivel'); chips(R.aplica(s, { grana: a < 18 ? 100 : 50, estresse: -10 })); await aviso(`${a} anos!`, `${s.casa < 0 ? 'Sua mãe entrou cantando com um bolo torto e seu pai gravou tudo com o dedo na lente.' : 'Chegou um áudio de quatro minutos da sua mãe cantando parabéns.'} ${ABRE[a] || `${s.pet.nome} ganhou o primeiro pedaço.`}`, visto(s)); }
  if (s.flags.nasceu) { s.flags.nasceu = 0; const f = s.filhos[s.filhos.length - 1]; som('nivel'); if (s.bebeModo === 'adocao') await aviso(f.nome, `${f.nome} entrou devagar, com uma mochila e um dinossauro sem rabo. Olhou a casa inteira e perguntou qual é a senha do Wi-Fi. ${s.pet.nome} não saiu mais do lado.`, f.look); else await aviso(f.nome, `${f.nome} chegou em casa. Tão pequeno o mundo de repente, e tão grande. ${s.pet.nome} já montou guarda ao lado do berço.`, moveis.berco(s)); }
  await pausa(); await declaracao(); await caixaDeEntrada(s);
  for (const c of criadas(s)) if (c.carreira < 0 && s.dia >= c.forma) {
    const a = pessoaDe(s, c.id)!, K = CURSOSAMOR[a.curso], perto = (s.afeto[c.id] || 0) >= 25; if (!perto) { a.carreira = Math.floor(Math.random() * K.carreiras.length); continue; } const i = await fala(`${a.nome} se formou!`, `Diploma de ${K.nome} na mão e três caminhos pela frente. "O que você acha que combina comigo?"`, K.carreiras.map(c => ({ t: c[a.sexo], sub: `${c.desc}${s.par === a.id || a === s.amor ? ` ${EFEITOS[c.efeito]}. ${R.reais(c.renda)} por mês.` : ''}` })), a.look);
    a.carreira = i; som('nivel'); chips([afeto(s, c.id, 6)]); await aviso(a.nome, `"${K.carreiras[i][a.sexo]}. Gostei de como soa." A partir de hoje é isso que está escrito no crachá.`, a.look); break;
  }
  if (s.emprego?.cargo === 'exp' && R.diasCasa(s) > 30) {
    const nuv = s.emprego.empresa === R.NUVEMZINHA, q = nuv ? PESSOAS.regina : 'Liderança', L = nuv ? NPCS.regina : CARAS.recrutador!;
    if (s.desempenho >= 55) { s.emprego.cargo = 'jr'; s.desempenho = 45; som('nivel'); await aviso(q, `A experiência acabou, e a vaga é sua. Contrato assinado, ${R.reais(R.salario(s))} por mês. ${s.davi >= 3 ? 'O Davi trouxe pipoca para comemorar.' : 'O Davi mandou um joinha, o que para ele é um discurso.'} Quando quiser crescer aqui dentro, vem falar comigo.`, L); }
    else { s.emprego = null; await aviso(q, 'A experiência acabou, e eu não consegui defender sua vaga. Você sabe mais hoje do que há 30 dias. Dá para mandar currículo pelo Vagou, caprichar no LinkedOut ou bater na porta das empresas do Centro.', L); }
  }
  const pr = R.recebido(s); if (pr) { som('grana'); await aviso('Chegou um recebido!', `Uma marca viu seus posts e mandou de presente: ${ITENS[pr].nome}, que custa ${R.reais(ITENS[pr].preco)}. Está no app Estilo, no celular.`, visto(s)); }
  await correio(s); await evento('acordar');
}
/** Tudo o que pode acontecer depois de uma ação. */
async function depois() {
  hud(s); for (const m of R.conferirMetas(s)) { som('nivel'); chips([{ t: 'Meta: ' + m.t, bom: true }, { t: `+${m.xp} XP`, bom: true }]); }
  if (s.flags.subiu) { s.flags.subiu = 0; som('nivel'); const nv = s.nivel, tr = R.trilha(s), novos = [...Object.values(R.TIPOS).filter(t => t.nivel === nv).map(t => 'Projeto novo: ' + t.nome), ...R.CASAS.filter(c => c.nivel === nv && nv > 1).map(c => 'Casa liberada: ' + c.nome), ...Object.values(R.CARGOS).filter(c => c.nivel === nv && nv > 1 && c.trilha === (tr === 'ti' ? 'ti' : 'dev')).map(c => 'Cargo possível: ' + c.nome), ...(nv === 5 ? ['Vagas em dólar e no exterior, no LinkedOut'] : []), ...(nv === 8 ? ['Dá para abrir sua empresa, no computador, e atender clientes'] : [])];
    const pontos = (Object.keys(R.ATTRS) as Attr[]).filter(a => s.attr[a] < 10); if (pontos.length) { const i = await fala(`Nível ${nv}!`, (novos.length ? novos.join('. ') + '. ' : '') + 'Escolha um atributo para melhorar.', pontos.map(a => ({ t: `${R.ATTRS[a][0]} ${s.attr[a]} → ${s.attr[a] + 1}`, sub: R.ATTRS[a][1] })), visto(s)); chips(R.aplica(s, { [pontos[i]]: 1 })); } else await aviso(`Nível ${nv}!`, novos.join('. ') || 'Você está cada vez melhor nisso.', visto(s)); }
  if (s.firma && E.nivelFirma(s) > s.firma.nv) { const nv = E.nivelFirma(s), N = E.NIVEIS[nv - 1]; s.firma.nv = nv; som('nivel'); await painel(`${s.empresa}: nível ${nv}`, (c, fim) => c.append(el('p', {}, `Sua empresa agora é: ${N.nome}.`), el('ul.resumo', {}, ...N.abre.map(t => el('li', {}, t))), nv === 3 || nv === 5 ? el('p', {}, 'Para alugar, abra a empresa no computador ou no celular e escolha Sede.') : '', botao('Boa!', () => fim(), 'forte')), false); for (const m of R.conferirMetas(s)) chips([{ t: 'Meta: ' + m.t, bom: true }]); }
  if (recolher(s)) { await despedida(s, true); await viajar('casa'); }
  if (s.colapso) { const l = R.colapso(s); mundo.montar(s); hud(s); await painel('Burnout', (c, fim) => { linhas(l, c); c.append(el('p', {}, 'Descanso também é parte do trabalho. Fique de olho na barra de estresse.'), botao('Recomeçar com calma', () => fim(), 'forte')); }, false); await manha(); }
  else if (s.h >= 26.5) { await aviso('Duas e meia da manhã', 'Seus olhos fecharam sozinhos. Você nem lembra de ter chegado na cama.', visto(s)); await dormir(); }
  else if (s.local === 'casa' && s.h >= 14) await evento('casa');
  if (s.colapso) return depois(); if (s.flags.subiu) return depois();
  s.flags.mudou = 0; mundo.montar(s, true); hud(s); salvar();
}
async function passear() { if (s.passeio && s.local !== 'passeio') { await viajar('passeio'); await chegar(s); } }
/** O campus fica aberto das 7:00 às 22:00, com aula ou sem aula. */
const campusAberto = () => s.h >= 7 && s.h < 22, irCampus = (anda = false, dirige = false) => viajar('escola', anda, true, dirige);
async function viajar(para: State['local'], anda = false, uni = false, dirige = false) {
  const v = $('#corte'); v.classList.add('on'); som('porta'); await new Promise(r => setTimeout(r, 260)); const m = para === 'escola' ? R.aulaAgora(s) : null; s.uni = para === 'escola' && (uni || (!!m && R.CURSOS[m.id].turno === 'noite')); if (anda) s.local = para; else chips(R.deslocar(s, para)); s.flags.ape = para === 'escola' && anda && !dirige ? 1 : 0; if (s.carro >= 0 && (!anda || dirige) && ['escola', 'escritorio', 'passeio', 'centro', 'sede'].includes(para)) chips([{ t: `${R.CARROS[s.carro].nome}: ${para === 'centro' ? 'na rua, ali do lado' : 'no estacionamento, lá embaixo'}`, bom: true }]);
  if (para === 'escritorio') s.hoje.foi = true; mundo.montar(s); hud(s); await new Promise(r => setTimeout(r, 120)); v.classList.remove('on'); const fd = farda(s); if (fd) chips([{ t: `Vestiu: ${fd.nome}`, bom: true }]); if (para === 'escritorio') await evento(R.trilha(s) === 'ti' ? 'suporte' : 'escritorio'); if (para === 'escola') await evento('escola'); if (para === 'escola' && !s.uni && m && R.CURSOS[m.id].turno === 'manhã' && s.h > 7.5) await aviso('Portão da escola', 'O porteiro olhou o relógio, olhou para você e abriu. "Amanhã é às sete, hein?"', visto(s));
}
const trilhaPadaria = () => R.trilha(s) === 'outro', limite = () => (jovem() ? 15.5 : 14);
const podeTrampo = () => !!s.emprego && !s.emprego.remoto && s.emprego.desde <= s.dia && R.util(s.dia) && s.h < limite() && !s.hoje.foi;
const trajeto = () => `${s.carro >= 0 ? R.CARROS[s.carro].nome : 'Ônibus'}: ${R.viagem(s) === 1 ? '1 hora' : '30 minutos'}`;
const textoTrampo = () => !s.emprego ? 'Você está sem emprego' : s.emprego.remoto ? 'Você trabalha de casa' : s.emprego.desde > s.dia ? 'Você começa no próximo dia útil' : !R.util(s.dia) ? 'Hoje é fim de semana' : s.hoje.foi ? 'Você já foi hoje' : s.h >= limite() ? 'Já está tarde, o expediente acabou' : `${s.emprego.empresa}. ${trilhaPadaria() ? 'Fica na sua rua' : trajeto()}`;
const irTrabalho = () => (trilhaPadaria() ? viajar('rua', true) : viajar('escritorio'));

/** Ir para a sede da própria empresa. perto: já está no Centro, é só andar. */
const irSede = (perto = false) => viajar('sede', perto, false, perto), opSede = (perto = false): Item[] => (s.firma?.sede ? [[{ t: `Sede da ${s.empresa}`, sub: perto ? 'Fica aqui do lado, no Centro' : `No Centro. ${trajeto()}` }, () => irSede(perto)]] : []);
async function saiSede(vei: boolean) {
  const sub = R.viagem(s) === 1 ? '1h' : '30 min', m = R.aulaAgora(s), x = s.firma!.obras[0], o: Item[] = [[{ t: 'Ir para casa', sub }, () => viajar('casa')]]; if (podeTrampo()) o.push([{ t: 'Ir para o trabalho', sub: textoTrampo() }, irTrabalho]); if (m) o.push([{ t: 'Ir para a faculdade', sub: `${sigla(s)}, aula às 18:00` }, () => irCampus()]); o.push([{ t: 'Dar uma volta no Centro', sub: 'É só descer' }, () => viajar('centro', true)], [{ t: 'Passear na rua de casa', sub }, () => viajar('rua')]);
  const i = await fala(vei ? R.CARROS[s.carro].nome : 'Saída', x ? `${E.nomeObra(x)}: ${E.pct(x)}%, entrega no dia ${x.ate}.` : 'Apagou as luzes? Apagou. Voltou para conferir? Voltou.', o.map(x => x[0]), null, true); if (i >= 0) await o[i][1]();
}

async function trabalho() {
  if (await cansou()) return; const l = RODIZIO[R.trilha(s) || 'dev'], k = l[(s.flags.rodada || 0) % l.length], n = await esforco(k, TAREFA[k] || 'Tarefa', 'logica'); if (n === null) return;
  s.flags.rodada = (s.flags.rodada || 0) + 1; contaExpediente(s, s.h); chips(R.trabalhar(s, n));
}
// Aulas
const MATERIA = (id: R.CursoId) => (id === 'medio' ? 'g' : id === 'ingles' ? 'i' : id === 'nuvem' ? 'n' : 't') as 'g' | 'i' | 'n' | 't';
async function aula(m: R.Matricula) {
  const C = R.CURSOS[m.id], online = C.turno === 'online', prova = R.temProva(m), uni = faculdade(s); if (online && await cansou()) return;
  if (uni && s.h < 18) { const v = $('#corte'); v.classList.add('on'); await new Promise(r => setTimeout(r, 260)); s.h = 18; mundo.chave = ''; mundo.montar(s, true); hud(s); const a = mundo.alvos.find(a => a.id === 'carteira'); if (a?.senta) mundo.sentem(a.senta); await new Promise(r => setTimeout(r, 160)); v.classList.remove('on'); }
  const i = prova ? await fala(`Dia de prova: ${C.nome}`, `Aula ${m.feitas + 1} de ${m.total}. Com 1 estrela você passa. Com 3, ganha bastante XP.`, [{ t: 'Fazer a prova', sub: '5 perguntas, com tempo' }], null, true)
    : await fala(C.nome, `Aula ${m.feitas + 1} de ${m.total}. ${online ? 'A câmera pode ficar desligada.' : uni ? 'O professor Turing já encheu metade do quadro.' : 'A professora já está olhando para cá.'}`, [{ t: 'Prestar atenção', sub: 'Conta presença e dá XP' }, { t: online ? 'Deixar o vídeo rodando e cochilar' : 'Dormir na carteira', sub: 'Recupera energia, mas a aula não conta' }, { t: 'Programar escondido', sub: s.dev ? 'Seu projeto anda, e metade das aulas conta' : 'Você não tem projeto em andamento', dis: !s.dev }], null, true);
  if (i < 0) return; let stars = prova ? await jogoProva(s, MATERIA(m.id)) : 2; if (prova && s.flags.revisao) { s.flags.revisao = 0; if (stars < 3) { stars++; chips([{ t: 'A revisão ajudou: +1 estrela', bom: true }]); } } const r = R.assistir(s, m, prova ? 'prova' : (['atento', 'dormir', 'codar'] as const)[i], stars); chips(r.c); som(stars ? 'certo' : 'errado');
  if (m.id === 'medio' && !r.formou && s.hoje.aulas.length === 1) await aviso('Triiim!', 'Recreio! Tem cantina, quadra, biblioteca, laboratório e meia hora para gastar. Depois, a segunda parte da manhã começa na sua carteira.', visto(s));
  if (r.formou) { som('nivel'); await aviso('Formatura!', m.id === 'medio' ? 'Você terminou a escola. Sua mãe chorou, seu pai disse que foi um cisco. A partir de agora dá para fazer faculdade, e com 18 anos aparecem as vagas de carteira assinada.' : `Você concluiu: ${C.nome}. ${C.abre}. Está tudo esperando no Vagou e no LinkedOut.`, visto(s)); }
}
const abrirCel = async (id = '') => { await celular(s, pos, id); while (!$('#caixa').hidden || !$('#veu').hidden) await new Promise(r => setTimeout(r, 150)); };
const promocao = async (q: string, L: Look) => { const r = R.pedirPromocao(s); som(r.ok ? 'nivel' : 'toque'); await aviso(q, r.t, L); if (r.ok) chips(R.aplica(s, { exp: 120, estresse: -10 })); };
async function novoProjeto() {
  let tipo: R.Tipo = 'site', tema = 'receitas', foco: R.Foco = 'visual', monet: R.Monet = 'anuncios';
  const ok = await painel('Novo projeto', (c, fim) => {
    const nome = el('input', { id: 'nomeproj', maxlength: 22, placeholder: 'Ex.: Fominha', autocomplete: 'off' }) as HTMLInputElement, area = el('div');
    const grupo = (t: string, ops: [string, string, string?, boolean?][], v: string, f: (k: string) => void) => el('fieldset', {}, el('legend', {}, t), el('div.opcoes', {}, ...ops.map(([k, r, d, dis]) => { const b = botao('', () => { f(k); d2(); }, 'pil' + (k === v ? ' on' : ''), dis); b.setAttribute('aria-pressed', String(k === v)); b.append(el('span', {}, r)); if (d) b.append(el('small', {}, d)); return b; })));
    const d2 = () => area.replaceChildren(grupo('O que você vai criar?', (Object.entries(R.TIPOS) as [R.Tipo, typeof R.TIPOS.site][]).map(([k, t]) => [k, t.nome, s.nivel < t.nivel ? 'Nível ' + t.nivel : `Cerca de ${Math.ceil(t.alvo / 18)} sessões`, s.nivel < t.nivel]), tipo, k => (tipo = k as R.Tipo)), grupo('Tema', Object.entries(R.TEMAS), tema, k => (tema = k)), grupo('Onde caprichar mais', Object.entries(R.FOCOS), foco, k => (foco = k as R.Foco)), grupo('Como ganhar dinheiro', Object.entries(R.MONETS).map(([k, m]) => [k, m.nome]), monet, k => (monet = k as R.Monet)));
    c.append(s.firma ? el('p.dica', {}, `Produto da ${s.empresa}: fica no ar com o nome da empresa, rende todo dia e vira reputação. Pedido de cliente é outra coisa, e fica na aba Clientes.`) : '', el('label', { for: 'nomeproj' }, 'Nome do projeto'), nome, area, el('p.dica', {}, 'Tipo, tema e foco combinam entre si. Depois de publicar, o jogo explica a sua nota.'), botao('Começar projeto', () => { R.criarProduto(s, nome.value, tipo, tema, foco, monet); fim(true); }, 'forte')); d2();
  }); if (ok) { som('certo'); chips([{ t: `Projeto ${s.dev!.nome} criado`, bom: true }]); }
}
async function publicar() {
  const n = await jogoFlow(s, ['Build', 'Testes', 'Deploy'], -1); const { p, c } = R.lancar(s, n); chips(c); som('nivel'); hud(s);
  await painel(`${p.nome} está no ar!`, (c, fim) => c.append(el('p.notona', {}, el('b', {}, p.nota.toFixed(1).replace('.', ',')), ' de 10'), barra(p.nota * 10, p.nota >= 6 ? 'agua' : 'amor', 'Nota'), el('p', {}, `${p.usuarios.toLocaleString('pt-BR')} pessoas já estão usando. Rende ${R.reais(R.rendaDia(p))} por dia.`), el('ul.resumo', {}, ...p.motivos.map(m => el('li' + (m[0] === '-' ? '.ruim' : ''), {}, m.slice(2)))), ...CRITICAS(p).map(t => el('blockquote', {}, t)), botao('Comemorar', () => fim(), 'forte')), false);
}
/** DogHub no computador: cada tarefa de código abre um minigame e volta para a mesma aba. */
async function dogNoPc() {
  for (;;) {
    const a = await doghubPc(s, pos); if (!a) return; if (await cansou()) return;
    const A = a.k === 'pr' ? D.ABERTOS[a.r] : a.k === 'ajuste' ? D.ABERTOS[a.pr.r] : null, bug = a.k === 'issue' && D.ISSUES[a.m].k === 'bug';
    const n = await esforco(bug ? 'bug' : a.k === 'ajuste' ? 'ordem' : A && A.dif % 2 ? 'bug' : 'flow', A ? A.nome : D.ISSUES[(a as { m: number }).m].t, bug || A ? 'logica' : 'foco'); if (n === null) continue;
    chips(a.k === 'issue' ? D.resolver(s, a.p, a.m, a.d, n) : a.k === 'pr' ? D.enviarPR(s, a.r, a.t, n) : D.ajustarPR(s, a.pr, n)); som(n ? 'certo' : 'errado'); pos.atualiza(); if (s.h >= 26) return;
  }
}
type Item = [Escolha, () => Promise<unknown>];
/** O que a firma espera hoje de quem trabalha de casa. Aparece no computador e no notebook dela. */
function servico(): Item[] {
  const e = s.emprego, o: Item[] = [], r = reuniaoAberta(s), x = faltaExpediente(s); if (!e?.remoto) return o;
  if (r) o.push([{ t: `${s.h < r.h ? 'Esperar e entrar' : 'Entrar'} na reunião da ${e.empresa}`, sub: `Hoje às ${R.hora(r.h)}, 1h${s.h > r.h + .01 ? '. Você está em atraso' : ''}` }, () => reuniao(s, CARAS.recrutador!)]);
  if (e.desde <= s.dia && R.util(s.dia) && s.hoje.tickets < R.tarefas(s)) o.push([{ t: 'Trabalhar para a ' + e.empresa, sub: `Tarefa ${s.hoje.tickets + 1} de ${R.tarefas(s)}, ${R.duraTicket(s)}h` + (x ? `. Hoje a empresa pediu entre ${R.hora(x.h)} e ${R.hora(x.ate)}` : '') }, trabalho]);
  return o;
}
const papoPromo = (): Item => { const ja = s.hoje.papo.includes('promo'); return [{ t: 'Chamar a liderança para falar de promoção', sub: ja ? 'Vocês já conversaram hoje' : `Desempenho ${s.desempenho}`, dis: ja }, async () => { s.hoje.papo.push('promo'); await promocao('Liderança, com a câmera travada', CARAS.recrutador!); }]; };
async function noteFirma() {
  const e = s.emprego!, o: Item[] = [...servico(), papoPromo(), [{ t: 'Guardar como reserva', sub: `Sai da mesa e vai para a gaveta. Você trabalha pelo seu ${seuPc(s)}` }, async () => { guardaNote(s, true); chips([{ t: 'Guardado na gaveta. Para pôr de volta, use o seu ' + seuPc(s), bom: true }]); }]], T = R.tarefas(s), p = pedido(s); let prox = 0; for (let d = s.dia + 1; d < s.dia + 8 && !prox; d++) if (pedido(s, d)) prox = d;
  const q = prox ? pedido(s, prox)! : null, hoje = e.desde > s.dia ? 'Você começa no próximo dia útil.' : !R.util(s.dia) ? 'Fim de semana: hoje ninguém espera nada.' : `Tarefas de hoje: ${s.hoje.tickets} de ${T}.${p ? '' : ' Horário livre.'}`;
  const i = await fala('Notebook da ' + e.empresa, `${hoje} ${q ? `Na agenda: ${q.k === 'reuniao' ? `reunião na ${R.semana(prox)}, às ${R.hora(q.h)}` : `expediente na ${R.semana(prox)}, das ${R.hora(q.h)} às ${R.hora(q.ate)}`}.` : 'Nada marcado para os próximos dias.'}`, o.map(x => x[0]), moveis.notefirma(s), true); if (i >= 0) await o[i][1]();
}
/** A empresa no computador: decide tudo ali, e cada tarefa de código abre um minigame e volta para a mesma aba. */
async function firmaNoPc() {
  for (;;) {
    const a = await firmaPc(s, pos); if (!a) return; if (a.k !== 'novo' && await cansou()) return;
    if (a.k === 'novo') await novoProjeto(); else if (a.k === 'publicar') await publicar();
    else if (a.k === 'entregar') { const r = E.entregar(s, a.o, await jogoFlow(s, ['Revisão', 'Testes', 'Entrega'], -1)); chips(r.c); hud(s); await mostraEntrega(r); if (sincroniza(s).includes('g_firma')) manda(s, 'g_firma', r.nota >= r.o.min ? `Entregamos: ${E.nomeObra(r.o)}! Nota ${r.nota.toFixed(1).replace('.', ',')}. 🎉` : `${E.cliente(r.o)} não gostou muito. A próxima a gente acerta.`, vozDoTime(s)); }
    else { const meu = a.k === 'meu', n = await esforco(a.k === 'revisar' ? 'bug' : s.hoje.projeto % 3 === 1 ? 'ordem' : 'flow', meu ? s.dev!.nome : E.nomeObra((a as { o: E.Obra }).o), a.k === 'revisar' ? 'logica' : 'foco'); if (n === null) continue; chips(a.k === 'meu' ? R.programar(s, n) : a.k === 'obra' ? E.tocar(s, a.o, n) : E.revisar(s, (a as { o: E.Obra }).o, n)); }
    pos.atualiza(); if (s.h >= 24 || s.colapso || s.flags.subiu || E.nivelFirma(s) > s.firma!.nv) return;
  }
}
async function computador() {
  const d = s.dev, T = d && R.TIPOS[d.tipo], pronto = d && d.prog >= T!.alvo, o: [Escolha, () => Promise<unknown>][] = [];
  o.push(...servico());
  if (s.firma) { const F = s.firma, ob = F.obras[0]; o.push([{ t: `Empresa: ${s.empresa}`, sub: ob ? `${E.nomeObra(ob)}, ${E.pct(ob)}%. Entrega no dia ${ob.ate}` : F.ped.length ? `${F.ped.length} ${F.ped.length > 1 ? 'pedidos de clientes esperando' : 'pedido de cliente esperando'}` : 'Clientes, equipe, produtos e sede' }, () => { abrirFirma(!ob && F.ped.length ? 'clientes' : 'projetos'); return firmaNoPc(); }]); }
  for (const m of s.matriculas) if (R.CURSOS[m.id].turno === 'online') { const ja = s.hoje.aulas.includes(m.id); o.push([{ t: 'Aula online: ' + R.CURSOS[m.id].nome, sub: ja ? 'A aula de hoje já foi' : `Aula ${m.feitas + 1} de ${m.total}, 2h` + (R.temProva(m) ? '. Hoje tem prova' : ''), dis: ja }, () => aula(m)]); }
  if (d && !pronto) o.push([{ t: 'Programar ' + d.nome, sub: `${Math.floor(d.prog / T!.alvo * 100)}% pronto, ${R.duraProjeto(s)}h` + (s.h >= 22 ? '. De madrugada rende mais e gera mais bugs' : '') }, async () => { if (await cansou()) return; const n = await esforco(s.hoje.projeto % 3 === 1 ? 'ordem' : 'flow', d.nome, 'foco'); if (n !== null) chips(R.programar(s, n)); }]);
  if (pronto) o.push([{ t: 'Publicar ' + d.nome, sub: `${d.bugs} ${d.bugs === 1 ? 'bug conhecido' : 'bugs conhecidos'}, 2h` }, publicar]);
  if (!d) o.push([{ t: 'Criar um projeto novo', sub: 'Site, app, jogo, sistema ou IA' }, novoProjeto]);
  const comBug = [...(d ? [d] : []), ...s.produtos].filter(p => p.bugs > 0);
  if (comBug.length) o.push([{ t: 'Corrigir bugs', sub: '2h' }, async () => { if (await cansou()) return; const l = comBug.slice(-6), i = l.length === 1 ? 0 : await fala('Corrigir qual?', '', l.map(p => ({ t: p.nome, sub: p.bugs + ' bugs' })), null, true); if (i < 0) return; const n = await esforco('bug', l[i].nome, 'logica'); if (n !== null) chips(R.corrigir(s, l[i], n)); }]);
  if (s.produtos.length) o.push([{ t: 'Lançar uma atualização', sub: 'Traz usuários de volta, 2h' }, async () => { if (await cansou()) return; const l = [...s.produtos].sort((a, b) => b.usuarios - a.usuarios).slice(0, 6), i = await fala('Atualizar qual?', '', l.map(p => ({ t: p.nome, sub: `${p.usuarios.toLocaleString('pt-BR')} usuários, última há ${s.dia - p.upd} dias` })), null, true); if (i < 0) return; const n = await esforco('flow', l[i].nome, 'foco'); if (n !== null) chips(R.atualizar(s, l[i], n)); }]);
  { const k = pendentes(s); o.push([{ t: 'Abrir o DogHub', sub: k ? `${k} ${k === 1 ? 'pendência' : 'pendências'}: issues e pull requests` : 'Seus repositórios, issues e projetos dos outros' }, () => { abrirAba(k ? (D.abertas(s).length ? 'issues' : 'contribuir') : 'perfil'); return dogNoPc(); }]); }
  o.push([{ t: 'Fazer um freela', sub: s.hoje.freela ? 'Só um por dia' : 'Dinheiro na hora, 3h', dis: s.hoje.freela }, async () => { if (await cansou()) return; const n = await esforco(Math.random() < .5 ? 'ordem' : 'bug', 'Cliente com pressa', 'comunicacao'); if (n !== null) { som('grana'); chips(R.freela(s, n)); } }]);
  if (!s.emprego) o.push([{ t: 'Procurar emprego', sub: 'Abre o Vagou. O LinkedOut fica no celular, e as empresas, no Centro' }, () => abrirCel('vagas')]);
  if (s.emprego?.remoto) o.push(papoPromo());
  if (temNote(s) && s.emprego!.ng) o.push([{ t: 'Pôr o notebook da firma na mesa', sub: 'Está guardado como reserva, na gaveta' }, async () => { guardaNote(s, false); chips([{ t: 'Os dois na mesa, lado a lado', bom: true }]); }]);
  if (!s.empresa && s.nivel >= 8 && !menor()) o.push([{ t: 'Abrir minha empresa', sub: 'R$ 5.000. Clientes, equipe e, mais para a frente, uma sede', dis: s.grana < 5000 }, async () => { const v = await painel('Abrir empresa', (c, fim) => { const i = el('input', { id: 'nomeemp', maxlength: 20, value: (s.pet.nome + ' Sistemas').slice(0, 20), autocomplete: 'off' }) as HTMLInputElement; c.append(el('label', { for: 'nomeemp' }, 'Nome da empresa'), i, el('h4', {}, 'Como funciona'), el('ul.resumo', {}, ...COMO.map(t => el('li', {}, t))), botao('Registrar por R$ 5.000', () => fim(i.value.trim() || s.pet.nome + ' Sistemas'), 'forte')); }); if (typeof v === 'string') { E.abrirFirma(s, v); som('nivel'); chips(R.aplica(s, { grana: -5000 })); await aviso(v, 'CNPJ na mão, e o primeiro cliente já mandou mensagem. Veja o pedido na aba Clientes.', visto(s)); abrirFirma('clientes'); await firmaNoPc(); } }]);
  if (s.emprego) o.push([{ t: 'Pedir demissão', sub: 'Mais tempo livre, sem salário' }, async () => { if (await fala('Pedir demissão?', `Você deixa de receber ${R.reais(R.salario(s))} por mês. Dá para procurar outra vaga no Vagou, no LinkedOut ou no Centro.`, [{ t: 'Não, vou ficar' }, { t: 'Pedir demissão' }], null, true) === 1) { const volta = devolve(s); s.emprego = null; chips(R.aplica(s, { estresse: -10 })); if (volta) await aviso('Correio', volta, visto(s)); } }]);
  o.splice(Math.min(o.length, 3), 0, [{ t: 'Abrir o YouTuto', sub: 'Aprender, revisar a matéria ou relaxar' }, () => yoututo(s, pos)]);
  const i = await fala('Computador', R.LOJA.pc.itens[s.setup.pc][0], o.map(x => x[0]), null, true); if (i >= 0) await o[i][1]();
}
async function comida(onde: 'casa' | 'padaria' | 'cantina' = 'casa') {
  const f = s.hoje.refeicoes >= 3, casa = onde === 'casa', gratis = casa && s.casa < 0, nome = { casa: 'Cozinha', padaria: 'Padaria do Osmar', cantina: 'Cantina' }[onde];
  const o: Escolha[] = [{ t: gratis ? 'Comer a comida da sua mãe' : casa ? 'Cozinhar' : 'Pão na chapa e pingado', sub: f ? 'Você não aguenta mais nada hoje' : gratis ? 'De graça, 1h' : 'R$ 12, 1h', dis: f || (!gratis && s.grana < 12) }, { t: casa ? 'Pedir no iFome' : onde === 'cantina' ? 'Salgado e suco' : 'Prato feito caprichado', sub: 'R$ 32, 30 min', dis: f || s.grana < 32 }, { t: 'Tomar um café', sub: `${s.hoje.cafes} hoje. Muito café dá estresse` }];
  const i = await fala(nome, { casa: gratis ? 'Na geladeira: sete potes de sorvete. Nenhum tem sorvete.' : 'Na geladeira: ovo, molho e esperança.', padaria: '"Fala, chefia! O de sempre?"', cantina: '"Fiado só amanhã", diz a placa.' }[onde], o, onde === 'padaria' ? CARAS.osmar : null, true); if (i === 2) chips(R.cafe(s)); else if (i === 0 && gratis) { s.hoje.refeicoes++; s.h += 1; chips(R.aplica(s, { energia: 20, estresse: -2 })); } else if (i >= 0) chips(R.comer(s, i === 1)); if (i >= 0) som('certo');
}
const VIZINHO = ['Bom dia! Sua mãe está bem?', 'Cresceu, hein? Lembro de você deste tamanho.', 'Boa aula! E se cuida.', 'O caramelo comeu o meu lanche. De novo.', 'Estuda bastante, tá? E dorme também.'];
async function paquera(p: Pid) {
  const P = quem(s, p), meu = s.par === p; if (menor() && p in PAQUERAS) { if (!s.hoje.papo.includes(p)) { s.hoje.papo.push(p); chips(R.aplica(s, { estresse: -2 })); } await aviso(`${P.nome}, ${P.prof.toLowerCase()}`, um(VIZINHO), P.look); return; }
  if (!(p in s.afeto)) { s.afeto[p] = 0; await aviso(`${P.nome}, ${P.prof.toLowerCase()}`, P.oi, P.look, 'Puxar conversa'); }
  if (s.afeto[p]! >= 25 && s.local !== 'passeio' && s.local !== 'casa') { const papo = s.hoje.papo.includes(p), role = s.hoje.papo.includes('role' + p), enc = s.hoje.papo.includes('encontro'), pode = !impede(s, p) && quer(s, p) && (!s.par || meu), i = await fala(P.nome, meu ? 'Oi, você! Estava pensando em você agora.' : um(['Olha quem apareceu!', 'E aí, tudo certo?', 'Justo quem eu queria ver.']), [{ t: 'Conversar', sub: papo ? 'Vocês já conversaram bastante hoje' : '30 min', dis: papo }, { t: 'Chamar para um rolê', sub: role ? 'O rolê de hoje já foi' : 'Vocês vão juntos, agora', dis: role }, ...(pode ? [{ t: 'Chamar para um encontro', sub: enc ? 'Vocês já saíram hoje' : 'Vocês vão juntos, agora', dis: enc }] : [])], P.look, true); if (i < 0) return; if (i > 0) { if (await combinar(s, p, i === 2 ? 'encontro' : 'role')) await passear(); return; } }
  if (s.hoje.papo.includes(p)) { await aviso(P.nome, meu ? 'A gente se fala à noite, tá?' : 'Já conversamos bastante hoje. Amanhã tem mais?', P.look); return; }
  const k = s.flags['t_' + p] || 0, t = P.papos[k % P.papos.length]; s.flags['t_' + p] = k + 1; const ops = t.ops.map(x => x).sort(() => Math.random() - .5), i = await fala(`${P.nome}, ${P.prof.toLowerCase()}`, t.t, ops.map(x => ({ t: x[0] })), P.look, true); if (i < 0) { s.flags['t_' + p] = k; return; }
  s.hoje.papo.push(p); s.h += .5; if (meu) s.hoje.carinho = true; const v = ops[i][1]; chips([afeto(s, p, v + (v > 0 && s.attr.comunicacao >= 5 ? 1 : 0) + (v > 0 && pontosEstilo(s.look.veste) >= 20 ? 1 : 0)), ...R.aplica(s, { estresse: v > 0 ? -5 : 3, exp: 5 })]); som(v > 3 ? 'certo' : 'toque'); await aviso(P.nome, ops[i][2] + (s.afeto[p]! >= 25 && s.afeto[p]! - v < 25 ? ` (Vocês viraram ${P.sexo === 'f' && s.sexo === 'f' ? 'amigas' : 'amigos'}. Em Contatos ou no Falaí dá para marcar um rolê${!s.par && quer(s, p) && !impede(s, p) ? ' ou chamar para sair' : ''}.)` : ''), P.look);
}
/** Gente do trabalho e da escola. */
async function colega(a: Alvo, L: Look) {
  const uni = faculdade(s), id = a.id, q = id as Quem, chefe = ['regina', 'marli', 'chefe'].includes(id), chave = (/^colega|^turma/.exec(id)?.[0] || id).replace(/^ivone$/, uni ? 'turing' : 'ivone').replace(/^turma$/, uni ? 'calouros' : 'turma') as keyof typeof PAPOS, nome = uni && q === 'ivone' ? a.nome : PESSOAS[q] || a.nome;
  const o: Escolha[] = [{ t: 'Conversar', sub: s.hoje.papo.includes(id) ? 'Vocês já conversaram hoje' : '30 min', dis: s.hoje.papo.includes(id) }]; if (chefe) o.push({ t: 'Pedir promoção' }); if (q === 'caio') o.push({ t: 'Pedir para revisar seu código', sub: '1h, uma vez por dia', dis: s.hoje.papo.includes('rev') }); if (q === 'nanda' || q === 'wes') o.push({ t: q === 'nanda' ? 'Estudar em dupla' : 'Pedir para ensinar um truque', sub: '1h, uma vez por dia', dis: s.hoje.papo.includes('rev') });
  const exp = s.emprego?.cargo === 'exp', i = await fala(nome, chefe ? `Seu desempenho está em ${s.desempenho}. ${exp ? 'Com 55 no fim dos 30 dias, a vaga é sua.' : `Com ${jovem() ? 70 : 85} e nível suficiente, falamos de promoção.`}` : { davi: 'E aí, sobrevivendo?', caio: 'Fala rápido, estou compilando.', wes: 'Opa! Segura essa ponta do cabo para mim?', nanda: 'Oi! Copiou a lousa? Nem eu.', ivone: uni ? 'Pergunte. O pior que pode acontecer é a gente aprender.' : 'Dúvida é bem-vinda. Celular, não.' }[id] || 'Oi! Tudo certo por aí?', o, L, true);
  if (i === 0) { s.hoje.papo.push(id); s.h += .5; chips(R.aplica(s, q === 'davi' ? { estresse: -6, davi: 1 } : q === 'caio' ? { estresse: 1, caio: Math.random() < .5 ? 1 : 0, exp: 8 } : chefe || q === 'ivone' ? { estresse: -2, exp: 8 } : { estresse: -6, exp: 4 })); await aviso(nome, um(PAPOS[chave]), L); }
  if (i === 1 && chefe) await promocao(nome, L);
  if (i === 1 && !chefe) { s.hoje.papo.push('rev'); s.h += 1; if (q === 'caio') { chips(R.aplica(s, { bugs: -2, caio: 1, estresse: 4, exp: 14 })); await aviso(nome, 'Quarenta e sete comentários. Quarenta e seis eram justos.', L); } else { chips(R.aplica(s, { exp: 20, estresse: -3, energia: -4 })); await aviso(nome, q === 'nanda' ? 'Vocês fizeram um resumo com quatro cores de caneta. Quase deu para entender.' : 'Ele mostra como achar um cabo com defeito só pelo barulho. Você finge que ouviu.', L); } }
}
async function pais(q: 'mae' | 'pai') {
  const L = s.familia[q], ja = s.hoje.papo.includes(q), ajudou = s.hoje.papo.includes('ajuda'), pode = s.grana < 60 && s.dia - (s.flags.pediu || -9) >= 7;
  const T = TRAMPOS[s.familia[q === 'mae' ? 'tmae' : 'tpai']!], ag = agendaPais(s, q), i = await fala(PESSOAS[q], Math.random() < .55 ? um(PAPOS[q]) : um(T.conta), [{ t: 'Conversar', sub: ja ? 'Vocês já conversaram hoje' : '30 min, alivia o estresse', dis: ja }, { t: 'Ajudar em casa', sub: ajudou ? 'A louça de hoje já foi' : '1h, rende uns trocados', dis: ajudou }, { t: 'Pedir um dinheirinho', sub: pode ? 'R$ 60' : s.grana >= 60 ? '"Você ainda tem dinheiro."' : '"De novo? Semana que vem."', dis: !pode }, { t: 'Perguntar como foi o dia', sub: `${T[q === 'mae' ? 'f' : 'm']}. Agora está ${ag.faz}`, dis: s.hoje.papo.includes('dia' + q) }], L, true);
  if (i === 0) { s.hoje.papo.push(q); s.h += .5; chips(R.aplica(s, { estresse: -8 })); await aviso(PESSOAS[q], q === 'mae' ? um(['Ela arruma a sua gola enquanto fala. Nem está torta.', 'Você explicou o que é um servidor. Ela disse que o da igreja também vive caindo.']) : um(['Ele contou a história do Fusca de novo. O final mudou.', 'Ele perguntou se dá para "baixar" mais memória. Você quase chorou.']), L); }
  if (i === 1) { s.hoje.papo.push('ajuda'); s.h += 1; chips(R.aplica(s, { grana: 15, energia: -6, exp: 6 })); som('grana'); } if (i === 3) { s.hoje.papo.push('dia' + q); s.h += .25; chips(R.aplica(s, { estresse: -5, exp: 4 })); await aviso(PESSOAS[q], um(T.conta) + ' Obrigad' + (q === 'mae' ? 'a' : 'o') + ' por perguntar.', L); } if (i === 2) { s.flags.pediu = s.dia; chips(R.aplica(s, { grana: 60 })); som('grana'); }
}
async function videogame() {
  if (s.local === 'pais') { s.h += 1; chips(R.aplica(s, { estresse: -5 })); await aviso('TV', 'Novela das nove. Você não entende nada e não consegue parar.', visto(s)); return; }
  if (!s.console) { const i = await fala('TV', 'Passa um programa sobre gente que constrói piscina. Você ainda não tem um videogame. O mais barato sai por R$ 280, na Info da Esquina ou no app Loja.', [{ t: 'Assistir mesmo assim', sub: '1h, alivia um pouco' }, { t: 'Abrir o YouTuto', sub: 'Aulas, tutoriais e vídeos para relaxar' }], null, true); if (i === 0) { chips(R.relaxar(s)); som('certo'); } if (i === 1) await yoututo(s, pos); return; }
  const J = R.JOGOS.filter(j => s.jogos.includes(j.id)), i = await fala(R.CONSOLES[s.console].nome, s.hoje.jogou > 1 ? 'O controle já está morno. Jogar mais relaxa cada vez menos.' : 'Só uma partidinha. Você sabe que não é só uma.', [...J.map(j => ({ t: j.nome, sub: s.recordes[j.id] ? `Recorde: ${s.recordes[j.id]}. ${j.desc}` : j.desc })), { t: 'Assistir TV', sub: '1h30' }, { t: 'Abrir o YouTuto', sub: 'Aulas, tutoriais e vídeos para relaxar' }], null, true); if (i < 0) return; if (i === J.length + 1) return yoututo(s, pos);
  if (i === J.length) { chips(R.relaxar(s)); return; } const n = await jogar(s, J[i].id); if (n === null) return; chips(R.relaxar(s, n)); if (n === 3) som('nivel'); void metasDe;
}
async function filho(i: number) {
  const f = s.filhos[i], id = R.idade(s, f), feito = s.hoje.papo.includes('f' + i), tx = { 'bebê': 'Dorme com a boca aberta, igual a você.', 'criança': '"Você está jogando ou trabalhando?" É uma ótima pergunta.', 'adolescente': '"Tá." É o maior discurso da semana.' }[id];
  const q = await fala(`${f.nome}, ${id}`, tx, [{ t: { 'bebê': 'Ninar no colo', 'criança': 'Brincar juntos', 'adolescente': 'Jogar uma partida juntos' }[id], sub: feito ? 'Vocês já fizeram isso hoje' : '1h', dis: feito }, { t: 'Ensinar a programar', sub: id === 'bebê' ? 'Ainda não segura a cabeça sozinho' : '1h', dis: id === 'bebê' || feito }], id === 'bebê' ? moveis.berco(s) : f.look, true); if (q < 0) return;
  s.h += 1; s.hoje.papo.push('f' + i); s.hoje.filhos = true; chips(R.aplica(s, q ? { estresse: -6, exp: 30 } : { estresse: -13, energia: -4, exp: 10 })); som('certo'); if (q) await aviso(f.nome, um(['"Por que começa do zero? Ninguém conta do zero."', '"Fiz um jogo! Você é o chefão."', '"Seu código está feio." E estava.']), f.look);
}
const DICAS = ['Banco, hospital e colégio só levam a sério quem chega arrumado. Já nas startups, de terno acham que é fiscal.', 'Vai de manhã. Depois do almoço o RH vira outra pessoa.', 'Fiquei tentando papo com a recepção até conseguir uma entrevista. Comunicação é tudo, viu?', 'Meu amigo me indicou e eu nem falei com o RH. Fui direto para o teste.', 'Mandei trinta currículos pelo Vagou. Responderam dois. Um era engano.', 'Escrevi no LinkedOut o que a minha marmita me ensinou sobre liderança. Choveu recrutador.', 'Me barraram hoje, mas em três dias eu volto. De sapato.'];
const ACOES: Acoes = { comer: () => comida(), estilo: () => abrirCel('estilo'), tv: () => videogame(), aula: async () => {} };
async function agir(a: Alvo) {
  if (ocupado && mundo.livre) return; solta(false); som('toque');
  try {
    if (s.local === 'passeio') { if (a.id === 'p_sair' || a.id === 'carro') { const P = quem(s, s.passeio!.com); if (await fala('Ir embora?', `${P.nome} olha para você.`, [{ t: 'Ficar mais um pouco' }, { t: 'Ir embora', sub: R.viagem(s) === 1 ? '1h' : '30 min' }], P.look, true) === 1) { await despedida(s); await viajar('casa'); } } else if (a.id === 'p_com') await comElx(s, () => paquera(s.passeio!.com)); else await fazer(s, a.id); }
    else if (s.local === 'sede' && a.id === 'mesa') { abrirFirma(!s.firma!.obras.length && s.firma!.ped.length ? 'clientes' : 'projetos'); await firmaNoPc(); }
    else if (s.local === 'sede' && await agirSede(s, a.id, x => { abrirFirma(x); return firmaNoPc(); })) { /* feito na sede */ }
    else if (!(await extra(s, a.id === 'mesa' && s.local === 'escritorio' && s.hoje.tickets >= R.tarefas(s) ? 'hora' : a.id, ACOES))) switch (a.id === 'carro' && s.local === 'escola' ? 'sairaula' : a.id === 'carro' && (s.local === 'escritorio' || s.local === 'sede') ? 'sair' : a.id) {
      case 'pc': await computador(); break; case 'encomenda': await abreCaixa(s); break; case 'firma': await noteFirma(); break; case 'cozinha': await comida(); break; case 'cantina': await comida('cantina'); break;
      case 'padaria': { if (trilhaPadaria() && R.util(s.dia) && s.hoje.tickets < R.tarefas(s) && s.h < 16 && s.emprego!.desde <= s.dia) { const i = await fala('Padaria do Osmar', '"Chegou reforço! O avental está ali."', [{ t: 'Trabalhar no balcão', sub: '3h' }, { t: 'Só comer alguma coisa' }], CARAS.osmar, true); if (i === 0) await trabalho(); if (i === 1) await comida('padaria'); } else if (!trilhaPadaria() && !s.emprego && R.anos(s) >= 16 && s.pais === 'br' && s.h < 20) { const ja = s.hoje.vagas.some(v => v.startsWith('balcao')), i = await fala('Padaria do Osmar', '"Fala, chefia! O de sempre?"', [{ t: 'Comer alguma coisa' }, { t: 'Perguntar se tem vaga', sub: ja ? 'Ele pediu para voltar amanhã' : 'Meio período, sem currículo', dis: ja }], CARAS.osmar, true); if (i === 0) await comida('padaria'); if (i === 1) await vagaPadaria(s, pos, CARAS.osmar!); } else await comida('padaria'); break; }
      case 'cama': { const cedo = s.h < 20, i = await fala('Cama', cedo ? 'Ainda está cedo para dormir de vez.' : `São ${R.hora(s.h)}. Dormindo agora, você descansa ${R.duracao(Math.min(10, R.acorda(s, s.dia + 1) + 24 - s.h))}.`, [{ t: 'Dormir até amanhã', dis: cedo || s.local === 'pais', sub: s.local === 'pais' ? 'A sua cama agora é outra' : cedo ? 'A partir das 20h' : 'Fecha o dia' }, { t: 'Cochilar', sub: '2h' }], null, true); if (i === 0) await dormir(); if (i === 1) chips(R.cochilar(s)); break; }
      case 'tv': await videogame(); break; case 'mae': case 'pai': await pais(a.id as 'mae' | 'pai'); break;
      case 'gato': { const g = s.pet.tipo === 'gato', t = `${s.pet.nome}, ${g ? 'o seu bicho e dono da casa' : 'o seu melhor amigo'}`; if (s.hoje.gato) { await aviso(t, g ? 'A cota de carinho de hoje já foi. A partir daqui, cobra.' : 'Barriga para cima, pedindo mais. O dia tem limite, o amor dele não.', bicho(s.pet)); break; } const i = await fala(t, g ? 'Te encara em silêncio. Pisca devagar.' : 'O rabo já derrubou dois copos.', [{ t: 'Fazer carinho', sub: '30 min, alivia o estresse' }, { t: g ? 'Brincar de laser' : 'Jogar a bolinha', sub: '30 min, alivia mais e cansa um pouco' }], bicho(s.pet), true); if (i >= 0) { chips(R.gato(s)); if (i === 1) chips(R.aplica(s, { estresse: -4, energia: -4 })); som('certo'); } break; }
      case 'porta': { if (s.local === 'pais') { const i = await fala('Aonde vamos?', '"Já vai? Leva um pote de comida!"', [{ t: 'Voltar para a sua casa', sub: R.viagem(s) === 1 ? '1h' : '30 min' }, { t: 'Rua', sub: 'Padaria, lojas e a praça' }], s.familia.mae, true); if (i === 0) await viajar('casa'); if (i === 1) await viajar('rua', true); break; } const m = R.aulaAgora(s), pres = s.matriculas.filter(x => R.CURSOS[x.id].turno !== 'online'), o: [Escolha, () => Promise<unknown>][] = [];
        for (const x of pres) { const n = nomeAula(x), ja = s.hoje.aulas.includes(x.id), noite = R.CURSOS[x.id].turno === 'noite'; if (noite) { o.push([{ t: m === x ? 'Faculdade' : `Campus da ${sigla(s)}`, sub: m === x ? `${sigla(s)}, aula às 18:00. ${trajeto()}` : campusAberto() ? `${ja ? 'A aula de hoje já foi' : R.util(s.dia) ? 'A aula é às 18:00' : 'Hoje não tem aula'}, mas o campus está aberto. ${trajeto()}` : 'O portão abre das 7:00 às 22:00', dis: m !== x && !campusAberto() }, () => irCampus()]); continue; } o.push([{ t: n === 'escola' ? 'Escola' : 'Faculdade', sub: ja ? 'A aula de hoje já foi' : !R.util(s.dia) ? 'Hoje não tem aula' : m === x ? `Instituto Ada, aula às 7:00. ${trajeto()}` : 'O portão já fechou', dis: m !== x }, () => viajar('escola')]); }
        o.push([{ t: 'Trabalho', sub: textoTrampo(), dis: !podeTrampo() }, irTrabalho], ...opSede(), [{ t: 'Rua', sub: 'Padaria, lojas e a praça' }, () => viajar('rua', true)], [{ t: 'Centro', sub: `Recepção das empresas. ${trajeto()}` }, () => viajar('centro')], ...(s.casa >= 0 && s.pais === 'br' ? [[{ t: 'Casa dos seus pais', sub: trajeto(), dis: s.h < 7 || s.h >= 21.5 }, () => viajar('pais')] as [Escolha, () => Promise<unknown>]] : [])); const i = await fala('Aonde vamos?', '', o.map(x => x[0]), null, true); if (i >= 0) await o[i][1](); break; }
      case 'vaga': await aviso('Vaga livre', `Você veio andando pela rua. ${R.CARROS[s.carro].nome}: está na frente da sua casa.`, visto(s)); break;
      case 'minhasede': await irSede(true); break;
      case 'sair': case 'sairaula': { if (s.local === 'sede') { await saiSede(a.id === 'carro'); break; } const vei = a.id === 'carro', esc = s.local === 'escola', T = R.tarefas(s), sub = R.viagem(s) === 1 ? '1h' : '30 min', m = R.aulaAgora(s), o: [Escolha, () => Promise<unknown>][] = [[{ t: 'Ir para casa', sub }, () => viajar('casa')]];
        const uni = faculdade(s); if (esc && podeTrampo()) o.unshift([{ t: 'Ir direto para o trabalho', sub: textoTrampo() }, irTrabalho]); if (!esc && m) o.unshift([{ t: 'Ir direto para a faculdade', sub: `${sigla(s)}, aula às 18:00` }, () => irCampus()]); o.push([{ t: 'Passear na rua de casa', sub }, () => viajar('rua')]); o.push(...opSede(!esc)); if (!esc) o.push([{ t: 'Dar uma volta no Centro', sub: 'É só descer. As outras empresas ficam aqui do lado' }, () => viajar('centro', true)]);
        const i = await fala(vei ? R.CARROS[s.carro].nome : uni ? 'Ponto do circular' : esc ? 'Porta da escola' : 'Elevador', vei ? `Do jeito que você deixou, só com uma folha seca em cima. ${m || (!esc && s.hoje.tickets < T) ? 'O dia aqui ainda não acabou.' : 'Aonde vamos?'}` : uni ? (m ? 'A aula de hoje ainda não foi. O circular espera, o professor Turing não.' : 'O circular é de graça, dá a volta no campus inteiro e chega quando quer.') : esc ? (m ? 'A aula ainda nem começou.' : s.h < 11 && s.hoje.aulas.includes('medio') && !s.hoje.aulas.includes('segunda') ? 'Ainda tem a segunda parte da manhã. O portão está aberto, a consciência é sua.' : 'O sinal tocou. Liberdade.') : s.hoje.tickets < T ? `Você resolveu ${s.hoje.tickets} de ${T} hoje.` : 'Dia entregue. Bora.', o.map(x => x[0]), null, true); if (i >= 0) await o[i][1](); break; }
      case 'carteira': { const m = R.aulaAgora(s); if (m) await aula(m); else if (faculdade(s)) await ouvinte(s); else if (s.matriculas.some(m => m.id === 'medio') && s.h < 11.5 && s.hoje.aulas.includes('medio') && !s.hoje.aulas.includes('segunda')) await segundaParte(s); else await aviso('Sua carteira', 'A aula de hoje acabou. Alguém escreveu "undefined" na madeira.', visto(s)); break; }
      case 'impressora': { if (s.hoje.papo.includes('imp')) { await aviso('A impressora', 'Ela está carregando desde cedo. Melhor não fazer contato visual.'); break; } if (await fala('A impressora', 'PC LOAD LETTER. Ninguém nunca soube o que isso quer dizer.', [{ t: 'Dar um tapinha técnico', sub: 'Pode dar certo' }], null, true) === 0) { s.hoje.papo.push('imp'); const ok = Math.random() < .5; som(ok ? 'certo' : 'errado'); chips(R.aplica(s, ok ? { desempenho: 1, estresse: -4 } : { estresse: 4 })); await aviso('A impressora', ok ? 'Ela voltou! O andar inteiro bateu palma.' : 'Agora ela só imprime em alemão.'); } break; }
      case 'mesa': { const T = R.tarefas(s); if (s.hoje.tickets >= T) await aviso(a.nome, T === 1 ? 'Sua tarefa de hoje já foi. Meio período é isso: vai estudar.' : 'Você já entregou tudo de hoje. A chefia prefere que você descanse.', visto(s)); else await trabalho(); break; }
      case 'cafe': chips(R.cafe(s)); som('certo'); break;
      case 'entrar': await viajar('casa', true); break; case 'lojapc': await painel('Info da Esquina', (c, fim) => { const d = () => { c.replaceChildren(); loja(s, c, pos, () => { pos.atualiza(); const y = c.scrollTop; d(); c.scrollTop = y; }); }; void fim; d(); }); break;
      case 'roupas': await painel('Drip.js', c => { const d = () => { const y = c.scrollTop; c.replaceChildren(); guarda(s, c, () => { pos.atualiza(); d(); }); c.scrollTop = y; }; d(); }); break;
      case 'autoze': await painel('Auto Zé', c => { const d = () => { c.replaceChildren(); garagem(s, c, pos, () => { pos.atualiza(); d(); }); }; d(); }); break;
      case 'melon': await painel('WeMelon Store', c => { const d = () => { const y = c.scrollTop; c.replaceChildren(); melon(s, c, () => { pos.atualiza(); d(); }); c.scrollTop = y; }; d(); }); break;
      case 'uflh': { const m = R.aulaAgora(s), n = !!m && R.CURSOS[m.id].turno === 'noite', i = await fala(universidade(s), 'Pública, gratuita e aberta para o bairro inteiro. O bandejão cheira daqui.', [{ t: n ? 'Entrar para a aula' : 'Dar uma volta no campus', sub: n ? 'Aula às 18:00' : campusAberto() ? 'Pátio, bandejão, biblioteca e capivara' : 'O portão abre das 7:00 às 22:00', dis: !n && !campusAberto() }, { t: 'Secretaria', sub: 'Cursos, matrícula e diplomas' }], TURING.look, true); if (i === 0) await irCampus(true); if (i === 1) await abrirCel('estudos'); break; }
      case 'campus': { const x = R.aulaAgora(s), m = x && R.CURSOS[x.id].turno === 'manhã' ? x : null, i = await fala(nomeEscola(), 'Escola das 7:00 ao meio-dia. O porteiro sabe o nome de todo mundo, e o da sua mãe também.', [{ t: 'Entrar para a aula', sub: m ? 'Ainda dá tempo' : 'Nenhuma aula sua agora', dis: !m }, { t: 'Secretaria', sub: 'Cursos, matrícula e diplomas' }], CARAS.ivone, true); if (i === 0) await viajar('escola', true); if (i === 1) await abrirCel('estudos'); break; }
      case 'ponto': case 'carro': { const vei = a.id === 'carro', centro = s.local === 'centro', m = R.aulaAgora(s), manha = !!m && R.CURSOS[m.id].turno === 'manhã', noite = s.matriculas.some(x => R.CURSOS[x.id].turno === 'noite'), o: [Escolha, () => Promise<unknown>][] = [[{ t: 'Ir para o trabalho', sub: textoTrampo(), dis: !podeTrampo() }, irTrabalho]];
        if (vei && !centro && manha) o.unshift([{ t: 'Ir para a escola', sub: 'Fica no fim da rua, e tem onde parar' }, () => viajar('escola', true, false, true)]); if (vei && !centro && noite) o.push([{ t: `Ir para o campus da ${sigla(s)}`, sub: campusAberto() ? 'Fica no fim da rua, e tem estacionamento' : 'O portão abre das 7:00 às 22:00', dis: !campusAberto() }, () => irCampus(true, true)]);
        o.push(...opSede(centro)); o.push(centro ? [{ t: 'Voltar para casa', sub: trajeto() }, () => viajar('casa')] : [{ t: 'Ir para o Centro', sub: `Recepção das empresas. ${trajeto()}` }, () => viajar('centro')]); if (centro) o.push([{ t: 'Descer na rua de casa', sub: trajeto() }, () => viajar('rua')]);
        const i = await fala(a.nome, vei ? R.CARROS[s.carro].nome + '. ' + R.CARROS[s.carro].desc : '"Já, já ele passa", diz a placa, desde 2011.', o.map(x => x[0]), null, true); if (i >= 0) await o[i][1](); break; }
      case 'par': { const p = s.par!, P = quem(s, p), ja = s.hoje.papo.includes(p), i = await fala(P.nome, um(P.casa), [{ t: 'Ver uma série abraçados', sub: ja ? 'Vocês já curtiram isso hoje' : '1h', dis: ja }, { t: 'Conversar sobre a vida', sub: ja ? 'Fica para amanhã' : '30 min', dis: ja }, { t: 'Sair para um encontro', sub: s.hoje.papo.includes('encontro') ? 'Vocês já saíram hoje' : 'Vocês vão juntos, agora', dis: s.hoje.papo.includes('encontro') }], P.look, true); if (i === 2) { if (await combinar(s, p, 'encontro')) await passear(); } if (i === 0) { s.h += 1; s.hoje.papo.push(p); s.hoje.carinho = true; chips([afeto(s, p, 5), ...R.aplica(s, { estresse: -12, energia: 3 })]); } if (i === 1) await paquera(p); break; }
      default: if (a.id.startsWith('filho')) await filho(+a.id.slice(5)); else if (a.id.startsWith('emp')) { const e = doCentro(s)[+a.id.slice(3)]; await recepcao(s, e, pos, s.emprego?.empresa === e && podeTrampo() ? () => viajar('escritorio', true) : null); } else if (a.id.startsWith('dica')) await aviso(a.nome, um(DICAS), a.look); else if (a.id in PAQUERAS || pessoaDe(s, a.id as Pid)) await paquera(a.id as Pid); else if (a.id.startsWith('uni_') && a.look) await falaUni(s, a.id, a.nome, a.look); else if (a.look) await colega(a, a.look);
    }
    await passear(); await depois();
  } finally { solta(true); }
}

let animCapa = 0;
function menuInicial() {
  ocupado = true; if (mundo) mundo.livre = false; document.body.classList.add('no-menu'); $('#inicio').hidden = false; const sv = carregar(), cv = $<HTMLCanvasElement>('#capa'); let t = 0;
  const p = () => { const z = innerWidth < 640 ? 1.5 : Math.max(1.5, Math.round(innerWidth / 640)), w = Math.ceil(innerWidth / z), h = Math.ceil(innerHeight / z); cv.width = w; cv.height = h; cv.getContext('2d')!.drawImage(capa(w, h, t++), 0, 0); }; p(); clearInterval(animCapa); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) animCapa = window.setInterval(p, 600); onresize = p;
  $('#menu').replaceChildren(...[sv && botao(`Continuar: ${sv.nome}, ${R.anos(sv)} anos`, () => { ligar(); s = sv; void entrar(false); }, 'forte'), botao('Nova vida', async () => { ligar(); if (sv && await fala('Começar do zero?', `Isso substitui a vida de ${sv.nome} quando o jogo novo salvar.`, [{ t: 'Voltar' }, { t: 'Criar outra pessoa' }]) !== 1) return; $('#inicio').hidden = true; clearInterval(animCapa); criar(x => { s = x; abastecer(s, 6); mensagensDoDia(s); void entrar(true); }, menuInicial); }, sv ? 'op' : 'forte'), conta.botaoMenu()].filter((x): x is HTMLButtonElement => !!x));
}
const INTRO: Record<R.ComecoId, string> = { estudante: 'Escola às sete da manhã, código escondido à tarde.', aprendiz_ti: 'Jovem aprendiz no suporte da RedeBoa: escola de manhã, impressora à tarde.', aprendiz_dev: 'Jovem aprendiz na Nuvemzinha: escola de manhã, código à tarde.', estagio_ti: 'Estágio no suporte da RedeBoa: metade do dia estudando, metade perguntando se está na tomada.', estagio_dev: 'Estágio de dev na Nuvemzinha: um ticket por dia e muita dúvida boa.', facul: '‹Calouro|Caloura› de Ciência da Computação. As aulas são à noite, na UFLH.', ti: 'Todo mundo começa em algum lugar. O seu é o suporte da RedeBoa.', dev: 'Um contrato de 30 dias na Nuvemzinha para provar que você dá conta.', padaria: 'De dia, o balcão do seu Osmar. No resto do tempo, código.', freela: 'Sem chefe, sem crachá e sem salário. Só você e os clientes com pressa.' };
async function entrar(novo: boolean) {
  tratar(s.sexo === 'f'); $('#inicio').hidden = true; document.body.classList.remove('no-menu'); clearInterval(animCapa); onresize = null; mundo.montar(s); hud(s); solta(false);
  if (s.flags.perguntaSexo) { const i = await fala('Uma pergunta nova', `Agora dá para jogar como mulher ou como homem. E ${s.nome}?`, [{ t: 'É mulher' }, { t: 'É homem' }], visto(s)); s.sexo = i ? 'm' : 'f'; s.flags.perguntaSexo = 0; tratar(!i); salvar(); }
  if (novo) { await aviso('localhost', `${INTRO[s.comeco as R.ComecoId]} ${s.casa < 0 ? 'Você mora com os seus pais' : 'Você mora na Kitnet 3000'}, com ${s.pet.nome} e um notebook lenhado que só liga na tomada. Sem PC, sem videogame, com muita ideia.`, visto(s)); await fala('Como jogar', 'Toque no chão para andar e nas coisas para usar, ou use as setas e a tecla E. O celular fica no canto: no teclado, a tecla C pega e guarda. Ele tem o Falaí para conversar, o YouTuto para aprender, rede social, vagas e lojas. As pessoas têm rotina: cada uma está num lugar conforme a hora. Cuide de duas barras: energia e estresse. Cada 40 dias fazem um ano da sua vida.', [{ t: 'Entendi' }], visto(s)); }
  if (s.flags.firmaNova && s.firma) { s.flags.firmaNova = 0; await painel(`Novidade na ${s.empresa}`, (c, fim) => c.append(el('p', {}, `Sua empresa ganhou níveis, clientes e sede. Pelo que você já fez, ela começa no nível ${E.nivelFirma(s)}.`), el('ul.resumo', {}, ...COMO.map(t => el('li', {}, t))), el('p', {}, 'Está tudo no computador de casa e no app Empresa, no celular.'), botao('Entendi', () => fim(), 'forte')), false); if (!s.firma.ped.length) E.proposta(s); }
  if (s.dia === 1 || s.h === R.acorda(s)) await manha(); else await correio(s); await depois(); solta(true);
}
function boot() {
  mundo = new Mundo(); mundo.aoChegar = a => void agir(a); mundo.aoPerto = a => { const b = $('#acao'); b.hidden = !a || ocupado; if (a) $('#acaot').textContent = a.nome; };
  mundo.pronto = () => { $('#carregando').hidden = true; void conta.abrir(menuInicial, () => !$('#inicio').hidden); };
  const dpr = () => window.devicePixelRatio || 1, jogo = new Phaser.Game({ type: Phaser.AUTO, parent: 'tela', backgroundColor: '#3a2546', pixelArt: true, scale: { mode: Phaser.Scale.NONE, width: Math.round(innerWidth * dpr()), height: Math.round(innerHeight * dpr()), zoom: 1 / dpr() }, scene: mundo, audio: { noAudio: true }, banner: false, fps: { target: 60 } });
  const ajusta = () => { if (!jogo.isBooted || !jogo.canvas) return; jogo.scale.setZoom(1 / dpr()); jogo.scale.resize(Math.round(innerWidth * dpr()), Math.round(innerHeight * dpr())); };
  addEventListener('resize', ajusta); jogo.events.once('ready', ajusta);
  $('#acao').onclick = () => { if (!ocupado && mundo.perto) mundo.ir(mundo.perto); };
  $('#cel').onclick = async () => { if (ocupado) return; solta(false); try { await abrirCel(); if ($('#inicio').hidden) { await passear(); await depois(); } } finally { if ($('#inicio').hidden) solta(true); } };
  addEventListener('keydown', e => { if (ocupado || e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).matches?.('input')) return; if (e.key.toLowerCase() === 'e' || e.key === 'Enter') { e.preventDefault(); $('#acao').click(); } if (e.key.toLowerCase() === 'c' && !e.repeat) $('#cel').click(); });
  addEventListener('pointerdown', ligar); addEventListener('keydown', ligar);
  // Um presente para quem abre o console.
  Object.assign(window, { jogo: { get estado() { return s; }, ir: (id: string) => { const a = mundo.alvos.find(a => a.id === id); if (a && !ocupado) mundo.ir(a); }, recarregar: () => { mundo.montar(s, true); hud(s); }, get livre() { return !ocupado; }, farda: () => farda(s)?.nome || '', mundo } });
}
Promise.all(['"Pixelify Sans"', 'VT323', '"Jersey 10"'].map(f => document.fonts.load('16px ' + f))).catch(() => {}).then(boot);
