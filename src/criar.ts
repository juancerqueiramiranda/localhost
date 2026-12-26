// Criação de personagem em cinco passos: você, idade e começo, jeito, família e alguém especial.
import { parente, pessoa } from './art';
import { bicho, PELAGENS } from './coisas';
import { CURSOSAMOR, ONDE, type Amor } from './amor';
import { kits, type Veste } from './estilo';
import * as R from './state';
import type { Attr, Look, State } from './state';
import { botao, el, painel, tratar } from './ui';
import { opcoesVisual } from './visual';

const um = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const ROUPAS = (x: R.Sexo): { nome: string; v: Veste }[] => [...kits(x), { nome: 'Vestido', v: { tronco: 'vestido' } }, { nome: 'Blusinha', v: { tronco: 'cropped', pernas: 'rasgada' } }, { nome: 'Social', v: { tronco: 'terno', pernas: 'alfaiataria' } }, { nome: 'Jaqueta jeans', v: { tronco: 'jeans', pernas: 'rasgada', pes: 'canoalto' } }];
const NOMESPET = { gato: ['Null', 'Pixel', 'Café', 'Miau.exe', 'Bug'], cachorro: ['Caramelo', 'Byte', 'Pingado', 'Loop', 'Au.exe'] }, NOMESAMOR = {  f: ['Luna', 'Marina', 'Isa', 'Clara', 'Yasmin'], m: ['Caio', 'Pedro', 'Leo', 'Davi', 'Ian'].map(n => ({ Caio: 'Enzo', Davi: 'Luan' }[n] || n)) };

const PADRAO: Record<R.Sexo, Partial<Look>> = { f: { cabelo: 8, cilios: true, corpo: 1, barba: 0, veste: { tronco: 'bufante', pernas: 'saiajeans', pes: 'skate', brinco: 'pontinho' } }, m: { cabelo: 17, cilios: false, corpo: 0, barba: 0, batom: 0, veste: {} } };
export function criar(pronto: (s: State) => void, voltar: () => void) {
  let sexo: R.Sexo = 'f';
  const L: Look = { pele: 2, cor: 1, camisa: 0, oculos: false, ...PADRAO.f } as Look, at: Record<Attr, number> = { logica: 2, criatividade: 2, foco: 2, comunicacao: 2 };
  let pts = 5, or: R.Origem = 'autodidata', df: R.Defeito = 'procrastinacao', dir = 0, passo = 0, quem: 'mae' | 'pai' | 'pet' = 'mae', idade = 18, comeco: R.ComecoId = 'ti', casa = 0, mexeu = false, tem = false, namora = false;
  const fam = { mae: { pele: 2, cabelo: 3, cor: 1, camisa: 5, oculos: true, cilios: true, corpo: 1 } as Look, pai: { pele: 2, cabelo: 20, cor: 5, camisa: 2, oculos: false, barba: 2, corpo: 2 } as Look }, pet: R.Pet = { tipo: 'gato', nome: 'Null', cor: 0 };
  const am: Amor = { nome: um(NOMESAMOR.f), sexo: 'f', look: { pele: 3, cabelo: 8, cor: 1, camisa: 5, oculos: false, cilios: true, corpo: 1, veste: { tronco: 'cropped' } }, curso: 'psicologia', onde: 'faculdade', forma: 0, carreira: -1 };
  const combina = () => { for (const [q, cabelo, mais] of [['mae', um([3, 13, 8, 5]), { cilios: true, corpo: 1 }], ['pai', um([20, 4, 9, 0]), { barba: um([0, 1, 2, 3]), corpo: um([0, 2]) }]] as ['mae' | 'pai', number, Partial<Look>][]) Object.assign(fam[q], parente(L), { cabelo }, mais); };
  tratar(true);
  void painel('Criar personagem', (c, fim) => {
    const cv = el('canvas', { width: 34, height: 50 }) as HTMLCanvasElement, legenda = el('b'), corpo = el('div.passo'), abas = el('div.abas'), rodape = el('div.rodape'), nomes: Record<string, HTMLInputElement> = {};
    const campo = (k: string, rot: string, v: string, ph: string, f: (t: string) => void) => { const i = nomes[k] ||= el('input', { id: 'c-' + k, maxlength: 14, placeholder: ph, autocomplete: 'off', value: v }) as HTMLInputElement; i.oninput = () => f(i.value); return el('div.campo', {}, el('label', { for: 'c-' + k }, rot), i); };
    let nome = ''; const menor = () => idade < 18;
    const des = () => {
      const x = cv.getContext('2d')!; x.clearRect(0, 0, 34, 50); const alvo = passo === 3 ? (quem === 'pet' ? null : fam[quem]) : passo === 4 && tem ? am.look : L; legenda.textContent = passo === 3 ? { mae: 'Mãe', pai: 'Pai', pet: pet.nome || 'Seu bicho' }[quem] : passo === 4 && tem ? am.nome || 'Alguém' : nome || 'Você';
      if (!alvo) { const b = bicho(pet, 0); x.drawImage(b, Math.round((34 - Math.min(34, b.width)) / 2), 49 - b.height, Math.min(34, b.width), b.height * Math.min(34, b.width) / b.width); return; }
      if (dir === 3) { x.save(); x.scale(-1, 1); x.drawImage(pessoa(alvo, 'lado', 0), -34, 0); x.restore(); } else x.drawImage(pessoa(alvo, (['baixo', 'lado', 'cima'] as const)[dir], 0), 0, 0);
    };
    const escolhas = <K extends string>(t: string, l: [K, string, string?][], v: K, f: (k: K) => void) => el('fieldset', {}, el('legend', {}, t), el('div.opcoes', {}, ...l.map(([k, n, d2]) => { const b = botao('', () => { f(k); d(); }, 'pil' + (k === v ? ' on' : '')); b.append(el('span', {}, n)); if (d2) b.append(el('small', {}, d2)); b.setAttribute('aria-pressed', String(k === v)); return b; })));
    const cartas = <K extends string>(t: string, m: Record<K, [string, string, string]>, v: K, f: (k: K) => void) => el('fieldset', {}, el('legend', {}, t), el('div.grade', {}, ...(Object.keys(m) as K[]).map(k => { const b = botao('', () => { f(k); d(); }, 'op' + (k === v ? ' on' : '')); b.setAttribute('aria-pressed', String(k === v)); b.append(el('span', {}, m[k][0]), el('small', {}, m[k][1]), el('small.efeito', {}, m[k][2])); return b; })));
    const roupas = (q: Look, l: ReturnType<typeof ROUPAS>) => el('fieldset', {}, el('legend', {}, 'Roupa'), el('div.cabelos', {}, ...l.map(k => { const on = JSON.stringify(q.veste || {}) === JSON.stringify(k.v), b = botao('', () => { q.veste = { ...k.v }; d(); }, 'corte peca' + (on ? ' on' : '')); b.append(pessoa({ ...q, veste: k.v }, 'baixo', 0), el('span', {}, k.nome)); b.setAttribute('aria-pressed', String(on)); return b; })));
    const mudaIdade = (n: number) => { idade = Math.max(14, Math.min(45, n)); const [a, b] = R.COMECOS[comeco].idade; if (idade < a || idade > b) comeco = (Object.keys(R.COMECOS) as R.ComecoId[]).find(k => idade >= R.COMECOS[k].idade[0] && idade <= R.COMECOS[k].idade[1])!; if (menor()) { namora = false; if (!['escola', 'jogo', 'academia'].includes(am.onde)) am.onde = 'escola'; } d(); };
    const PASSOS: [string, () => HTMLElement[]][] = [
      ['Você', () => [el('fieldset', {}, el('legend', {}, 'Quem é você?'), el('div.generos', {}, ...(['f', 'm'] as R.Sexo[]).map(k => { const b = botao('', () => { if (k === sexo) return; sexo = k; tratar(k === 'f'); Object.assign(L, PADRAO[k], { veste: { ...PADRAO[k].veste } }); d(); }, 'genero' + (k === sexo ? ' on' : '')); b.append(pessoa(k === sexo ? L : { ...L, ...PADRAO[k] }, 'baixo', 0), el('span', {}, k === 'f' ? 'Mulher' : 'Homem')); b.setAttribute('aria-pressed', String(k === sexo)); return b; }))),
        campo('nome', 'Nome', nome, 'Seu nome', t => { nome = t; des(); }), roupas(L, kits(sexo)), ...opcoesVisual(L, d, sexo)]],
      ['Idade', () => {
        const at2 = (n: number, r: string) => { const b = botao(r, () => mudaIdade(idade + n), 'mm', idade + n < 14 || idade + n > 45); b.setAttribute('aria-label', `${Math.abs(n)} ${n < 0 ? 'a menos' : 'a mais'}`); return b; }, ks = Object.keys(R.COMECOS) as R.ComecoId[];
        return [el('div.idade', {}, at2(-5, '-5'), at2(-1, '-1'), el('b', {}, `${idade} anos`), at2(1, '+1'), at2(5, '+5')), el('p.dica', {}, menor() ? 'Você ainda está na escola, de manhã. À tarde dá para trabalhar meio período, conforme a idade.' : 'Com 18 anos ou mais, todas as portas estão abertas. Dá para voltar a estudar quando quiser.'),
          el('fieldset', {}, el('legend', {}, 'Como a sua história começa?'), el('div.grade', {}, ...ks.map(k => { const q = R.COMECOS[k], fora = idade < q.idade[0] || idade > q.idade[1], b = botao('', () => { comeco = k; d(); }, 'op' + (k === comeco ? ' on' : ''), fora); b.setAttribute('aria-pressed', String(k === comeco)); b.append(el('span', {}, q.nome), el('small', {}, fora ? (idade < q.idade[0] ? `A partir dos ${q.idade[0]} anos` : `Até os ${q.idade[1]} anos`) : q.desc), fora ? '' : el('small.efeito', {}, q.efeito)); return b; }))),
          menor() ? el('p', {}, 'Você mora na casa dos seus pais.') : escolhas('Onde você mora?', [['0', 'Kitnet 3000', 'Aluguel de R$ 850 por mês'], ['-1', 'Casa dos pais', 'Ajuda de R$ 250 por mês']], String(casa) as '0' | '-1', k => (casa = +k))];
      }],
      ['Jeito', () => [cartas('Origem', R.ORIGENS, or, k => (or = k)), cartas('Defeito (todo mundo tem um)', R.DEFEITOS, df, k => (df = k)), el('fieldset', {}, el('legend', {}, `Atributos: ${pts} ${pts === 1 ? 'ponto' : 'pontos'} para distribuir`), ...(Object.keys(at) as Attr[]).map(a => { const menos = botao('-', () => { at[a]--; pts++; d(); }, 'mm', at[a] <= 1), mais = botao('+', () => { at[a]++; pts--; d(); }, 'mm', !pts || at[a] >= 6); menos.setAttribute('aria-label', 'Menos ' + R.ATTRS[a][0]); mais.setAttribute('aria-label', 'Mais ' + R.ATTRS[a][0]); return el('div.ponto', {}, el('div', {}, el('b', {}, R.ATTRS[a][0]), el('small', {}, R.ATTRS[a][1])), menos, el('b.val', {}, String(at[a])), mais); }))]],
      ['Família', () => [escolhas('Quem você quer montar?', [['mae', 'Mãe'], ['pai', 'Pai'], ['pet', 'Seu bicho']], quem, k => (quem = k)), ...(quem === 'pet' ? [
        escolhas('Gato ou cachorro?', [['gato', 'Gato'], ['cachorro', 'Cachorro']], pet.tipo, k => { if (NOMESPET[pet.tipo].includes(pet.nome)) { pet.nome = NOMESPET[k][0]; if (nomes.pet) nomes.pet.value = pet.nome; } pet.tipo = k; pet.cor = 0; }), campo('pet', 'Nome do bicho', pet.nome, 'Null', t => { pet.nome = t; des(); }),
        el('fieldset', {}, el('legend', {}, 'Pelagem'), el('div.cabelos', {}, ...PELAGENS[pet.tipo].map(([n], i) => { const b = botao('', () => { pet.cor = i; d(); }, 'corte bicho' + (i === pet.cor ? ' on' : '')); b.append(bicho({ ...pet, cor: i }, 0), el('span', {}, n)); b.setAttribute('aria-pressed', String(i === pet.cor)); return b; })))]
        : [botao('Parecidos comigo', () => { mexeu = true; combina(); d(); }, 'op'), ...opcoesVisual(fam[quem], () => { mexeu = true; d(); }, quem === 'mae' ? 'f' : 'm'), roupas(fam[quem], ROUPAS(quem === 'mae' ? 'f' : 'm'))])]],
      [menor() ? 'Amizade' : 'Alguém', () => [el('p', {}, menor() ? 'Quer criar uma pessoa importante da sua história? Enquanto você for menor de idade, é só amizade.' : 'Quer criar uma pessoa especial? Pode ser mulher ou homem, amizade ou namoro. Ela estuda alguma coisa, um dia se forma, e a profissão muda a vida de vocês. Se preferir, conheça alguém jogando: cada pessoa da rua se interessa por homens, por mulheres ou pelos dois.'),
        escolhas('', [['n', 'Deixar para o destino'], ['s', 'Criar essa pessoa']], tem ? 's' : 'n', k => (tem = k === 's')), ...(!tem ? [] : [
          campo('amor', 'Nome', am.nome, 'Nome', t => { am.nome = t; des(); }), escolhas('Tratar por', [['f', 'Ela'], ['m', 'Ele']], am.sexo, k => { if (k === am.sexo) return; const pad = NOMESAMOR[am.sexo].includes(am.nome); am.sexo = k; if (pad) { am.nome = um(NOMESAMOR[k]); nomes.amor.value = am.nome; } am.look = k === 'f' ? { ...am.look, cabelo: 8, cilios: true, corpo: 1, barba: 0, veste: { tronco: 'cropped' } } : { ...am.look, cabelo: 9, cilios: false, corpo: 0, veste: {} }; }),
          el('fieldset', {}, el('legend', {}, menor() ? 'O que essa pessoa quer cursar?' : 'O que essa pessoa estuda?'), el('div.grade', {}, ...Object.entries(CURSOSAMOR).map(([k, q]) => { const b = botao('', () => { am.curso = k; d(); }, 'op' + (k === am.curso ? ' on' : '')); b.setAttribute('aria-pressed', String(k === am.curso)); b.append(el('span', {}, q.nome), el('small', {}, 'Pode virar: ' + q.carreiras.map(x => x[am.sexo].toLowerCase()).join(', '))); return b; }))),
          escolhas('Como vocês se conheceram?', Object.entries(ONDE).filter(([k]) => !menor() || ['escola', 'jogo', 'academia'].includes(k)).map(([k, v]) => [k, v[0]] as [string, string]), am.onde, k => (am.onde = k)), ...(menor() ? [] : [escolhas('Hoje vocês', [['n', 'São amigos'], ['s', 'Já namoram']], namora ? 's' : 'n', k => (namora = k === 's'))]),
          ...opcoesVisual(am.look, d, am.sexo), roupas(am.look, ROUPAS(am.sexo))])]],
    ];
    const vai = (n: number) => { if (passo === 0 && !mexeu) combina(); passo = n; dir = 0; d(); c.scrollTop = 0; };
    const comecar = () => { while (pts > 0) { let deu = false; for (const a of Object.keys(at) as Attr[]) if (pts && at[a] < 6) { at[a]++; pts--; deu = true; } if (!deu) break; } if (!mexeu) combina(); pet.nome = pet.nome.trim() || NOMESPET[pet.tipo][0]; am.nome = am.nome.trim() || um(NOMESAMOR[am.sexo]); const s = R.novo(nome, L, or, df, at, { idade, comeco, casa: menor() ? -1 : casa, pet, familia: fam, amor: tem ? am : null, namora: tem && namora && !menor(), sexo }); fim(); pronto(s); };
    const d = () => {
      des(); const y = c.scrollTop; abas.replaceChildren(...PASSOS.map(([t], i) => { const nm = i === 4 ? (menor() ? 'Amizade' : 'Alguém') : t, b = botao(nm, () => vai(i), 'aba' + (i === passo ? ' on' : '')); b.setAttribute('aria-current', i === passo ? 'step' : 'false'); return b; })); corpo.replaceChildren(...PASSOS[passo][1]());
      rodape.replaceChildren(botao(passo ? 'Voltar' : 'Sair', () => { if (passo) vai(passo - 1); else { fim(); voltar(); } }, 'op'), passo < 4 ? botao('Próximo', () => vai(passo + 1), 'forte') : botao('Começar a vida', comecar, 'forte')); c.scrollTop = y;
    };
    c.append(abas, el('div.criar', {}, el('div.boneco', {}, el('div.palco', {}, cv), el('div.legenda', {}, legenda, botao('Girar', () => { dir = (dir + 1) % 4; des(); }, 'pil'))), corpo), rodape); d();
  }, false, 'largo');
}
