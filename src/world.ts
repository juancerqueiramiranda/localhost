// O mapa em pixel: monta cada lugar, anda pelo chão e avisa o que está por perto.
import { bicho, brilho, carro, centro, comodo, ESCRITORIO, escuro, lotes, LRUA, moveis, PAISES, pessoa, rua, SALA, sombra, SUPORTE, TEMASCASA, type Dir, type Enfeite } from './art';
import { anos, aulaAgora, idade, trilha, type Look, type State } from './state';
import { PAQUERAS, quem } from './data';
import type { Pid } from './state';
import { som } from './audio';

export interface Alvo { look?: Look; id: string; nome: string; tx: number; ty: number; x: number; y: number }
interface Ator { s: Phaser.GameObjects.Image; k: string; dir: Dir; flip: boolean }
export type Npc = 'davi' | 'caio' | 'regina' | 'marli' | 'wes' | 'ivone' | 'nanda';
export const NPCS: Record<Npc, Look> = {
  davi: { pele: 3, cabelo: 1, cor: 0, camisa: 1, oculos: false, veste: { fone: 'concha' } }, caio: { pele: 0, cabelo: 0, cor: 3, camisa: 6, oculos: true, veste: { tronco: 'moletompreto', pulso: 'smart' } }, regina: { pele: 4, cabelo: 3, cor: 0, camisa: 3, oculos: false, cilios: true, corpo: 1, veste: { pernas: 'alfaiataria', pescoco: 'prata' } },
  marli: { pele: 2, cabelo: 13, cor: 4, camisa: 1, oculos: true, cilios: true, corpo: 2, veste: { tronco: 'polo' } }, wes: { pele: 4, cabelo: 9, cor: 0, camisa: 1, oculos: false, barba: 1, veste: { tronco: 'polo', pernas: 'cargo' } }, ivone: { pele: 1, cabelo: 3, cor: 5, camisa: 4, oculos: true, cilios: true, corpo: 1, veste: { tronco: 'vestido' } }, nanda: { pele: 3, cabelo: 8, cor: 1, camisa: 5, oculos: false, cilios: true, veste: { tronco: 'uniforme' } },
};

export class Mundo extends Phaser.Scene {
  eu!: Ator; pe!: Phaser.GameObjects.Image; px = 5; py = 6; W = 15; H = 10; bloq = new Set<string>(); alvos: Alvo[] = []; perto: Alvo | null = null;
  caminho: [number, number][] = []; destino: Alvo | null = null; andando = false; livre = false; s!: State; seta!: Phaser.GameObjects.Image; luz!: Phaser.GameObjects.Rectangle; brilhos: Phaser.GameObjects.Image[] = [];
  bichos: { a: Phaser.GameObjects.Image; t: number }[] = []; teclas!: Record<string, Phaser.Input.Keyboard.Key>; fundo!: Phaser.GameObjects.TileSprite; q = 0; n = 0;
  aoChegar: (a: Alvo) => void = () => {}; aoPerto: (a: Alvo | null) => void = () => {}; pronto: () => void = () => {};
  constructor() { super('mundo'); }
  create() {
    this.teclas = this.input.keyboard!.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT', false) as Record<string, Phaser.Input.Keyboard.Key>;
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => { if (this.livre) this.clique(p.worldX, p.worldY); });
    this.scale.on('resize', () => this.camera()); this.pronto();
  }
  tex(k: string, c: HTMLCanvasElement) { if (this.textures.exists(k)) this.textures.remove(k); this.textures.addCanvas(k, c); return k; }
  /** A arte tem o dobro da resolução do mapa: cada desenho entra pela metade. */
  poe(k: string, c: HTMLCanvasElement, x: number, y: number, depth = y) { this.tex(k, c); return this.add.image(x - .5, y + .5, k).setOrigin(0, 1).setDepth(depth).setScale(.5); }
  chao(x: number, y: number, w: number, h = 7) { const k = 'sb' + Math.round(w) + 'x' + h; if (!this.textures.exists(k)) this.tex(k, sombra(Math.round(w * 2), h * 2)); return this.add.image(x, y, k).setScale(.5).setDepth(-800); }
  movel(k: string, x: number, y: number, col?: [number, number, number, number], alvo?: [string, string, number, number]) {
    const c = moveis[k](this.s), im = this.poe('m' + this.n++, c, x, y); if (col) this.fecha(...col); if (y > 48) this.chao(x + c.width / 4, y - 1, c.width / 2 + 5, 6);
    if (alvo) this.alvos.push({ id: alvo[0], nome: alvo[1], tx: alvo[2], ty: alvo[3], x: x + c.width / 4 - .5, y: y - c.height / 2 }); return im;
  }
  fecha(x: number, y: number, w: number, h: number) { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) this.bloq.add(x + i + ',' + (y + j)); }
  ator(k: string, l: Look, tx: number, ty: number, kid = false): Ator { for (const d of ['baixo', 'cima', 'lado'] as Dir[]) for (const q of [0, 1, 2]) this.tex(`${k}-${d}-${q}`, pessoa(l, d, q, kid)); const im = this.add.image(tx * 16 + 8, ty * 16 + 15, k + '-baixo-0').setOrigin(.5, 1).setDepth(ty * 16 + 15).setScale(.5); return { s: im, k, dir: 'baixo', flip: false }; }
  npc(id: string, nome: string, l: Look, tx: number, ty: number, ax: number, ay: number, kid = false) { const a = this.ator('n-' + id, l, tx, ty, kid); this.chao(tx * 16 + 8, ty * 16 + 14, 13, 5); this.fecha(tx, ty, 1, 1); this.alvos.push({ id, nome, look: l, tx: ax, ty: ay, x: tx * 16 + 8, y: ty * 16 - 12 }); this.tweens.add({ targets: a.s, scaleY: .485, duration: 700 + tx * 30, yoyo: true, repeat: -1 }); return a; }

  montar(s: State, manter = false) {
    this.s = s; this.tweens.killAll(); this.children.removeAll(true); this.bloq.clear(); this.alvos = []; this.bichos = []; this.brilhos = []; this.caminho = []; this.destino = null; this.andando = false; this.n = 0;
    this.tex('escuro', escuro()); this.fundo = this.add.tileSprite(0, 0, 10, 10, 'escuro').setOrigin(0).setDepth(-9999).setScale(.5);
    const p: [number, number] = s.local === 'casa' ? this.casa(s) : s.local === 'escritorio' ? (trilha(s) === 'ti' ? this.suporte(s) : this.escritorio(s)) : s.local === 'escola' ? this.escola(s) : s.local === 'centro' ? this.centro(s) : this.rua(s);
    if (!manter || this.bloq.has(this.px + ',' + this.py) || this.px >= this.W || this.py >= this.H) [this.px, this.py] = p;
    this.eu = this.ator('eu', s.look, this.px, this.py); this.pe = this.chao(this.eu.s.x, this.eu.s.y - 1, 13, 5).setDepth(-700);
    this.luz = this.add.rectangle(0, 0, this.W * 16, this.H * 16, 0xffffff).setOrigin(0).setDepth(9000).setBlendMode(Phaser.BlendModes.MULTIPLY);
    const c = document.createElement('canvas'); c.width = 18; c.height = 14; const x = c.getContext('2d')!; x.scale(2, 2); x.fillStyle = '#2b1b34'; x.fillRect(0, 0, 9, 4); x.fillRect(1, 4, 7, 1); x.fillRect(2, 5, 5, 1); x.fillRect(3, 6, 3, 1); x.fillStyle = '#f4b942'; x.fillRect(1, 1, 7, 2); x.fillRect(2, 3, 5, 1); x.fillRect(3, 4, 3, 1); x.fillRect(4, 5, 1, 1);
    this.seta = this.add.image(0, 0, this.tex('seta', c)).setDepth(9500).setScale(.5).setVisible(false);
    this.iluminar(); this.camera(true); this.perto = null; this.vizinho(true);
  }
  glow(x: number, y: number, cor: string, e = 1) { const k = 'g' + cor; if (!this.textures.exists(k)) this.tex(k, brilho(cor)); this.brilhos.push(this.add.image(x, y, k).setDepth(9100).setBlendMode(Phaser.BlendModes.ADD).setScale(e * .5)); }
  iluminar() {
    const h = this.s.h, dentro = this.s.local !== 'rua' && this.s.local !== 'centro';
    const cor = h < 16 ? 0xffffff : h < 18 ? 0xffe6cc : h < 19.5 ? 0xe0b8c4 : dentro ? 0x9c8fc4 : 0x7d7dbd;
    this.luz.fillColor = cor; this.brilhos.forEach(b => b.setAlpha(h < 17 ? 0 : h < 19 ? .25 : .5));
  }
  fundoComodo(W: number, H: number, c: HTMLCanvasElement) { this.W = W; this.H = H; this.add.image(0, 0, this.tex('fundo', c)).setOrigin(0).setDepth(-1000).setScale(.5); }
  casa(s: State): [number, number] {
    const pais = s.casa < 0, t = Math.max(0, s.casa), W = pais ? 18 : [15, 19, 22, 25, 28][t], H = pais ? 11 : [10, 11, 12, 12, 13][t], jan: [number, number][] = t === 0 ? [[4.2, 1.6]] : t < 3 ? [[4.3, 1.6], [W - 10, 2.4]] : [[4.3, 1.6], [W - 14, 7]], neve = PAISES[s.pais || 'br'].neve;
    const enf: Enfeite[] = pais ? [['familia', 7.4, 14], ['relogio', 11.2, 16]] : t === 0 ? [['ola', 1.2, 18], ['banda', 7.1, 14], ['flamula', 11.2, 4]] : t < 3 ? [['ola', 1.4, 18], ['banda', 7.2, 14]] : [['mapa', 1.2, 16]];
    this.fundoComodo(W, H, comodo(W, H, TEMASCASA[s.casa], jan, s.h, enf, neve));
    this.movel('mesa', 12, 74, [0, 3, 4, 2], ['pc', s.setup.pc ? 'Computador' : 'Notebook lenhado', 2, 5]); this.movel('cadeira', 32, 92);
    this.tapete(72, 82, t >= 2 ? 60 : 44, 40, pais ? '#e88a3c' : ['#d8433b', '#2f9e8f', '#c2455a', '#3d7fd1', '#c2455a'][t]);
    this.movel('tv', t >= 2 ? 80 : 86, 66, [5, 3, t >= 2 ? 3 : 2, 1], ['tv', s.console ? 'Videogame' : 'TV', 6, 5]);
    if (t === 0) this.movel('puff', 86, 104); else this.movel('sofa', 78, 122, [5, 6, 3, 1]);
    this.movel('estante', (W - 7) * 16 - 2, 66, [W - 7, 3, 1, 1], ['estante', 'Estante de estudos', W - 7, 4]);
    this.movel('geladeira', (W - 5) * 16, 66, [W - 5, 3, 1, 1], ['cozinha', 'Cozinha', W - 5, 4]); this.movel('fogao', (W - 4) * 16, 66, [W - 4, 3, 1, 1]);
    this.poe('porta', moveis.porta(s), (W - 2) * 16 - 2, 48, 40); this.alvos.push({ id: 'porta', nome: 'Porta', tx: W - 2, ty: 3, x: (W - 2) * 16 + 8, y: 12 });
    const casal = s.fase === 'juntos' || s.fase === 'casados' || t > 0, by = H - 2;
    if (casal) this.movel('camacasal', (W - 3) * 16 - 1, by * 16 + 8, [W - 3, by - 2, 3, 3], ['cama', 'Cama', W - 4, by - 1]); else this.movel('cama', (W - 2) * 16 - 2, by * 16 + 8, [W - 2, by - 2, 2, 3], ['cama', 'Cama', W - 3, by - 1]);
    this.movel('planta', 1, (H - 1) * 16, [0, H - 2, 1, 1]);
    if (pais) { this.movel('altar', 8 * 16 + 4, 66, [8, 3, 2, 1]); this.movel('mesajantar', 9 * 16, 132, [9, 7, 3, 1]); this.npc('mae', 'Mãe', s.familia.mae, W - 6, 5, W - 6, 6); this.npc('pai', 'Pai', s.familia.pai, 8, 6, 8, 7); }
    if (t >= 1) this.movel('mesajantar', (W - 9) * 16, 118, [W - 9, 6, 3, 1]);
    if (t >= 2) this.movel('planta', 144, 66, [9, 3, 1, 1]); if (t >= 3) { this.movel('rack', 172, 66, [11, 3, 1, 1]); this.movel('planta', (W - 5) * 16, (H - 1) * 16, [W - 5, H - 2, 1, 1]); }
    s.filhos.forEach((f, i) => { const x = 2 + i * 3; if (idade(s, f) === 'bebê') this.movel('berco', x * 16, (H - 1) * 16, [x, H - 2, 1, 1], ['filho' + i, f.nome, x, H - 3]); else { this.movel('camafilho', x * 16, (H - 1) * 16, [x, H - 3, 1, 2]); this.npc('filho' + i, f.nome, f.look, x + 1, H - 3, x + 1, H - 4, idade(s, f) === 'criança'); } });
    if (s.par && (s.fase === 'juntos' || s.fase === 'casados')) { const P = quem(s, s.par); this.npc('par', P.nome, P.look, W - 8, 5, W - 8, 4 + 0); }
    for (const q of [0, 1, 2, 3]) this.tex('bicho' + q, bicho(s.pet, q)); const g = this.add.image(70, 108, 'bicho0').setOrigin(0, 1).setScale(.5).setDepth(108); this.bichos.push({ a: g, t: 0 }); this.alvos.push({ id: 'gato', nome: s.pet.nome, tx: -1, ty: -1, x: 0, y: 0 });
    this.glow(40, 50, '#4fd0c0', .9); this.glow((W - 4) * 16, 60, '#ffb45c', 1.3); if (s.setup.pc >= 4) this.glow(24, 74, '#d8578a', .7); if (t || pais) this.glow(W * 8, 90, '#ffb45c', 1.6);
    return [W - 3, 5];
  }
  tapete(x: number, y: number, w: number, h: number, c: string) { const r = this.add.rectangle(x, y, w, h, Phaser.Display.Color.HexStringToColor(c).color).setOrigin(0).setDepth(-900); this.add.rectangle(x + 3, y + 3, w - 6, h - 6).setOrigin(0).setStrokeStyle(1, 0xfff3dc).setDepth(-899); return r; }
  escritorio(s: State): [number, number] {
    this.fundoComodo(19, 12, comodo(19, 12, ESCRITORIO, [[4.5, 4], [13, 3]], s.h, [['nuvem', 1.2, 16]], PAISES[s.pais || 'br'].neve));
    this.poe('elev', moveis.elevador(s), 264, 48, 40); this.alvos.push({ id: 'sair', nome: 'Elevador', tx: 17, ty: 3, x: 278, y: 10 });
    this.movel('cafeteira', 8, 66, [0, 3, 3, 1], ['cafe', 'Café', 1, 4]); this.movel('bebedouro', 50, 64, [3, 3, 1, 1]); this.poe('quadro', moveis.quadro(s), 144, 32, 30);
    const lugar = (x: number, y: number) => { this.movel('mesafirma', x * 16 - 4, (y + 1) * 16 + 2, [x, y, 2, 1]); };
    lugar(4, 7); lugar(8, 7); lugar(12, 7); lugar(10, 4);
    this.poe('cad', moveis.cadeira({ ...s, setup: { ...s.setup, cadeira: 1 } }), 69, 112, 100); this.alvos.push({ id: 'mesa', nome: 'Sua mesa', tx: 4, ty: 6, x: 80, y: 98 });
    const casa = s.emprego?.empresa === 'Nuvemzinha'; if (!casa) { const L: Look[] = [{ pele: 1, cabelo: 14, cor: 2, camisa: 7, oculos: true, cilios: true }, { pele: 4, cabelo: 11, cor: 0, camisa: 2, oculos: false }, { pele: 2, cabelo: 13, cor: 5, camisa: 4, oculos: false, cilios: true, veste: { tronco: 'terno' } }]; this.npc('colega1', 'Colega de time', L[0], 8, 6, 8, 8); this.npc('colega2', 'Colega de time', L[1], 12, 6, 12, 8); this.npc('chefe', 'Liderança', L[2], 13, 4, 14, 4); }
    if (casa && !s.equipe.includes('davi')) this.npc('davi', 'Davi', NPCS.davi, 8, 6, 8, 8); if (casa && !s.equipe.includes('caio')) this.npc('caio', 'Caio', NPCS.caio, 12, 6, 12, 8);
    // Regina fica de pé ao lado da mesa dela
    if (casa) this.npc('regina', 'Regina', NPCS.regina, 13, 4, 14, 4);
    this.movel('reuniao', 24, 180, [2, 10, 3, 1]); this.movel('planta', 280, 188, [17, 10, 1, 1]); this.movel('planta', 1, 122, [0, 6, 1, 1]); this.movel('rack', 246, 186, [15, 10, 2, 1]);
    this.glow(136, 108, '#4fd0c0', .8); this.glow(200, 108, '#4fd0c0', .8);
    return [16, 4];
  }
  /** Sala de T.I.: bancada, servidores e a impressora. */
  suporte(s: State): [number, number] {
    this.fundoComodo(17, 11, comodo(17, 11, SUPORTE, [[10.6, 1.8]], s.h, [['aviso', 5.4, 18], ['nuvem', 8, 18], ['relogio', 13.4, 16]], PAISES[s.pais || 'br'].neve));
    this.poe('elev', moveis.elevador(s), 232, 48, 40); this.alvos.push({ id: 'sair', nome: 'Elevador', tx: 15, ty: 3, x: 246, y: 10 });
    this.movel('rack', 8, 68, [0, 3, 2, 1]); this.movel('rack', 32, 68, [2, 3, 2, 1]); this.movel('cafeteira', 176, 66, [11, 3, 3, 1], ['cafe', 'Café', 12, 4]);
    this.movel('bancada', 5 * 16, 98, [5, 5, 4, 1], ['mesa', 'Sua bancada', 6, 4]); this.movel('mesafirma', 12 * 16 - 4, 8 * 16 + 2, [12, 7, 2, 1]);
    this.movel('impressora', 2 * 16 - 4, 9 * 16, [2, 8, 1, 1], ['impressora', 'A impressora', 2, 7]); this.movel('caixas', 8, 11 * 16 - 2, [0, 10, 2, 1]); this.movel('planta', 15 * 16, 11 * 16 - 2, [15, 10, 1, 1]); this.movel('reuniao', 6 * 16, 10 * 16 + 8, [6, 9, 3, 1]);
    if (s.emprego?.empresa === 'RedeBoa Suporte') { this.npc('marli', 'Marli', NPCS.marli, 13, 6, 14, 6); this.npc('wes', 'Wesley', NPCS.wes, 9, 6, 9, 7); } else { this.npc('chefe', 'Coordenação', { pele: 1, cabelo: 13, cor: 5, camisa: 4, oculos: true, veste: { tronco: 'polo' } }, 13, 6, 14, 6); this.npc('colega1', 'Colega do suporte', { pele: 5, cabelo: 11, cor: 0, camisa: 1, oculos: false, veste: { tronco: 'polo', cabeca: 'bone' } }, 9, 6, 9, 7); } this.glow(24, 40, '#3d9fe0', 1); this.glow(106, 70, '#4fd0c0', .8); return [14, 4];
  }
  /** Sala de aula: de manhã é a escola, à noite é a faculdade. */
  escola(s: State): [number, number] {
    const noite = s.h >= 14; this.fundoComodo(19, 12, comodo(19, 12, SALA, [[12.2, 4]], s.h, [['mapa', .5, 14], ['relogio', 11.2, 16]], PAISES[s.pais || 'br'].neve));
    this.poe('lousa', moveis.lousa(s), 48, 34, 30); this.poe('porta', moveis.porta(s), 270, 48, 40); this.alvos.push({ id: 'sairaula', nome: 'Porta da sala', tx: 17, ty: 3, x: 278, y: 12 });
    this.movel('mesaprof', 24, 70, [1, 3, 3, 1]); this.movel('armarios', 208, 66, [13, 3, 3, 1]);
    const cart = (x: number, y: number) => this.movel('carteira', x * 16 - 3, (y + 1) * 16, [x, y, 1, 1]); for (const y of [6, 9]) for (const x of [3, 6, 9, 12]) cart(x, y);
    this.alvos.push({ id: 'carteira', nome: 'Sua carteira', tx: 9, ty: 7, x: 152, y: 88 }); this.npc('ivone', noite ? 'Professor Turing' : 'Professora Ivone', noite ? { pele: 2, cabelo: 20, cor: 5, camisa: 2, oculos: true, barba: 3, veste: { tronco: 'terno' } } : NPCS.ivone, 5, 4, 6, 4);
    const uni: Look = noite ? { ...NPCS.nanda, veste: { tronco: 'jeans' } } : NPCS.nanda; this.npc('nanda', 'Nanda', uni, 6, 7, 6, 8); this.npc('turma1', 'Colega de sala', { pele: 0, cabelo: 6, cor: 2, camisa: 2, oculos: true, veste: noite ? {} : { tronco: 'uniforme' } }, 3, 7, 3, 8); this.npc('turma2', 'Colega de sala', { pele: 5, cabelo: 11, cor: 0, camisa: 3, oculos: false, veste: noite ? { cabeca: 'bone' } : { tronco: 'uniforme' } }, 12, 10, 13, 10);
    if (s.amor && (noite ? ['escola', 'faculdade'] : ['escola']).includes(s.amor.onde) && !(s.par === 'amor' && s.fase !== 'namoro')) this.npc('amor', s.amor.nome, s.amor.look, 12, 7, 12, 8); this.movel('planta', 17 * 16, 12 * 16 - 2, [17, 11, 1, 1]); this.movel('mesajantar', 14 * 16 + 4, 9 * 16, [14, 8, 3, 1], ['cantina', 'Cantina', 15, 7]); return [16, 4];
  }
  rua(s: State): [number, number] {
    const P = PAISES[s.pais || 'br'], fora = (s.pais || 'br') !== 'br'; this.W = LRUA; this.H = 15; this.add.image(0, 0, this.tex('fundo', rua(s))).setOrigin(0).setDepth(-1000).setScale(.5);
    for (let y = 0; y < 5; y++) this.fecha(0, y, LRUA, 1);
    this.alvos.push({ id: 'entrar', nome: 'Entrar em casa', tx: 3, ty: 5, x: 58, y: 50 }, { id: 'padaria', nome: P.padaria, tx: 13, ty: 5, x: 211, y: 44 }, { id: 'lojapc', nome: P.info, tx: 20, ty: 5, x: 335, y: 44 }, { id: 'autoze', nome: P.auto, tx: 29, ty: 5, x: 477, y: 44 }, { id: 'roupas', nome: 'Drip.js, a loja de roupas', tx: 37, ty: 5, x: 603, y: 44 }, { id: 'melon', nome: 'WeMelon Store', tx: 45, ty: 5, x: 724, y: 34 }, { id: 'campus', nome: P.escola, tx: 52, ty: 5, x: 840, y: 40 });
    this.poe('poste', moveis.poste(s), 116, 108); this.fecha(7, 6, 1, 1); this.poe('poste2', moveis.poste(s), 356, 108); this.fecha(22, 6, 1, 1);
    this.movel('ponto', 484, 110, undefined, ['ponto', 'Ponto de ônibus', 30, 7]);
    if (s.carro >= 0) { const c = carro(s.carro); this.poe('carro', c, 26, 130); this.fecha(2, 7, Math.ceil(c.width / 32), 1); this.chao(26 + c.width / 4, 129, c.width / 2 + 4, 6); this.alvos.push({ id: 'carro', nome: 'Seu veículo', tx: 2, ty: 6, x: 26 + c.width / 4, y: 128 - c.height / 2 }); }
    for (const [x, y] of [[1, 13], [6, 14], [11, 11], [21, 14], [26, 11], [30, 14], [34, 12], [38, 14], [42, 12], [46, 14], [49, 11], [55, 13]]) { this.movel('arvore', x * 16 - 9, (y + 1) * 16 - 2, [x, y, 1, 1]); }
    this.movel('fonte', 240, 194, [15, 11, 3, 1]); this.movel('banco', 130, 190, [8, 11, 2, 1]); this.movel('banco', 356, 190, [22, 11, 2, 1]); this.movel('banco', 640, 190, [40, 11, 2, 1]); this.poe('poste3', moveis.poste(s), 640, 108); this.fecha(40, 6, 1, 1);
    const mora = (p: Pid) => s.par === p && s.fase !== 'namoro', lug: Partial<Record<Pid, [number, number, number, number]>> = { duda: [11, 5, 11, 6], lia: [9, 12, 9, 13], bia: [19, 12, 19, 13], teo: [24, 12, 24, 13], rafa: [28, 6, 27, 6], malu: [47, 6, 47, 7], breno: [39, 5, 39, 6] };
    if (!fora) for (const p of Object.keys(lug) as Exclude<Pid, 'amor'>[]) if (!mora(p)) this.npc(p, PAQUERAS[p].nome, PAQUERAS[p].look, ...lug[p]!);
    if (s.amor && !fora && !mora('amor')) this.npc('amor', s.amor.nome, s.amor.look, 33, 6, 33, 5);
    if (!mora('bia') && !fora) this.poe('dog', bicho({ tipo: 'cachorro', nome: '', cor: 0 }), 322, 206);
    const pombo = document.createElement('canvas'); pombo.width = 10; pombo.height = 8; const x = pombo.getContext('2d')!; x.scale(2, 2); x.fillStyle = '#6d7288'; x.fillRect(0, 1, 4, 2); x.fillStyle = '#4f9a8a'; x.fillRect(3, 0, 2, 2); this.tex('pombo', pombo); for (let i = 0; i < 4; i++) { const p = this.add.image(160 + i * 13, 214 + (i % 2) * 6, 'pombo').setDepth(210).setScale(.5); this.tweens.add({ targets: p, y: '-=1', duration: 300 + i * 70, yoyo: true, repeat: -1, repeatDelay: 500 + i * 200 }); }
    for (const [X, Y] of [[122, 62], [362, 62], [58, 66], [180, 62], [300, 62], [440, 62], [560, 62], [690, 62], [840, 62]]) this.glow(X, Y, '#ffb45c', 1);
    if (P.neve) for (let i = 0; i < 70; i++) { const f = this.add.rectangle(Math.random() * LRUA * 16, Math.random() * 240, 1, 1, 0xffffff).setDepth(8900).setAlpha(.9); this.tweens.add({ targets: f, y: 245, x: '+=14', duration: 5000 + Math.random() * 5000, repeat: -1, onRepeat: () => f.setPosition(Math.random() * LRUA * 16, 0) }); }
    return [3, 5];
  }
  /** Centro: a avenida das empresas. Cada porta é uma recepção. */
  centro(s: State): [number, number] {
    const { W, l } = lotes(s), neve = PAISES[s.pais || 'br'].neve; this.W = W; this.H = 15; this.add.image(0, 0, this.tex('fundo', centro(s))).setOrigin(0).setDepth(-1000).setScale(.5); for (let y = 0; y < 5; y++) this.fecha(0, y, W, 1);
    l.forEach((o, i) => { this.alvos.push({ id: 'emp' + i, nome: o.e, tx: o.porta, ty: 5, x: (o.x + o.w / 2) / 2, y: 50 }); this.glow((o.x + o.w / 2) / 2, 66, '#ffb45c', 1); });
    const px = Math.floor(W / 2) - 1; this.movel('ponto', px * 16 + 4, 110, undefined, ['ponto', 'Ponto de ônibus', px, 7]);
    if (s.carro >= 0) { const c = carro(s.carro), cx = (px - 9) * 16; this.poe('carro', c, cx, 130); this.fecha(px - 9, 7, Math.ceil(c.width / 32), 1); this.chao(cx + c.width / 4, 129, c.width / 2 + 4, 6); this.alvos.push({ id: 'carro', nome: 'Seu veículo', tx: px - 9, ty: 6, x: cx + c.width / 4, y: 128 - c.height / 2 }); }
    for (let i = 0, x = 3; x < W - 3; i++, x += 7) { const y = [13, 11, 14, 12][i % 4]; this.movel('arvore', x * 16 - 9, (y + 1) * 16 - 2, [x, y, 1, 1]); } for (let x = 6; x < W - 4; x += 14) { this.movel('banco', x * 16 + 2, 190, [x, 11, 2, 1]); this.poe('poste' + x, moveis.poste(s), (x + 3) * 16 + 4, 108); this.fecha(x + 3, 6, 1, 1); this.glow((x + 3) * 16 + 10, 62, '#ffb45c', 1); }
    this.movel('fonte', Math.floor(W / 2) * 16, 194, [Math.floor(W / 2), 11, 3, 1]);
    const gente: [string, Look, number, number][] = [['Pessoa de terno', { pele: 1, cabelo: 4, cor: 1, camisa: 2, oculos: true, veste: { tronco: 'terno' } }, 14, 6], ['Candidata nervosa', { pele: 4, cabelo: 23, cor: 0, camisa: 3, oculos: false, cilios: true, corpo: 1, veste: { tronco: 'cardigan', pernas: 'saialonga' } }, Math.floor(W * .62), 6], ['Estagiário com café', { pele: 2, cabelo: 17, cor: 0, camisa: 1, oculos: false, veste: { bolsa: 'mochila' } }, Math.floor(W * .84), 6]];
    gente.forEach(([n, L, x, y], i) => { if (!this.bloq.has(x + ',' + y)) this.npc('dica' + i, n, L, x, y, x, y + 1); });
    if (neve) for (let i = 0; i < 70; i++) { const f = this.add.rectangle(Math.random() * W * 16, Math.random() * 240, 1, 1, 0xffffff).setDepth(8900).setAlpha(.9); this.tweens.add({ targets: f, y: 245, x: '+=14', duration: 5000 + Math.random() * 5000, repeat: -1, onRepeat: () => f.setPosition(Math.random() * W * 16, 0) }); }
    return [px, 7];
  }
  /** O zoom é sempre um número inteiro de pixels da tela por pixel do desenho, para nada ficar borrado. */
  camera(ja = false) {
    if (!this.s) return; const d = window.devicePixelRatio || 1, c = this.cameras.main, w = this.scale.width, h = this.scale.height, cw = w / d, ch = h / d, alvo = cw < 640 ? (ch > 520 ? 3 : 2) : Math.max(2, Math.min(cw / 240, (ch - 60) / 165)), z = Math.max(1, Math.round(alvo * d / 2 - .2)) * 2, mw = this.W * 16, mh = this.H * 16;
    c.setZoom(z); const vw = w / z, vh = h / z, mx = Math.max(0, (vw - mw) / 2), my = Math.max((cw < 640 ? 122 : 84) * d / z, (vh - mh) / 2);
    const base = (cw < 640 ? 92 : 14) * d / z; c.setBounds(-mx, -my, Math.max(vw, mw), Math.max(vh, mh + my + base)); c.setRoundPixels(true);
    this.fundo.setPosition(-mx - 64, -my - 96).setSize((Math.max(vw, mw) + 128) * 2, (Math.max(vh, mh) + 200 + my * 2) * 2);
    if (this.eu) c.startFollow(this.eu.s, true, ja ? 1 : .15, ja ? 1 : .15, 0, 8); if (ja && this.eu) c.centerOn(this.eu.s.x, this.eu.s.y);
  }
  ok(x: number, y: number) { return x >= 0 && y >= (this.s.local === 'rua' || this.s.local === 'centro' ? 5 : 3) && x < this.W && y < this.H && !this.bloq.has(x + ',' + y); }
  rota(tx: number, ty: number): [number, number][] | null {
    const ini = this.px + ',' + this.py, de = new Map<string, string>([[ini, '']]), fila: [number, number][] = [[this.px, this.py]]; let melhor = ini, md = 1e9;
    while (fila.length) { const [x, y] = fila.shift()!, d = Math.abs(x - tx) + Math.abs(y - ty); if (d < md) { md = d; melhor = x + ',' + y; } if (!d) break; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = x + a + ',' + (y + b); if (!de.has(k) && this.ok(x + a, y + b)) { de.set(k, x + ',' + y); fila.push([x + a, y + b]); } } }
    const r: [number, number][] = []; for (let k = melhor; k && k !== ini; k = de.get(k)!) r.unshift(k.split(',').map(Number) as [number, number]); return r;
  }
  clique(wx: number, wy: number) {
    let a: Alvo | null = null, d = 22; for (const o of this.alvos) { const g = o.id === 'gato' ? this.bichos[0].a : null, ox = g ? g.x + 8 : o.x, oy = g ? g.y - 6 : o.y + 14, k = Math.hypot(wx - ox, (wy - oy) * .8); if (k < d) { d = k; a = o; } }
    if (a) this.ir(a); else { this.destino = null; this.caminho = this.rota(Math.floor(wx / 16), Math.floor(wy / 16)) || []; }
  }
  ir(a: Alvo) { let { tx, ty } = a; if (a.id === 'gato') { const g = this.bichos[0].a; tx = Math.floor((g.x + 7) / 16); ty = Math.floor(g.y / 16); } this.caminho = this.rota(tx, ty) || []; this.destino = a; if (!this.caminho.length && !this.andando) this.chegou(); }
  chegou() { const d = this.destino; this.destino = null; if (d) { this.livre = false; this.aoChegar(d); } }
  vizinho(forca = false) {
    let m: Alvo | null = null, md = 1.6; for (const a of this.alvos) { let { tx, ty } = a; if (a.id === 'gato') { const g = this.bichos[0].a; tx = (g.x + 7) / 16 - .5; ty = g.y / 16 - .7; } const d = Math.hypot(tx - this.px, ty - this.py); if (d < md) { md = d; m = a; } }
    if (m !== this.perto || forca) { this.perto = m; this.aoPerto(m); }
  }
  quadro(a: Ator, q: number) { a.s.setTexture(`${a.k}-${a.dir}-${q}`).setFlipX(a.flip); }
  passo(x: number, y: number) {
    const dx = x - this.px, dy = y - this.py; this.eu.dir = dx ? 'lado' : dy < 0 ? 'cima' : 'baixo'; this.eu.flip = dx < 0; if (!this.ok(x, y)) { this.quadro(this.eu, 0); return; }
    this.andando = true; this.px = x; this.py = y; this.q = this.q === 1 ? 2 : 1; this.quadro(this.eu, this.q); som('passo');
    this.tweens.add({ targets: this.eu.s, x: x * 16 + 8, y: y * 16 + 15, duration: 135, onUpdate: (t: Phaser.Tweens.Tween) => { this.eu.s.setDepth(this.eu.s.y); this.pe.setPosition(this.eu.s.x, this.eu.s.y - 1); if (t.progress > .62) this.quadro(this.eu, 0); }, onComplete: () => { this.andando = false; this.vizinho(); if (!this.caminho.length) { this.quadro(this.eu, 0); if (this.destino) this.chegou(); } } });
  }
  update(t: number) {
    if (!this.s || !this.eu) return;
    for (const b of this.bichos) if (t > b.t) { b.t = t + 2500 + Math.random() * 5000; const q = Math.random(); if (q < .55) { const nx = Phaser.Math.Clamp(b.a.x + (Math.random() - .5) * 70, 68, Math.max(80, this.W * 16 - 110)), ny = Phaser.Math.Clamp(b.a.y + (Math.random() - .5) * 30, 92, 126); b.a.setFlipX(nx > b.a.x); this.tweens.add({ targets: b.a, x: nx, y: ny, duration: 1100, onUpdate: () => { b.a.setDepth(b.a.y).setTexture('bicho' + (Math.floor(this.time.now / 140) % 2 ? 1 : 2)); }, onComplete: () => { b.a.setTexture('bicho0'); this.vizinho(); } }); } else if (q > .8) { b.a.setTexture('bicho3'); b.t += 5000; } else b.a.setTexture('bicho0'); }
    if (this.perto && this.livre) { const g = this.perto.id === 'gato' ? this.bichos[0].a : null; this.seta.setVisible(true).setPosition(g ? g.x + 7 : this.perto.x, (g ? g.y - 20 : this.perto.y - 6) + Math.round(Math.sin(t / 180) * 1.5)); } else this.seta.setVisible(false);
    if (this.andando || !this.livre) return;
    const k = this.teclas, dx = +(k.D.isDown || k.RIGHT.isDown) - +(k.A.isDown || k.LEFT.isDown), dy = +(k.S.isDown || k.DOWN.isDown) - +(k.W.isDown || k.UP.isDown);
    if (dx || dy) { this.caminho = []; this.destino = null; if (dx) this.passo(this.px + dx, this.py); else this.passo(this.px, this.py + dy); }
    else if (this.caminho.length) this.passo(...this.caminho.shift()!);
  }
}
