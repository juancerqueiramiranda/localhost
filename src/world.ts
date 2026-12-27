// O mapa em pixel: monta cada lugar, anda pelo chão e avisa o que está por perto.
import { faculdade, farda, veste, visto } from './farda';
import { bicho, brilho, camaCheia, carro, centro, escuro, lotes, LRUA, moveis, PAISES, pessoa, rua, sombra, type Dir } from './art';
import { noteNaMesa } from './coisas';
import { colide, desenhaPlanta, plantaCasa, PLANTADEV, PLANTAESCOLA, PLANTATI, type Planta, type Sala } from './planta';
import { agendaFilho, agendaPais, agora, irmaos, moraJunto, type Agora } from './rotina';
import { criadas } from './amor';
import { cenaPasseio } from './passeio';
import { PLANTACAMPUS } from './campus';
import { comEstac, poeEstac } from './estac';
import { caixa } from './remoto';
import { cenaSede } from './sede';
import { idade, RECREIO, trilha, util, type Look, type PidRua, type State } from './state';
import { PAQUERAS, quem } from './data';
import type { Pid } from './state';
import { som } from './audio';

/** Onde a pessoa fica quando senta: centro, base, profundidade, lado para onde olha e quantos pixels aparecem. */
export interface Assento { x: number; y: number; d: number; dir: Dir; c?: number; flip?: boolean }
export interface Alvo { senta?: Assento[]; look?: Look; id: string; nome: string; tx: number; ty: number; x: number; y: number }
interface Ator { s: Phaser.GameObjects.Image; k: string; dir: Dir; flip: boolean }
export type Npc = 'davi' | 'caio' | 'regina' | 'marli' | 'wes' | 'ivone' | 'nanda';
export const NPCS: Record<Npc, Look> = {
  davi: { pele: 3, cabelo: 1, cor: 0, camisa: 1, oculos: false, veste: { fone: 'concha' } }, caio: { pele: 0, cabelo: 0, cor: 3, camisa: 6, oculos: true, veste: { tronco: 'moletompreto', pulso: 'smart' } }, regina: { pele: 4, cabelo: 3, cor: 0, camisa: 3, oculos: false, cilios: true, corpo: 1, veste: { pernas: 'alfaiataria', pescoco: 'prata' } },
  marli: { pele: 2, cabelo: 13, cor: 4, camisa: 1, oculos: true, cilios: true, corpo: 2, veste: { tronco: 'polo' } }, wes: { pele: 4, cabelo: 9, cor: 0, camisa: 1, oculos: false, barba: 1, veste: { tronco: 'polo', pernas: 'cargo' } }, ivone: { pele: 1, cabelo: 3, cor: 5, camisa: 4, oculos: true, cilios: true, corpo: 1, veste: { tronco: 'vestido' } }, nanda: { pele: 3, cabelo: 8, cor: 1, camisa: 5, oculos: false, cilios: true, veste: { tronco: 'uniforme' } },
};

export const TURING: { nome: string; look: Look } = { nome: 'Professor Turing', look: { pele: 2, cabelo: 20, cor: 5, camisa: 2, oculos: true, barba: 3, veste: { tronco: 'terno' } } };

export class Mundo extends Phaser.Scene {
  eu!: Ator; pe!: Phaser.GameObjects.Image; px = 5; py = 6; W = 15; H = 10; bloq = new Set<string>(); alvos: Alvo[] = []; perto: Alvo | null = null;
  caminho: [number, number][] = []; destino: Alvo | null = null; andando = false; livre = false; s!: State; seta!: Phaser.GameObjects.Image; luzes: { r: Phaser.GameObjects.Rectangle; tipo: 'dentro' | 'fora' | 'tela' }[] = []; brilhos: Phaser.GameObjects.Image[] = [];
  bichos: { a: Phaser.GameObjects.Image; t: number }[] = []; muro = new Set<string>(); topo = 3; pt: Record<string, [number, number]> = {}; area = [68, 200, 92, 126]; salas: Sala[] = [];
  gente = new Map<string, { a: Ator; tx: number; ty: number; ch: Phaser.GameObjects.Image; as?: Assento }>(); assentos: Record<string, Assento> = {}; comigo: { anda: boolean; t: number } | null = null; chave = ''; carros: { im: Phaser.GameObjects.Image; v: number }[] = []; teclas!: Record<string, Phaser.Input.Keyboard.Key>; fundo!: Phaser.GameObjects.TileSprite; q = 0; n = 0;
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
  /** Coloca uma pessoa no mapa. Sem ax e ay, escolhe sozinho um bloco livre ao lado para conversar. */
  npc(id: string, nome: string, l: Look, tx: number, ty: number, ax = -1, ay = -1, kid = false, as?: Assento, dir: Dir = 'baixo') {
    const a = this.ator('n-' + id, l, tx, ty, kid), ch = this.chao(tx * 16 + 8, ty * 16 + 14, 13, 5); this.fecha(tx, ty, 1, 1); a.dir = dir; this.quadro(a, 0);
    if (ax < 0) { const v = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([i, j]) => this.pode(tx, ty, tx + i, ty + j)) || [0, 1]; ax = tx + v[0]; ay = ty + v[1]; }
    this.alvos.push({ id, nome, look: l, tx: ax, ty: ay, x: as ? as.x : tx * 16 + 8, y: as ? as.y - 27 : ty * 16 - 12 }); if (as) this.sentar(a, as, ch); else this.respira(a, tx); this.gente.set(id, { a, tx, ty, ch, as }); return a;
  }
  respira(a: Ator, tx: number) { this.tweens.add({ targets: a.s, scaleY: .485, duration: 700 + (tx % 20) * 30, yoyo: true, repeat: -1 }); }
  /** Senta alguém: o encosto ou a mesa que vem na frente esconde as pernas. */
  sentar(a: Ator, q: Assento, ch: Phaser.GameObjects.Image) { a.dir = q.dir; a.flip = !!q.flip; this.quadro(a, 0); a.s.setPosition(q.x, q.y).setDepth(q.d); if (q.c) a.s.setCrop(0, 0, 99, q.c); ch.setVisible(false); }
  /** Quem está com você senta junto, se houver lugar. */
  sentem(l: Assento[]) {
    const vagos = l.filter(q => ![...this.gente.values()].some(g => g.as && Math.abs(g.as.x - q.x) < 4 && Math.abs(g.as.y - q.y) < 4)); if (!vagos[0]) return; this.tweens.killTweensOf(this.eu.s); this.sentar(this.eu, vagos[0], this.pe);
    const g = this.gente.get('p_com'); if (g && vagos[1]) { this.tweens.killTweensOf(g.a.s); g.a.s.setScale(.5); this.sentar(g.a, vagos[1], g.ch); }
  }
  /** No passeio, a companhia fica ao seu lado: anda junto e para no bloco vizinho, nunca em cima de você. */
  aoLado(): [number, number] { const x = this.px, y = this.py, l = [[1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 0], [-2, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b] as [number, number]).filter(([a, b]) => this.ok(a, b) && !!this.rota(a, b)?.length), g = this.gente.get('p_com'); return l.slice(0, 2).find(([a, b]) => g && b === y && a === g.tx) || l[0] || [x, y]; }
  acompanha(s: State) {
    if (s.local !== 'passeio' || !s.passeio) return; const P = quem(s, s.passeio.com), [x, y] = this.aoLado(); this.npc('p_com', P.nome, P.look, x, y, this.px, this.py); this.bloq.delete(x + ',' + y); this.comigo = { anda: false, t: 0 };
  }
  segue(t: number) {
    const c = this.comigo, g = this.gente.get('p_com'); if (!c || !g || c.anda || !this.livre || this.destino?.id === 'p_com' || t < c.t) return; const dx = Math.abs(g.tx - this.px), dy = Math.abs(g.ty - this.py), parado = !this.andando && !this.caminho.length;
    if ((dy === 0 && dx === 1) || (!parado && dx + dy < 3 && dx + dy > 0)) return; const [x, y] = this.aoLado(); if (x === g.tx && y === g.ty) { c.t = t + 400; return; } const cam = this.rota(x, y, g.tx, g.ty); if (!cam?.length) return;
    c.anda = true; g.tx = x; g.ty = y; this.tweens.killTweensOf(g.a.s); g.a.s.setScale(.5); this.anda(g.a, g.ch, cam, () => { c.anda = false; c.t = this.time.now + 60; g.a.dir = 'baixo'; this.quadro(g.a, 0); this.respira(g.a, g.tx); const a = this.alvos.find(a => a.id === 'p_com'); if (a) { a.tx = g.tx + (this.px < g.tx ? -1 : 1); a.ty = g.ty; if (!this.ok(a.tx, a.ty)) { a.tx = this.px; a.ty = this.py; } a.x = g.tx * 16 + 8; a.y = g.ty * 16 - 12; } this.vizinho(true); }, 128);
  }
  /** Quem mudou de lugar vai andando. Quem foi embora anda até a porta e some. */
  movimenta(velho: Map<string, { tx: number; ty: number; k: string }>) {
    const saida = this.pt.porta; for (const [id, g] of this.gente) {
      const v = velho.get(id), de = v ? [v.tx, v.ty] : saida; if (!de || (de[0] === g.tx && de[1] === g.ty)) continue; const cam = this.rota(g.tx, g.ty, de[0], de[1]); if (!cam || cam.length < 2 || cam.length > 60) continue;
      this.tweens.killTweensOf(g.a.s); g.a.s.setCrop().setPosition(de[0] * 16 + 8, de[1] * 16 + 15).setScale(.5); g.ch.setVisible(true); const fim = cam[cam.length - 1]; if (fim[0] !== g.tx || fim[1] !== g.ty) cam.push([g.tx, g.ty]); const d0 = g.a.dir;
      this.anda(g.a, g.ch, cam, () => { g.a.dir = d0; this.quadro(g.a, 0); if (g.as) this.sentar(g.a, g.as, g.ch); else this.respira(g.a, g.tx); });
    }
    if (saida) for (const [id, v] of velho) if (!this.gente.has(id) && this.textures.exists(v.k + '-baixo-0')) {
      const cam = this.rota(saida[0], saida[1], v.tx, v.ty); if (!cam || cam.length < 2 || cam.length > 60) continue; const im = this.add.image(v.tx * 16 + 8, v.ty * 16 + 15, v.k + '-baixo-0').setOrigin(.5, 1).setScale(.5).setDepth(v.ty * 16 + 15), a: Ator = { s: im, k: v.k, dir: 'baixo', flip: false }, ch = this.chao(im.x, im.y - 1, 13, 5);
      this.anda(a, ch, cam, () => { ch.destroy(); this.tweens.add({ targets: im, alpha: 0, duration: 250, onComplete: () => im.destroy() }); });
    }
  }
  anda(a: Ator, ch: Phaser.GameObjects.Image, cam: [number, number][], fim: () => void, ms = 170) {
    const n = cam.shift(); if (!n) return fim(); const x = n[0] * 16 + 8, y = n[1] * 16 + 15, dx = x - a.s.x; a.dir = Math.abs(dx) > 1 ? 'lado' : y < a.s.y ? 'cima' : 'baixo'; a.flip = dx < 0; this.q2 = this.q2 === 1 ? 2 : 1; this.quadro(a, this.q2);
    this.tweens.add({ targets: a.s, x, y, duration: ms, onUpdate: (t: Phaser.Tweens.Tween) => { a.s.setDepth(a.s.y); ch.setPosition(a.s.x, a.s.y - 1); if (t.progress > .62) this.quadro(a, 0); }, onComplete: () => this.anda(a, ch, cam, fim, ms) });
  }
  q2 = 1;

  montar(s: State, manter = false) {
    const chave = [s.local, s.local === 'sede' && s.firma?.sede, s.casa, s.pais, s.passeio?.lugar, s.local === 'escola' && s.uni].join('|'), velho = new Map([...this.gente].map(([k, g]) => [k, { tx: g.tx, ty: g.ty, k: g.a.k }] as const)), mesmo = manter && chave === this.chave; this.chave = chave; this.gente.clear(); this.muro = new Set(); this.pt = {}; this.salas = []; this.carros = [];
    this.topo = s.local === 'rua' || s.local === 'centro' ? 5 : 3; this.s = s; this.tweens.killAll(); this.children.removeAll(true); this.bloq.clear(); this.alvos = []; this.bichos = []; this.brilhos = []; this.caminho = []; this.destino = null; this.andando = false; this.n = 0; this.assentos = {}; this.comigo = null;
    this.tex('escuro', escuro()); this.fundo = this.add.tileSprite(0, 0, 10, 10, 'escuro').setOrigin(0).setDepth(-9999).setScale(.5);
    const p: [number, number] = s.local === 'casa' || s.local === 'pais' ? this.casa(s) : s.local === 'escritorio' ? (trilha(s) === 'ti' ? this.suporte(s) : this.escritorio(s)) : s.local === 'escola' ? (faculdade(s) ? this.campus(s) : this.escola(s)) : s.local === 'centro' ? this.centro(s) : s.local === 'passeio' ? cenaPasseio(this, s) : s.local === 'sede' ? cenaSede(this, s) : this.rua(s);
    if (!manter || this.bloq.has(this.px + ',' + this.py) || this.px >= this.W || this.py >= this.H) [this.px, this.py] = p; this.acompanha(s);
    this.eu = this.ator('eu', visto(s), this.px, this.py); this.pe = this.chao(this.eu.s.x, this.eu.s.y - 1, 13, 5).setDepth(-700);
    this.acende();
    const c = document.createElement('canvas'); c.width = 18; c.height = 14; const x = c.getContext('2d')!; x.scale(2, 2); x.fillStyle = '#2b1b34'; x.fillRect(0, 0, 9, 4); x.fillRect(1, 4, 7, 1); x.fillRect(2, 5, 5, 1); x.fillRect(3, 6, 3, 1); x.fillStyle = '#f4b942'; x.fillRect(1, 1, 7, 2); x.fillRect(2, 3, 5, 1); x.fillRect(3, 4, 3, 1); x.fillRect(4, 5, 1, 1);
    this.seta = this.add.image(0, 0, this.tex('seta', c)).setDepth(9500).setScale(.5).setVisible(false);
    if (mesmo) this.movimenta(velho); this.iluminar(); this.camera(true); this.perto = null; this.vizinho(true);
  }
  glow(x: number, y: number, cor: string, e = 1) { const k = 'g' + cor; if (!this.textures.exists(k)) this.tex(k, brilho(cor)); this.brilhos.push(this.add.image(x, y, k).setDepth(9100).setBlendMode(Phaser.BlendModes.ADD).setScale(e * .5)); }
  /** Poste: o bulbo aceso em cima e a poça de luz no chão. */
  lampada(x: number, topo: number, chao: number) { this.glow(x, topo, '#ffd98a', .55); this.glow(x, chao, '#ffcf80', 1.1); this.brilhos[this.brilhos.length - 1].setScale(.75, .3); }
  /** Poste de jardim, só onde o bloco está livre e não atrapalha nada. */
  postinho(x: number, y: number) { if (!this.ok(x, y) || this.alvos.some(a => a.tx === x && a.ty === y)) return; this.poe('pj' + x + '-' + y, moveis.postejardim(this.s), x * 16 + 2, (y + 1) * 16 - 2); this.fecha(x, y, 1, 1); this.lampada(x * 16 + 9, (y + 1) * 16 - 52, (y + 1) * 16 - 2); }
  /** Uma luz para cada cômodo: dentro fica aceso de noite, e o que é aberto escurece com o céu. */
  acende() {
    const L = (x: number, y: number, w: number, h: number, tipo: 'dentro' | 'fora' | 'tela') => this.luzes.push({ tipo, r: this.add.rectangle(x * 16, y * 16, w * 16, h * 16, 0xffffff).setOrigin(0).setDepth(9000).setBlendMode(Phaser.BlendModes.MULTIPLY) }); this.luzes = [];
    if (this.salas.length) for (const r of this.salas) L(r.x, r.y, r.w, r.h, typeof r.tema === 'string' ? 'fora' : r.id === 'sala1' ? 'tela' : 'dentro'); else L(0, 0, this.W, this.H, 'fora');
  }
  iluminar() {
    const h = this.s.h, dia = h >= 5.5 && h < 16, fora = dia ? 0xffffff : h >= 16 && h < 18 ? 0xffe6cc : h >= 18 && h < 19.5 ? 0xe0b8c4 : 0x9798d6, cor = { dentro: dia ? 0xffffff : h >= 16 && h < 18 ? 0xfff6e8 : 0xfff0dc, fora, tela: 0x9c8fc4 };
    this.luzes.forEach(l => { l.r.fillColor = cor[l.tipo]; }); const forte = h >= 5.5 && h < 17 ? 0 : h >= 17 && h < 18.5 ? .3 : 1;
    this.brilhos.forEach(b => { const r = this.luzes.find(l => b.x >= l.r.x && b.x < l.r.x + l.r.width && b.y >= l.r.y && b.y < l.r.y + l.r.height); b.setAlpha(forte * (r?.tipo === 'dentro' ? .22 : .55)); });
  }
  fundoComodo(W: number, H: number, c: HTMLCanvasElement) { this.W = W; this.H = H; this.add.image(0, 0, this.tex('fundo', c)).setOrigin(0).setDepth(-1000).setScale(.5); }
  /** Monta o fundo de uma planta e guarda onde há parede. */
  planta(P: Planta) { this.salas = P.salas; this.fundoComodo(P.W, P.H, desenhaPlanta(P, this.s.h, PAISES[this.s.pais || 'br'].neve)); const c = colide(P); c.bloq.forEach(b => this.bloq.add(b)); this.muro = c.muro; }
  /** Atalhos para mobiliar uma sala contando blocos a partir do canto dela. */
  sala(id: string) {
    const r = this.salas.find(r => r.id === id); if (!r) return null; const { x: X, y: Y } = r;
    return { ...r, m: (k: string, dx: number, base: number, col?: [number, number, number, number], alvo?: [string, string, number, number]) => this.movel(k, X * 16 + dx, Y * 16 + base, col && [X + col[0], Y + col[1], col[2], col[3]], alvo && [alvo[0], alvo[1], X + alvo[2], Y + alvo[3]]),
      p: (n: string, x: number, y: number, q?: [number, number, number, Dir, number?]) => { this.pt[n] = [X + x, Y + y]; if (q) this.assentos[n] = { x: X * 16 + q[0], y: Y * 16 + q[1], d: Y * 16 + q[2], dir: q[3], c: q[4] }; }, a: (id: string, nome: string, tx: number, ty: number, dx: number, dy: number) => this.alvos.push({ id, nome, tx: X + tx, ty: Y + ty, x: X * 16 + dx, y: Y * 16 + dy }), t: (dx: number, dy: number, w: number, h: number, c: string) => this.tapete(X * 16 + dx, Y * 16 + dy, w, h, c), g: (dx: number, dy: number, c: string, e = 1) => this.glow(X * 16 + dx, Y * 16 + dy, c, e) };
  }
  /** Coloca alguém no ponto da casa que a rotina mandou. */
  morador(id: string, nome: string, look: Look, ag: Agora, kid = false) {
    if (ag.onde !== 'casa' || ag.dorme) return; const p = this.pt[ag.spot!] || this.pt.sala2; if (!p) return; let [x, y] = p; const as = this.assentos[ag.spot!]; if (!as && this.bloq.has(x + ',' + y)) { const v = [[1, 0], [-1, 0], [0, 1], [2, 0], [0, -1]].find(([a, b]) => this.pode(x, y, x + a, y + b)); if (v) { x += v[0]; y += v[1]; } }
    this.npc(id, nome, look, x, y, -1, -1, kid, as && kid ? { ...as, y: as.y - 4 } : as, /^(fogao|pia|estante)$/.test(ag.spot!) ? 'cima' : 'baixo');
  }
  casa(s: State): [number, number] {
    const visita = s.local === 'pais', k = visita ? -1 : s.casa, t = Math.max(0, k), pais = k < 0; this.planta(plantaCasa(k)); const S = this.sala('sala')!, coz = this.sala('cozinha') || S, ox = coz === S ? 7 : 0, Q = this.sala('quarto')!, B = this.sala('banho')!, C = this.sala('crianca'), E = this.sala('escritorio'), F = this.sala('quintal'), D = this.sala('pais');
    // Cozinha
    coz.m('geladeira', ox * 16 + 3, 66, [ox, 3, 1, 1], ['cozinha', 'Geladeira', ox, 4]); coz.m('fogao', (ox + 1) * 16 + 4, 66, [ox + 1, 3, 1, 1], ['fogao', 'Fogão', ox + 1, 4]); coz.m('pia', (ox + 2) * 16 + 5, 66, [ox + 2, 3, 2, 1], ['pia', 'Pia', ox + 3, 4]); if (!ox) coz.m('filtro', (ox + 4) * 16 + 9, 66, [ox + 4, 3, 1, 1], ['filtro', 'Filtro de barro', ox + 4, 4]);
    const mx = ox ? 8 : coz.w < 9 ? 3 : 4; const cadeira = (n: string, x: number, y: number, d: number) => this.poe(n, moveis.cadeirinha(s), coz.x * 16 + x - 7, coz.y * 16 + y, coz.y * 16 + d); cadeira('cj1', mx * 16 + 14, 106, 104); cadeira('cj2', mx * 16 + 33, 106, 104); cadeira('cj3', mx * 16 + 33, 132, 132); coz.m('mesajantar', mx * 16 + 6, 120, [mx, 6, 3, 1], ['jantar', 'Mesa', mx, 7]); this.fecha(coz.x + mx + 2, coz.y + 7, 1, 1); coz.p('fogao', ox + 1, 4); coz.p('pia', ox + 3, 4); coz.p('mesa1', mx, 5, [mx * 16 + 14, 109, 119, 'baixo']); coz.p('mesa2', mx + 2, 5, [mx * 16 + 33, 109, 119, 'baixo']); coz.p('mesa3', mx + 2, 7, [mx * 16 + 33, 126, 131, 'cima', 42]); if (!ox && coz.w > 9) coz.m('planta', (coz.w - 1) * 16 - 4, 66, [coz.w - 1, 3, 1, 1]); coz.g(ox * 16 + 24, 60, '#ffb45c', 1.3);
    // Sala
    S.m('prateleira', 6, 66, [0, 3, 3, 1], ['estante', 'Estante de livros', 1, 4]); S.t(42, 72, 60, 54, pais ? '#e88a3c' : ['#d8433b', '#2f9e8f', '#c2455a', '#3d7fd1', '#c2455a'][t]); S.m('tv', t >= 2 ? 52 : 58, 66, [3, 3, t >= 2 ? 3 : 2, 1], ['tv', s.console && !visita ? 'Videogame' : 'TV', 4, 5]); this.poe('sofaa', moveis.sofaassento(s), S.x * 16 + 49, 108, 101); S.m('sofaencosto', 49, 122, [3, 6, 3, 1], ['sofa', 'Sofá', 6, 6]);
    S.p('estante', 2, 4); [['sofa1', 3, 60], ['sofa2', 5, 85], ['sofa3', 4, 72.5]].forEach(([n, x, X]) => S.p(n as string, x as number, 6, [X as number, 108, 121, 'cima'])); this.alvos[this.alvos.length - 1].senta = ['sofa3', 'sofa1', 'sofa2'].map(n => this.assentos[n]); S.p('sala2', Math.min(9, S.w - 3), ox ? 5 : 6); S.p('porta', S.w - 2, 3); this.poe('porta', moveis.porta(s), (S.x + S.w - 2) * 16 - 2, 48, 40); S.a('porta', 'Porta da rua', S.w - 2, 3, (S.w - 2) * 16 + 8, 12); S.g(74, 50, '#4fd0c0', .9);
    if (!ox) { S.m('planta', 98, 66, [6, 3, 1, 1]); S.g(S.w * 8, 90, '#ffb45c', 1.6); S.m('planta', (S.w - 1) * 16 - 3, 142, [S.w - 1, 8, 1, 1]); } if (pais) S.m('altar', 180, 66, [11, 3, 2, 1], ['altar', 'Fotos da família', 12, 4]);
    if (S.w > 18) { S.t(150, 84, 78, 46, '#6a4a8c'); S.m('mesaleitura', 10 * 16 + 2, 122, [10, 6, 3, 1]); S.m('rack', 14 * 16, 66, [14, 3, 1, 1]); }
    if (!visita && caixa(s)) S.m('encomenda', (S.w - 1) * 16 - 9, 68, [S.w - 1, 3, 1, 1], ['encomenda', 'Encomenda da firma', S.w - 1, 4]);
    // Banheiro
    B.t(60, 70, 30, 16, '#e88a3c'); B.m('box', 5, 68, [0, 3, 2, 1], ['banho', 'Chuveiro', 1, 4]); B.m('lavabo', 68, 66, [4, 3, 2, 1], ['espelho', 'Pia e espelho', 4, 4]); B.m('vaso', 6, 116, [0, 6, 1, 1], ['trono', 'Vaso', 1, 6]); B.m('planta', 78, 126, [5, 7, 1, 1]);
    // A mesa do setup; com o notebook da firma em cima, ela é mais comprida, encosta na parede e tem um segundo ponto para usar
    const mesa = (q: typeof Q) => { const dois = noteNaMesa(s), d = dois ? 6 : 0; q.m('mesa', 9 - d, 74, [0, 3, 4, 2], ['pc', s.setup.pc ? 'Computador' : 'Notebook lenhado', 2, 5]); q.m('cadeira', 29 - d, 92); q.g(37 - d, 50, '#4fd0c0', .9); if (s.setup.pc >= 4) q.g(21 - d, 74, '#d8578a', .7); if (dois) { q.a('firma', 'Notebook da firma', 4, 5, 58, 44); q.g(58, 58, '#4fd0c0', .6); } };
    // Seu quarto
    const junto = !!s.par && moraJunto(s, s.par) && !visita, casal = !pais && (junto || t > 0), agp = junto ? agora(s, s.par!) : null, pc = !visita;
    if (!E && pc) { mesa(Q); } else { Q.m('comoda', 8, 66, [0, 3, 2, 1]); if (visita) Q.m('caixas', 40, 66, [2, 3, 2, 1]); }
    // As cabeceiras ficam sempre encostadas na parede do fundo; a cama ocupa as duas primeiras linhas do chão.
    const irm = pais ? irmaos(s) : [], base = Q.h * 16 - 4, topoCama = 86, cw = casal ? 3 : 2, bx = Q.w - cw, rx = irm[0] ? 8 : 6;
    Q.m('roupeiro', rx * 16 - 3, 66, [rx, 3, 2, 1], ['roupeiro', 'Guarda-roupa', rx + 1, 4]); if (!irm[0] && bx - 8 > 0) Q.m('criado', (bx - 1) * 16 - 3, 66, [bx - 1, 3, 1, 1]); Q.t(bx * 16 - 12, 80, cw * 16 + 6, 24, pais ? '#3d7fd1' : '#f4b942');
    if (casal && agp?.dorme) { const c = camaCheia(s, 'camacasal', [quem(s, s.par!).look]); this.poe('camac', c, (Q.x + bx) * 16 + 1, Q.y * 16 + topoCama); Q.a('cama', 'Cama', bx - 1, 5, bx * 16 + 24, 40); this.fecha(Q.x + bx, Q.y + 3, 3, 2); } else Q.m(casal ? 'camacasal' : 'cama', bx * 16 + (casal ? 1 : -2), topoCama, [bx, 3, cw, 2], ['cama', 'Cama', bx - 1, 4]);
    if (irm[0]) { const a = agora(s, irm[0].id), X = 6; if (a.dorme) { this.poe('camai', camaCheia(s, 'cama', [irm[0].look]), (Q.x + X) * 16 - 2, Q.y * 16 + topoCama); this.fecha(Q.x + X, Q.y + 3, 2, 2); } else Q.m('cama', X * 16 - 2, topoCama, [X, 3, 2, 2]); Q.p('irmao', X, 6); }
    if (!casal) Q.m('puff', 5 * 16, 118, [5, 6, 1, 1]); Q.m('planta', 2, base + 1, [0, 7, 1, 1]);
    // Quarto dos pais
    if (D) {
      D.m('comoda', 5, 66, [0, 3, 2, 1], ['comoda', 'Cômoda', 1, 4]); D.m('roupeiro', 32, 66, [2, 3, 2, 1]); D.t(7 * 16 - 12, 80, 62, 24, '#c2455a'); const dorme = (['mae', 'pai'] as const).filter(q => agendaPais(s, q).dorme), c = dorme.length ? camaCheia(s, 'camacasal', dorme.map(q => s.familia[q])) : moveis.camacasal(s);
      this.poe('camap', c, (D.x + 7) * 16 - 4, D.y * 16 + topoCama); this.fecha(D.x + 7, D.y + 3, 3, 2); D.a('camapais', 'Cama dos seus pais', 6, 4, 7 * 16 + 20, 40); D.m('criado', 10 * 16 - 1, 66, [10, 3, 1, 1]); D.m('puff', 2 * 16, 118, [2, 6, 1, 1]); D.m('planta', 2, base + 1, [0, 7, 1, 1]); D.m('planta', 10 * 16 - 3, base + 1, [10, 7, 1, 1]); D.g(166, 40, '#ffb45c', .7);
    }
    // Escritório
    if (E) { mesa(E); E.m('lousab', 6 * 16 - 6, 68, [6, 3, 2, 1], ['quadro', 'Quadro branco', 6, 4]); E.m('rack', 4, base, [0, 7, 1, 1]); if (t > 3) { E.m('rack', 27, base, [1, 7, 2, 1]); E.g(20, 100, '#3d9fe0', .9); } E.m('puff', 5 * 16, 122, [5, 6, 1, 1]); E.m('planta', 7 * 16 - 3, base + 1, [7, 7, 1, 1]); }
    // Quintal, terraço ou jardim
    if (F) {
      F.m('churrasqueira', 18, 70, [1, 3, 2, 1], ['churras', 'Churrasqueira', 2, 4]); F.p('quintal', 4, 5);
      if (t === 2) { F.m('balanco', 36, 148, [2, 8, 4, 1], ['balanco', 'Rede', 3, 9]); F.m('horta', 38, 208, [2, 12, 3, 1], ['horta', 'Horta', 3, 11]); F.m('arvore', 86, 252, [6, 15, 1, 1]); F.m('varal', 18, 254, [1, 15, 3, 1]); }
      else { const im = F.m('piscina', 34, 198, [2, 9, 6, 3], ['piscina', 'Piscina', 4, 8]); im.setDepth(-850); F.m('balanco', 66, 252, [4, 15, 4, 1], ['balanco', 'Rede', 5, 14]); F.m('horta', (F.w - 4) * 16, 72, [F.w - 4, 3, 3, 1], ['horta', 'Horta', F.w - 3, 4]); F.m(t === 4 ? 'arvore' : 'planta', (F.w - 2) * 16, 224, [F.w - 2, 13, 1, 1]); F.m('planta', 4, 262, [0, 15, 1, 1]); if (t === 4) F.m('arvore', 9 * 16, 176, [9, 10, 1, 1]); F.g(80, 170, '#5fc4e8', 1.4); }
      s.filhos.forEach((_, i) => F.p('brinca' + i, 4 + (i % 3) * (t > 2 ? 2 : 1), t > 2 ? 6 : 6 + Math.floor(i / 3)));
    }
    // Crianças
    if (C) {
      const vaga = [0, 2, 6, 8]; C.t(40, 92, 80, 24, '#2f9e8f');
      s.filhos.forEach((f, i) => {
        const fase = idade(s, f), a = agendaFilho(s, i, fase), x = vaga[i % 4] + (i > 3 ? 1 : 0); C.p('chao' + i, 2 + (i * 2) % 7, i % 2 ? 6 : 5);
        if (fase === 'bebê') { C.m('berco', x * 16 + 2, 66, [x, 3, 1, 1], ['filho' + i, f.nome, x, 4]); return; }
        const c = a.dorme ? camaCheia(s, 'camafilho', [f.look]) : moveis.camafilho(s); this.poe('camaf' + i, c, (C.x + x) * 16 + 1, C.y * 16 + 74); this.fecha(C.x + x, C.y + 3, 1, 1); if (a.dorme) C.a('filho' + i, `${f.nome}, dormindo`, x, 4, x * 16 + 10, 40);
      });
      if (s.filhos.length) C.m('caixad', (C.w - 2) * 16 - 2, 126, [C.w - 2, 7, 2, 1]); else { C.m('caixas', 5, 66, [0, 3, 2, 1], ['bagunca', 'Quartinho da bagunça', 1, 4]); C.m('puff', (C.w - 2) * 16, 116, [C.w - 2, 6, 1, 1]); C.m('planta', 2, base + 1, [0, 7, 1, 1]); }
    }
    // Quem está em casa agora
    if (pais) { this.morador('mae', 'Mãe', s.familia.mae, agendaPais(s, 'mae')); this.morador('pai', 'Pai', s.familia.pai, agendaPais(s, 'pai')); for (const g of irm) this.morador(g.id, g.nome, g.look, agora(s, g.id)); }
    if (junto && agp) { const P = quem(s, s.par!); this.morador('par', P.nome, P.look, agp); } if (!visita) s.filhos.forEach((f, i) => { const fase = idade(s, f); if (fase !== 'bebê') this.morador('filho' + i, f.nome, f.look, agendaFilho(s, i, fase), fase === 'criança'); });
    const qt = this.sala('quintal'); if (qt) { this.postinho(qt.x + qt.w - 2, 9); this.postinho(qt.x + 1, 14); }
    if (!visita) { for (const q of [0, 1, 2, 3]) this.tex('bicho' + q, bicho(s.pet, q)); this.area = [S.x * 16 + 24, (S.x + S.w) * 16 - 40, S.y * 16 + 124, S.y * 16 + 140]; const g = this.add.image(S.x * 16 + 112, 134, 'bicho0').setOrigin(0, 1).setScale(.5).setDepth(134); this.bichos.push({ a: g, t: 0 }); this.alvos.push({ id: 'gato', nome: s.pet.nome, tx: -1, ty: -1, x: 0, y: 0 }); }
    return [S.x + S.w - 3, S.y + 4];
  }
  tapete(x: number, y: number, w: number, h: number, c: string) { const r = this.add.rectangle(x, y, w, h, Phaser.Display.Color.HexStringToColor(c).color).setOrigin(0).setDepth(-900); this.add.rectangle(x + 3, y + 3, w - 6, h - 6).setOrigin(0).setStrokeStyle(1, 0xfff3dc).setDepth(-899); return r; }
  escritorio(s: State): [number, number] {
    this.planta(comEstac(PLANTADEV, 'estac-firma', 17)); poeEstac(this, s, 18, 17, s.emprego?.empresa || 'firma'); const O = this.sala('mesas')!, K = this.sala('copa')!, M = this.sala('reuniao')!, D = this.sala('folga')!, almoco = s.h >= 12 && s.h < 13.5, tarde = s.h >= 18;
    this.poe('elev', moveis.elevador(s), 264, 48, 40); this.alvos.push({ id: 'sair', nome: 'Elevador', tx: 17, ty: 3, x: 278, y: 10 }); this.pt.porta = [17, 3]; this.poe('quadrop', moveis.quadro(s), 128, 32, 30);
    const lugar = (x: number, y: number) => { this.movel('mesafirma', x * 16 - 4, (y + 1) * 16 + 2, [x, y, 2, 1]); }; lugar(4, 7); lugar(8, 7); lugar(12, 7); lugar(10, 4);
    this.poe('cad', moveis.cadeira({ ...s, setup: { ...s.setup, cadeira: 1 } }), 69, 112, 100); this.alvos.push({ id: 'mesa', nome: 'Sua mesa', tx: 4, ty: 6, x: 80, y: 98 }); this.movel('planta', 1, 66, [0, 3, 1, 1]); this.movel('armarios', 28, 68, [2, 3, 3, 1]); this.movel('planta', 1, 158, [0, 9, 1, 1]);
    K.m('cafeteira', 6, 66, [0, 3, 3, 1], ['cafe', 'Café', 1, 4]); K.m('maquina', 56, 68, [3, 3, 2, 1], ['maquina', 'Máquina de lanches', 4, 4]); K.m('bebedouro', 88, 66, [5, 3, 1, 1], ['agua', 'Bebedouro', 5, 4]); K.m('geladeira', 126, 66, [8, 3, 1, 1]); K.m('mesajantar', 54, 122, [3, 6, 3, 1], ['almoco', 'Mesa da copa', 4, 7]); K.g(80, 70, '#ffb45c', 1.2);
    M.m('lousab', 10, 70, [0, 3, 3, 1], ['quadro', 'Quadro de ideias', 1, 4]); M.m('reuniao', 4 * 16, 108, [4, 5, 4, 1], ['daily', 'Mesa de reunião', 5, 6]); M.m('rack', 11 * 16 - 2, 68, [11, 3, 1, 1]); M.m('planta', 2, 126, [0, 7, 1, 1]);
    D.t(26, 74, 72, 44, '#2f9e8f'); D.m('pingue', 2 * 16 + 2, 108, [2, 5, 3, 1], ['pingue', 'Pingue-pongue', 3, 6]); D.m('sofa', 10 * 16, 74, [10, 3, 3, 1], ['cochilo', 'Sofá da firma', 11, 4]); D.m('puff', 9 * 16, 112, [9, 6, 1, 1]); D.m('puff', 12 * 16, 118, [12, 6, 1, 1]); D.m('planta', 14 * 16 - 3, 126, [14, 7, 1, 1]);
    const casa = s.emprego?.empresa === 'Nuvemzinha', G: [string, string, Look, [number, number, number, number], [number, number]][] = casa ? [['davi', 'Davi', NPCS.davi, [8, 6, 8, 5], [21, 6]], ['caio', 'Caio', NPCS.caio, [12, 6, 12, 5], [25, 6]], ['regina', 'Regina', NPCS.regina, [13, 4, 14, 4], [23, 5]]]
      : [['colega1', 'Colega de time', { pele: 1, cabelo: 14, cor: 2, camisa: 7, oculos: true, cilios: true }, [8, 6, 8, 5], [21, 6]], ['colega2', 'Colega de time', { pele: 4, cabelo: 11, cor: 0, camisa: 2, oculos: false }, [12, 6, 12, 5], [25, 6]], ['chefe', 'Liderança', { pele: 2, cabelo: 13, cor: 5, camisa: 4, oculos: false, cilios: true, veste: { tronco: 'terno' } }, [13, 4, 14, 4], [23, 5]]];
    for (const [id, n, L, a, b] of G) { if (casa && s.equipe.includes(id)) continue; if (tarde && id !== 'regina' && id !== 'chefe') continue; const V = veste(L, farda(s)); if (almoco) this.npc(id, n, V, ...b); else this.npc(id, n, V, ...a); } this.doTrabalho(s, [[6, 4], [15, 6]], [[22, 8], [26, 8]], almoco);
    this.glow(136, 108, '#4fd0c0', .8); this.glow(200, 108, '#4fd0c0', .8); return [16, 4];
  }
  /** Pessoas criadas pelo jogador que trabalham no mesmo lugar. */
  doTrabalho(s: State, mesa: [number, number][], copa: [number, number][], almoco: boolean) { let i = 0; for (const g of criadas(s)) if (i < 2 && agora(s, g.id).onde === 'trabalho') { const p = (almoco ? copa : mesa)[i++]; this.npc(g.id, g.nome, veste(g.look, farda(s)), p[0], p[1]); } }
  /** Suporte: bancada, impressora, sala dos servidores e estoque. */
  suporte(s: State): [number, number] {
    this.planta(comEstac(PLANTATI, 'estac-firma', 20)); poeEstac(this, s, 18, 20, s.emprego?.empresa || 'firma'); const K = this.sala('copa')!, V = this.sala('servidores')!, E = this.sala('estoque')!, almoco = s.h >= 12 && s.h < 13.5, tarde = s.h >= 18;
    this.poe('elev', moveis.elevador(s), 232, 48, 40); this.alvos.push({ id: 'sair', nome: 'Elevador', tx: 15, ty: 3, x: 246, y: 10 }); this.pt.porta = [15, 3];
    this.movel('bancada', 5 * 16, 98, [5, 5, 4, 1], ['mesa', 'Sua bancada', 6, 4]); this.movel('mesafirma', 12 * 16 - 4, 8 * 16 + 2, [12, 7, 2, 1]); this.movel('impressora', 2 * 16 - 4, 9 * 16, [2, 8, 1, 1], ['impressora', 'A impressora', 2, 7]); this.movel('planta', 1, 66, [0, 3, 1, 1]); this.movel('armarios', 60, 68, [4, 3, 3, 1]);
    K.m('cafeteira', 6, 66, [0, 3, 3, 1], ['cafe', 'Café', 1, 4]); K.m('maquina', 56, 68, [3, 3, 2, 1], ['maquina', 'Máquina de lanches', 4, 4]); K.m('bebedouro', 88, 66, [5, 3, 1, 1], ['agua', 'Bebedouro', 5, 4]); K.m('geladeira', 126, 66, [8, 3, 1, 1]); K.m('mesajantar', 54, 122, [3, 6, 3, 1], ['almoco', 'Mesa da copa', 4, 7]); K.g(80, 70, '#ffb45c', 1.2);
    for (const x of [0, 2, 4]) V.m('rack', x * 16 + 5, 70, [x, 3, 2, 1]); V.m('rack', 9 * 16 + 4, 70, [9, 3, 1, 1]); V.a('servidor', 'Servidores', 1, 4, 24, 20); V.m('mesafirma', 4 * 16, 112, [4, 6, 3, 1]); V.g(30, 50, '#3d9fe0', 1.4); V.g(80, 50, '#2fc0a8', 1.2);
    E.m('prateleira', 3 * 16, 68, [3, 3, 2, 1]); E.m('caixas', 9 * 16, 70, [9, 3, 2, 1], ['estoque', 'Estoque de peças', 9, 4]); E.m('caixas', 11 * 16, 122, [11, 6, 2, 1]); E.m('caixas', 4, 120, [0, 6, 2, 1]); E.m('bancopc', 4 * 16, 112, [4, 6, 3, 1]);
    const casa = s.emprego?.empresa === 'RedeBoa Suporte', G: [string, string, Look, [number, number, number, number], [number, number]][] = casa ? [['marli', 'Marli', NPCS.marli, [13, 6, 14, 6], [19, 6]], ['wes', 'Wesley', NPCS.wes, [9, 6, 9, 7], [23, 6]]] : [['chefe', 'Coordenação', { pele: 1, cabelo: 13, cor: 5, camisa: 4, oculos: true, veste: { tronco: 'polo' } }, [13, 6, 14, 6], [19, 6]], ['colega1', 'Colega do suporte', { pele: 5, cabelo: 11, cor: 0, camisa: 1, oculos: false, veste: { tronco: 'polo', cabeca: 'bone' } }, [9, 6, 9, 7], [23, 6]]];
    for (const [id, n, L, a, b] of G) { if (tarde && id !== 'marli' && id !== 'chefe') continue; const V = veste(L, farda(s)); if (id === 'wes' && s.h >= 15 && !tarde) this.npc(id, n, V, 5, 15); else if (almoco) this.npc(id, n, V, ...b); else this.npc(id, n, V, ...a); } this.doTrabalho(s, [[4, 7], [11, 5]], [[20, 8], [24, 8]], almoco);
    this.glow(106, 70, '#4fd0c0', .8); return [14, 4];
  }
  /** A escola inteira: sala, laboratório, pátio com cantina e biblioteca. */
  escola(s: State): [number, number] {
    const ja = s.hoje.aulas.length > 0, recreio = ja && s.h >= RECREIO && s.h < 11, vazia = s.h >= 12; this.planta(comEstac(PLANTAESCOLA, 'estac-escola', 8)); poeEstac(this, s, 18, 8, 'escola'); const L = this.sala('lab')!, P = this.sala('patio')!, B = this.sala('biblioteca')!;
    this.poe('lousa', moveis.lousa(s), 48, 34, 30); this.poe('porta', moveis.porta(s), 218, 48, 40); this.alvos.push({ id: 'sairaula', nome: 'Saída', tx: 14, ty: 3, x: 228, y: 12 }); this.pt.porta = [14, 3]; this.movel('mesaprof', 24, 70, [1, 3, 3, 1]);
    for (const y of [5, 7]) for (const x of [2, 5, 8, 11]) { this.movel('carteira', x * 16 - 3, (y + 1) * 16, [x, y, 1, 1]); this.poe(`ce${x}-${y}`, moveis.cadeiraescola(s), x * 16 + 2, (y + 2) * 16 - 1, (y + 2) * 16 - 1); } const naCarteira = (x: number, y: number): Assento => ({ x: x * 16 + 8, y: y * 16 + 11, d: y * 16 + 14, dir: 'cima', c: 42 });
    this.alvos.push({ id: 'carteira', nome: 'Sua carteira', tx: 8, ty: 8, x: 136, y: 104, senta: [naCarteira(8, 8)] });
    for (const [x, y] of [[1, 3], [5, 3], [2, 7], [6, 7]]) L.m('bancopc', x * 16, y * 16 + (y === 3 ? 20 : 18), [x, y, 3, 1]); L.a('lab', 'Laboratório de informática', 2, 4, 40, 30); L.g(40, 40, '#4fd0c0', 1); L.g(104, 40, '#4fd0c0', 1);
    P.m('cesta', 10, 70, [0, 3, 2, 1], ['quadra', 'Quadra', 1, 4]); this.poe('bola', moveis.bola(s), 46, P.y * 16 + 84, P.y * 16 + 80); this.poe('mural', moveis.mural(s), 3 * 16 + 4, P.y * 16 + 36, 30); P.a('mural', 'Mural de avisos', 4, 3, 74, 14); P.m('cantina', 10 * 16, 72, [10, 3, 3, 1], ['cantina', 'Cantina', 11, 4]); P.m('bebedouro', 14 * 16, 68, [14, 3, 1, 1], ['agua', 'Bebedouro', 14, 4]); P.m('mesajantar', 10 * 16 + 8, 118, [10, 6, 3, 1]); P.m('mesajantar', 4 * 16, 114, [4, 6, 3, 1]); P.m('planta', 1, 126, [0, 7, 1, 1]);
    B.m('prateleira', 5, 68, [0, 3, 3, 1], ['livros', 'Biblioteca', 1, 4]); B.m('prateleira', 6 * 16 + 14, 68, [7, 3, 2, 1]); B.t(38, 84, 78, 40, '#c2455a'); B.m('mesaleitura', 3 * 16 + 2, 118, [3, 6, 3, 1], ['leitura', 'Mesa de estudo', 4, 5]); B.m('planta', 9 * 16 - 3, 126, [9, 7, 1, 1]); B.g(118, 96, '#ffb45c', .9);
    if (!vazia) this.npc('ivone', 'Professora Ivone', NPCS.ivone, recreio ? 14 : 5, recreio ? 15 : 4, recreio ? -1 : 6, 4);
    const farda = (l: Look): Look => ({ ...l, veste: { ...l.veste, tronco: 'uniforme' } }), G: [string, string, Look][] = [['nanda', 'Nanda', farda(NPCS.nanda)], ['turma1', 'Colega de sala', farda({ pele: 0, cabelo: 6, cor: 2, camisa: 2, oculos: true })], ['turma2', 'Colega de sala', farda({ pele: 5, cabelo: 11, cor: 0, camisa: 3, oculos: false })], ...criadas(s).filter(g => agora(s, g.id).onde === 'escola' && agora(s, g.id).faz !== 'na faculdade' && !moraJunto(s, g.id)).map(g => [g.id, g.nome, farda(g.look)] as [string, string, Look])];
    const classe: [number, number][] = [[5, 6], [2, 6], [11, 8], [8, 6], [11, 6], [2, 8], [5, 8]], patio: [number, number][] = [[5, 15], [3, 14], [9, 16], [8, 14], [13, 14], [2, 16], [6, 17]], resto: [number, number][] = [[21, 15], [9, 15]]; G.slice(0, vazia ? 2 : 7).forEach(([id, n, l], i) => { const p = (vazia ? resto : recreio ? patio : classe)[i]; this.npc(id, n, l, p[0], p[1], -1, -1, false, vazia || recreio ? undefined : naCarteira(p[0], p[1])); });
    return [13, 4];
  }
  /** O campus da UFLH: anfiteatro, laboratório, biblioteca, bandejão, centro acadêmico e o pátio aberto no meio. */
  campus(s: State): [number, number] {
    this.planta(comEstac(PLANTACAMPUS, 'estac-uflh', 19)); poeEstac(this, s, 20, 19, 'uflh'); const A = this.sala('aula')!, L = this.sala('lab')!, B = this.sala('biblioteca')!, R = this.sala('bandejao')!, P = this.sala('patio')!, C = this.sala('ca')!, h = s.h, noite = s.matriculas.some(m => m.id === 'cc' || m.id === 'ads'), ja = s.hoje.aulas.some(a => a === 'cc' || a === 'ads'), aula = util(s.dia) && h >= 18 && h < 21.5 && !ja, vazio = h < 7 || h >= 22.75;
    const costas = (S: { x: number; y: number }, x: number, y: number): Assento => ({ x: (S.x + x) * 16 + 8, y: (S.y + y) * 16 + 11, d: (S.y + y) * 16 + 14, dir: 'cima', c: 42 });
    // Anfiteatro
    this.poe('lousa', moveis.lousa(s), 44, 34, 30); this.movel('mesaprof', 24, 70, [1, 3, 3, 1]); for (const y of [5, 7]) for (const x of [1, 7]) { this.movel('mesao', x * 16, (y + 1) * 16, [x, y, 5, 1]); for (let i = 0; i < 5; i++) this.poe(`ce${x + i}-${y}`, moveis.cadeirauni(s), (x + i) * 16 + 2, (y + 2) * 16 - 1, (y + 2) * 16 - 1); }
    this.alvos.push({ id: 'carteira', nome: 'Seu lugar', tx: 9, ty: 8, x: 152, y: 104, senta: [costas(A, 9, 8)] });
    // Laboratório e biblioteca
    for (const [x, y] of [[0, 3], [8, 3], [0, 6], [8, 6]]) { L.m('bancocrt', x * 16 + (x ? -2 : 3), y * 16 + (y === 3 ? 20 : 18), [x, y, 3, 1]); for (const q of [0, 2]) this.poe(`cl${x + q}-${y}`, moveis.cadeirauni(s), (L.x + x + q) * 16 + (x ? 0 : 5) - q * 2, (y + 2) * 16 + 3, (y + 2) * 16 + 3); }
    L.a('lab', 'Laboratório de informática', 2, 4, 30, 30); this.alvos[this.alvos.length - 1].senta = [{ ...costas(L, 2, 4), x: L.x * 16 + 41 }]; L.m('impressora', 4 * 16 + 4, 66, [4, 3, 2, 1], ['uni_imp', 'A impressora', 5, 4]); L.g(26, 44, '#5fe07a', 1); L.g(150, 44, '#5fe07a', 1);
    for (const x of [3, 6, 9]) B.m('prateleira', x * 16 + 6, 68, [x, 3, 3, 1], x === 3 ? ['livros', 'Biblioteca central', 4, 4] : undefined); B.t(56, 84, 120, 44, '#8a3a4a'); B.m('mesaleitura', 4 * 16 + 1, 120, [4, 6, 3, 1], ['leitura', 'Mesa de estudo', 5, 5]); B.m('mesaleitura', 8 * 16 + 1, 120, [8, 6, 3, 1]); B.m('planta', 2, 66, [0, 3, 1, 1]); B.m('planta', 11 * 16 - 3, 140, [11, 8, 1, 1]);
    // Bandejão
    R.m('rampa', 14, 72, [1, 3, 5, 1], ['bandejao', 'Bandejão', 3, 4]); R.m('suqueira', 7 * 16, 70, [7, 3, 2, 1], ['uni_suco', 'Máquina de suco', 7, 4]); R.m('catraca', 9 * 16 + 4, 66, [9, 3, 1, 1]); const lugar: Record<string, Assento> = {};
    for (const x of [1, 6]) for (const y of [6, 9]) { const b = (y + 1) * 16 + 4, Y = R.y * 16; for (let i = 0; i < 4; i++) { const X = (R.x + x + i) * 16 + 8; this.poe(`cb${x + i}-${y}a`, moveis.cadeirinha(s), X - 7, Y + b - 14, Y + b - 16); this.poe(`cb${x + i}-${y}b`, moveis.cadeirinha(s), X - 7, Y + b + 12, Y + b + 12); lugar[`r${x + i},${y - 1}`] = { x: X, y: Y + b - 11, d: Y + b - 1, dir: 'baixo' }; lugar[`r${x + i},${y + 1}`] = { x: X, y: Y + b + 6, d: Y + b + 11, dir: 'cima', c: 42 }; } R.m('mesabandejao', x * 16, b, [x, y, 4, 1]); }
    // Pátio
    P.a('mural', 'Mural do campus', 5, 3, 74, 26); P.m('bicicletas', 6 * 16 - 7, 68, [6, 3, 1, 1]); P.m('xerox', 10 * 16 + 12, 70, [11, 3, 2, 1], ['uni_xerox', 'Xerox do seu Nilo', 12, 4]); P.m('ipe', 1 * 16 - 10, 8 * 16, [1, 7, 1, 1]); P.m('ipe', 15 * 16 - 8, 8 * 16 + 2, [15, 7, 1, 1]); P.m('arvore', 16 * 16 - 4, 6 * 16, [16, 5, 1, 1]);
    const T = P.y * 16, mx = P.x * 16 + 4 * 16; this.poe('bq1', moveis.banquinho(s), mx + 3, T + 124, T + 120); this.poe('bq2', moveis.banquinho(s), mx + 19, T + 124, T + 120); P.m('mesaconcreto', 4 * 16 - 2, 114, [4, 6, 2, 1], ['uni_truco', 'Mesa de truco', 4, 7]); this.alvos[this.alvos.length - 1].senta = [{ x: mx + 8, y: T + 119, d: T + 121, dir: 'cima', c: 42 }]; const truco = (x: number): Assento => ({ x: P.x * 16 + x * 16 + 8, y: T + 104, d: T + 112, dir: 'baixo' });
    P.m('bancocostas', 12 * 16, 7 * 16 + 14, [12, 7, 2, 1], ['uni_banco', 'Banco do gramado', 13, 8]); this.alvos[this.alvos.length - 1].senta = [{ x: P.x * 16 + 13 * 16 + 7, y: T + 122, d: T + 125, dir: 'cima', c: 42 }]; P.m('capivara', 5 * 16 + 4, 9 * 16 - 2, [5, 8, 2, 1], ['uni_capivara', 'A capivara do campus', 6, 9]); P.m('ponto', 16, 9 * 16 + 14, [1, 9, 2, 1], ['sairaula', 'Ponto do circular', 2, 10]); P.m('letras', 11 * 16 + 2, 9 * 16 + 14, [11, 9, 6, 1], ['uni_letras', `Letreiro da ${PAISES[s.pais || 'br'].sigla}`, 13, 10]); this.pt.porta = [P.x + 2, P.y + 10];
    for (const [x, y] of [[3, 4], [14, 4], [7, 8], [10, 8]]) { P.m('postejardim', x * 16 + 2, (y + 1) * 16 - 2, [x, y, 1, 1]); this.lampada((P.x + x) * 16 + 9, (P.y + y + 1) * 16 - 52, (P.y + y + 1) * 16 - 2); } this.lampada(P.x * 16 + 34, T + 128, T + 164); for (const x of [68, 180, 260]) P.g(x, 26, '#ffd98a', 1.2);
    // Centro acadêmico
    C.m('trofeus', 3, 68, [0, 3, 3, 1], ['uni_atl', 'Atlética Capivara', 1, 4]); C.m('sofaca', 4 * 16 + 6, 74, [4, 3, 4, 1], ['uni_ca', 'Sofá do centro acadêmico', 5, 4]); this.alvos[this.alvos.length - 1].senta = [{ x: C.x * 16 + 5 * 16 + 4, y: C.y * 16 + 70, d: C.y * 16 + 75, dir: 'baixo', c: 44 }]; C.t(26, 98, 82, 46, '#2f9e8f'); C.m('sinuca', 2 * 16 + 4, 8 * 16 + 4, [2, 7, 4, 1], ['uni_sinuca', 'Mesa de sinuca', 3, 8]); C.m('bateria', 5 * 16 + 2, 11 * 16 - 3, [5, 10, 3, 1], ['uni_bateria', 'Bateria da atlética', 5, 9]); C.m('planta', 1, 11 * 16 - 3, [0, 10, 1, 1]);
    // Gente
    if (!vazio && h < 21.5 && (aula || h >= 14)) { if (aula || h >= 21) this.npc('ivone', TURING.nome, TURING.look, 8, 4, 9, 4); else this.npc('ivone', TURING.nome, TURING.look, P.x + 9, P.y + 4, P.x + 8, P.y + 4); }
    const col = noite ? 'Colega de turma' : `Estudante da ${PAISES[s.pais || 'br'].sigla}`, roupa = (l: Look, veste: Look['veste']): Look => ({ ...l, veste }), G: [string, string, Look][] = [['nanda', 'Nanda', roupa(NPCS.nanda, { tronco: 'jeans' })], ['turma1', col, { pele: 0, cabelo: 6, cor: 2, camisa: 2, oculos: true }], ['turma2', col, { pele: 5, cabelo: 11, cor: 0, camisa: 3, oculos: false }], ...criadas(s).filter(g => agora(s, g.id).faz === 'na faculdade' && !moraJunto(s, g.id)).map(g => [g.id, g.nome, g.look] as [string, string, Look]), ['turma3', col, { pele: 4, cabelo: 23, cor: 0, camisa: 5, oculos: true, cilios: true, corpo: 1 }], ['turma4', col, { pele: 2, cabelo: 17, cor: 1, camisa: 6, oculos: false, veste: { bolsa: 'mochila' } }]];
    const classe: [number, number, number][] = [[8, 6, 7], [4, 6, 5], [11, 8, 12], [2, 6, 1], [4, 8, 5], [10, 6, 11], [2, 8, 1]], solto: [Assento | undefined, number, number][] = [[undefined, B.x + 9, B.y + 5], [lugar['r2,5'], R.x + 2, R.y + 5], [lugar['r3,7'], R.x + 3, R.y + 7], [truco(4), P.x + 4, P.y + 5], [undefined, C.x + 6, C.y + 8], [lugar['r7,10'], R.x + 7, R.y + 10], [undefined, P.x + 13, P.y + 5], [undefined, C.x + 2, C.y + 6]];
    if (!vazio) { G.slice(0, 8).forEach(([id, n, l], i) => { if (aula) { if (!classe[i]) return; const [x, y, ax] = classe[i]; this.npc(id, n, l, x, y, ax, y, false, costas(A, x, y)); } else { const [as, x, y] = solto[i]; this.npc(id, n, l, x, y, -1, -1, false, as); } }); this.npc('uni_rafa', 'Rafa, do centro acadêmico', { pele: 3, cabelo: 19, cor: 4, camisa: 6, oculos: true, cilios: true, corpo: 1, veste: { pernas: 'rasgada' } }, C.x + 1, C.y + 8); this.npc('uni_vet', 'Veterano do 13º período', { pele: 1, cabelo: 9, cor: 1, camisa: 5, oculos: false, barba: 2, veste: { pes: 'chinelo' } }, P.x + 5, P.y + 5, -1, -1, false, truco(5)); if (h < 21) this.npc('uni_zefa', 'Dona Zefa, do bandejão', { pele: 4, cabelo: 13, cor: 5, camisa: 0, oculos: false, cilios: true, corpo: 2, veste: { tronco: 'avental', cabeca: 'chef' } }, R.x + 6, R.y + 3, R.x + 6, R.y + 4); if (h < 22) this.npc('uni_nilo', 'Seu Nilo, da xerox', { pele: 2, cabelo: 4, cor: 5, camisa: 1, oculos: true, barba: 1, veste: { tronco: 'polo' } }, P.x + 13, P.y + 3, P.x + 13, P.y + 4); }
    if ((h >= 11.5 && h < 13.5) || (h >= 17 && h < 20)) ([[4, { pele: 5, cabelo: 1, cor: 0, camisa: 4, oculos: false, veste: { bolsa: 'mochila' } }], [5, { pele: 1, cabelo: 8, cor: 3, camisa: 7, oculos: true, cilios: true, corpo: 1 }]] as [number, Look][]).forEach(([x, l], i) => { const a = this.npc('uni_fila' + i, 'Pessoa da fila', l, R.x + x, R.y + 4, R.x + x, R.y + 5); a.dir = 'lado'; a.flip = true; this.quadro(a, 0); });
    return [P.x + 9, P.y + 9];
  }
  rua(s: State): [number, number] {
    const P = PAISES[s.pais || 'br'], fora = (s.pais || 'br') !== 'br'; this.W = LRUA; this.H = 15; this.add.image(0, 0, this.tex('fundo', rua(s))).setOrigin(0).setDepth(-1000).setScale(.5);
    for (let y = 0; y < 5; y++) this.fecha(0, y, LRUA, 1);
    this.alvos.push({ id: 'entrar', nome: 'Entrar em casa', tx: 3, ty: 5, x: 58, y: 50 }, { id: 'padaria', nome: P.padaria, tx: 13, ty: 5, x: 211, y: 44 }, { id: 'lojapc', nome: P.info, tx: 20, ty: 5, x: 335, y: 44 }, { id: 'autoze', nome: P.auto, tx: 29, ty: 5, x: 477, y: 44 }, { id: 'roupas', nome: 'Drip.js, a loja de roupas', tx: 37, ty: 5, x: 603, y: 44 }, { id: 'melon', nome: 'WeMelon Store', tx: 45, ty: 5, x: 724, y: 34 }, { id: 'campus', nome: P.escola, tx: 52, ty: 5, x: 840, y: 40 }, { id: 'uflh', nome: P.sigla + ', a universidade', tx: 64, ty: 5, x: 1034, y: 46 });
    this.poe('poste', moveis.poste(s), 116, 108); this.fecha(7, 6, 1, 1); this.poe('poste2', moveis.poste(s), 356, 108); this.fecha(22, 6, 1, 1);
    this.movel('ponto', 484, 110, undefined, ['ponto', 'Ponto de ônibus', 30, 7]);
    if (s.carro >= 0) { const c = carro(s.carro); this.poe('carro', c, 26, 130); this.fecha(2, 7, Math.ceil(c.width / 32), 1); this.chao(26 + c.width / 4, 129, c.width / 2 + 4, 6); this.alvos.push({ id: 'carro', nome: 'Seu veículo', tx: 2, ty: 6, x: 26 + c.width / 4, y: 128 - c.height / 2 }); }
    for (const [x, y] of [[1, 13], [6, 14], [11, 11], [21, 14], [26, 11], [30, 14], [34, 12], [38, 14], [42, 12], [46, 14], [49, 11], [55, 13], [58, 11], [62, 14], [67, 12]]) { this.movel('arvore', x * 16 - 9, (y + 1) * 16 - 2, [x, y, 1, 1]); }
    this.movel('fonte', 240, 194, [15, 11, 3, 1]); this.movel('banco', 130, 190, [8, 11, 2, 1]); this.movel('banco', 356, 190, [22, 11, 2, 1]); this.movel('banco', 640, 190, [40, 11, 2, 1]); this.poe('poste3', moveis.poste(s), 640, 108); this.fecha(40, 6, 1, 1); this.poe('poste4', moveis.poste(s), 916, 108); this.fecha(57, 6, 1, 1); this.movel('banco', 1000, 190, [62, 11, 2, 1]); for (const x of [61, 68]) { this.poe('pj' + x, moveis.postejardim(s), x * 16 + 2, 108); this.fecha(x, 6, 1, 1); this.lampada(x * 16 + 9, 58, 108); } for (const x of [122, 362, 646, 922]) this.lampada(x, 63, 108);
    for (const p of Object.keys(PAQUERAS) as PidRua[]) { const a = agora(s, p); if (!fora && a.onde === 'rua' && !moraJunto(s, p)) { this.npc(p, PAQUERAS[p].nome, PAQUERAS[p].look, ...a.t!); if (p === 'bia' && a.t![0] === 19) this.poe('dog', bicho({ tipo: 'cachorro', nome: '', cor: 0 }), 322, 206); } }
    if (!fora) { for (const g of criadas(s)) { const a = agora(s, g.id); if (a.onde === 'rua' && !moraJunto(s, g.id)) this.npc(g.id, g.nome, g.look, ...a.t!); } for (const q of ['mae', 'pai'] as const) { const a = agendaPais(s, q); if (a.onde === 'rua' && s.casa < 0) this.npc(q, q === 'mae' ? 'Mãe' : 'Pai', s.familia[q], ...a.t!); } }
    this.movel('placab', 31 * 16, 224, [31, 13, 2, 1], ['bicos', 'Mural do bairro', 32, 12]); if (!fora && s.dia % 7 !== 1 && (s.dia - 1) % 7 > 4 && s.h >= 7 && s.h < 14) this.movel('barraca', 51 * 16 - 2, 224, [51, 13, 3, 1], ['feira', 'Barraca de pastel', 52, 12]); this.alvos.push({ id: 'fonte', nome: 'Fonte', tx: 16, ty: 12, x: 264, y: 150 }, { id: 'banco', nome: 'Banco da praça', tx: 23, ty: 12, x: 372, y: 166 });
    this.movimento(s);
    const pombo = document.createElement('canvas'); pombo.width = 10; pombo.height = 8; const x = pombo.getContext('2d')!; x.scale(2, 2); x.fillStyle = '#6d7288'; x.fillRect(0, 1, 4, 2); x.fillStyle = '#4f9a8a'; x.fillRect(3, 0, 2, 2); this.tex('pombo', pombo); for (let i = 0; i < 4; i++) { const p = this.add.image(160 + i * 13, 214 + (i % 2) * 6, 'pombo').setDepth(210).setScale(.5); this.tweens.add({ targets: p, y: '-=1', duration: 300 + i * 70, yoyo: true, repeat: -1, repeatDelay: 500 + i * 200 }); }
    for (const [X, Y] of [[58, 66], [180, 62], [300, 62], [440, 62], [560, 62], [690, 62], [840, 62], [1034, 66]]) this.glow(X, Y, '#ffb45c', 1);
    if (P.neve) for (let i = 0; i < 70; i++) { const f = this.add.rectangle(Math.random() * LRUA * 16, Math.random() * 240, 1, 1, 0xffffff).setDepth(8900).setAlpha(.9); this.tweens.add({ targets: f, y: 245, x: '+=14', duration: 5000 + Math.random() * 5000, repeat: -1, onRepeat: () => f.setPosition(Math.random() * LRUA * 16, 0) }); }
    return [3, 5];
  }
  /** Gente passando na calçada e carros na rua, conforme a hora. */
  movimento(s: State) {
    const h = s.h, quantos = h < 6 || h >= 23 ? 0 : h < 8 || (h >= 17 && h < 20) ? 5 : h >= 21 ? 2 : 3, r = (n: number) => Math.floor(Math.random() * n), larg = this.W * 16;
    for (let i = 0; i < quantos; i++) { const cil = !!r(2), a = this.ator('p' + i, { pele: r(6), cabelo: cil ? [2, 8, 13, 19, 25][r(5)] : [0, 1, 6, 9, 17][r(5)], cor: r(6), camisa: r(8), oculos: r(4) === 0, cilios: cil, corpo: cil ? 1 : 0, veste: [{}, { bolsa: 'mochila' }, { tronco: 'jeans' }, { tronco: 'terno' }, { tronco: 'regata' }][r(5)] }, 0, 5), dir = r(2) ? 1 : -1, y = 5 * 16 + 9 + i * 3; a.dir = 'lado'; a.flip = dir < 0; const vai = (x0: number) => { a.s.setPosition(x0, y).setDepth(y); const fim = dir > 0 ? larg + 20 : -20, d = Math.abs(fim - x0) / (26 + i * 4) * 1000; this.tweens.add({ targets: a.s, x: fim, duration: d, onUpdate: () => { const f = Math.floor(this.time.now / 170 + i) % 4; this.quadro(a, f === 1 ? 1 : f === 3 ? 2 : 0); }, onComplete: () => vai(dir > 0 ? -20 : larg + 20) }); }; vai(r(larg)); }
    const n = h < 6 || h >= 22 ? 1 : 2; for (let i = 0; i < n; i++) { const c = carro([2, 3, 4, 2, 3, 5][r(6)]), im = this.add.image(r(larg), 158, this.tex('tr' + i, c)).setOrigin(.5, 1).setScale(.5).setDepth(158); this.carros.push({ im, v: 42 + i * 13 }); }
  }
  /** Centro: a avenida das empresas. Cada porta é uma recepção. */
  centro(s: State): [number, number] {
    const { W, l } = lotes(s), neve = PAISES[s.pais || 'br'].neve; this.W = W; this.H = 15; this.add.image(0, 0, this.tex('fundo', centro(s))).setOrigin(0).setDepth(-1000).setScale(.5); for (let y = 0; y < 5; y++) this.fecha(0, y, W, 1);
    l.forEach(o => { this.alvos.push({ id: o.i < 0 ? 'minhasede' : 'emp' + o.i, nome: o.i < 0 ? o.e + ' (sua sede)' : o.e, tx: o.porta, ty: 5, x: (o.x + o.w / 2) / 2, y: 50 }); this.glow((o.x + o.w / 2) / 2, 66, '#ffb45c', 1); });
    const px = Math.floor(W / 2) - 1; this.movel('ponto', px * 16 + 4, 110, undefined, ['ponto', 'Ponto de ônibus', px, 7]);
    if (s.carro >= 0) { const c = carro(s.carro), cx = (px - 9) * 16; this.poe('carro', c, cx, 130); this.fecha(px - 9, 7, Math.ceil(c.width / 32), 1); this.chao(cx + c.width / 4, 129, c.width / 2 + 4, 6); this.alvos.push({ id: 'carro', nome: 'Seu veículo', tx: px - 9, ty: 6, x: cx + c.width / 4, y: 128 - c.height / 2 }); }
    for (let i = 0, x = 3; x < W - 3; i++, x += 7) { const y = [13, 11, 14, 12][i % 4]; this.movel('arvore', x * 16 - 9, (y + 1) * 16 - 2, [x, y, 1, 1]); } for (let x = 6; x < W - 4; x += 14) { this.movel('banco', x * 16 + 2, 190, [x, 11, 2, 1]); this.poe('poste' + x, moveis.poste(s), (x + 3) * 16 + 4, 108); this.fecha(x + 3, 6, 1, 1); this.lampada((x + 3) * 16 + 10, 63, 108); }
    this.movel('fonte', Math.floor(W / 2) * 16, 194, [Math.floor(W / 2), 11, 3, 1]);
    const gente: [string, Look, number, number][] = [['Pessoa de terno', { pele: 1, cabelo: 4, cor: 1, camisa: 2, oculos: true, veste: { tronco: 'terno' } }, 14, 6], ['Candidata nervosa', { pele: 4, cabelo: 23, cor: 0, camisa: 3, oculos: false, cilios: true, corpo: 1, veste: { tronco: 'cardigan', pernas: 'saialonga' } }, Math.floor(W * .62), 6], ['Estagiário com café', { pele: 2, cabelo: 17, cor: 0, camisa: 1, oculos: false, veste: { bolsa: 'mochila' } }, Math.floor(W * .84), 6]];
    gente.forEach(([n, L, x, y], i) => { if (!this.bloq.has(x + ',' + y)) this.npc('dica' + i, n, L, x, y, x, y + 1); });
    this.movimento(s); if (neve) for (let i = 0; i < 70; i++) { const f = this.add.rectangle(Math.random() * W * 16, Math.random() * 240, 1, 1, 0xffffff).setDepth(8900).setAlpha(.9); this.tweens.add({ targets: f, y: 245, x: '+=14', duration: 5000 + Math.random() * 5000, repeat: -1, onRepeat: () => f.setPosition(Math.random() * W * 16, 0) }); }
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
  ok(x: number, y: number) { return x >= 0 && y >= this.topo && x < this.W && y < this.H && !this.bloq.has(x + ',' + y); }
  /** Dá para passar de um bloco para o vizinho? Conta móveis e também as paredes finas entre as salas. */
  pode(x: number, y: number, nx: number, ny: number) { return this.ok(nx, ny) && !(nx !== x && this.muro.has(Math.max(x, nx) + ',' + y)); }
  rota(tx: number, ty: number, ox = this.px, oy = this.py): [number, number][] | null {
    const ini = ox + ',' + oy, de = new Map<string, string>([[ini, '']]), fila: [number, number][] = [[ox, oy]]; let melhor = ini, md = 1e9;
    while (fila.length) { const [x, y] = fila.shift()!, d = Math.abs(x - tx) + Math.abs(y - ty); if (d < md) { md = d; melhor = x + ',' + y; } if (!d) break; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = x + a + ',' + (y + b); if (!de.has(k) && this.pode(x, y, x + a, y + b)) { de.set(k, x + ',' + y); fila.push([x + a, y + b]); } } }
    const r: [number, number][] = []; for (let k = melhor; k && k !== ini; k = de.get(k)!) r.unshift(k.split(',').map(Number) as [number, number]); return r;
  }
  clique(wx: number, wy: number) {
    let a: Alvo | null = null, d = 22; for (const o of this.alvos) { const g = o.id === 'gato' ? this.bichos[0].a : null, ox = g ? g.x + 8 : o.x, oy = g ? g.y - 6 : o.y + 14, k = Math.hypot(wx - ox, (wy - oy) * .8); if (k < d) { d = k; a = o; } }
    if (a) this.ir(a); else { this.destino = null; this.caminho = this.rota(Math.floor(wx / 16), Math.floor(wy / 16)) || []; }
  }
  ir(a: Alvo) { let { tx, ty } = a; if (a.id === 'gato') { const g = this.bichos[0].a; tx = Math.floor((g.x + 7) / 16); ty = Math.floor(g.y / 16); } this.caminho = this.rota(tx, ty) || []; this.destino = a; if (!this.caminho.length && !this.andando) this.chegou(); }
  chegou() { const d = this.destino; this.destino = null; if (d) { this.livre = false; if (d.senta) this.sentem(d.senta); else this.encara(d.id); if (d.senta || this.gente.has(d.id)) this.sobe(); this.aoChegar(d); } }
  /** Sobe a cena durante a conversa, para a caixa de texto não cobrir as pessoas. O próximo montar() desfaz. */
  sobe() { const c = this.cameras.main, b = c.getBounds(); c.setBounds(b.x, b.y, b.width, b.height + 80); c.setFollowOffset(0, -34); }
  /** Na conversa, um olha para o outro. */
  encara(id: string) {
    const g = this.gente.get(id); if (!g || this.comigo?.anda) return; const dx = g.a.s.x - this.eu.s.x; if (Math.abs(dx) < 5) { this.eu.dir = g.ty < this.py ? 'cima' : 'baixo'; this.quadro(this.eu, 0); return; }
    this.eu.dir = 'lado'; this.eu.flip = dx < 0; this.quadro(this.eu, 0); g.a.dir = 'lado'; g.a.flip = dx > 0; this.quadro(g.a, 0);
  }
  vizinho(forca = false) {
    let m: Alvo | null = null, md = 1.6; for (const a of this.alvos) { let { tx, ty } = a; if (a.id === 'gato') { const g = this.bichos[0].a; tx = (g.x + 7) / 16 - .5; ty = g.y / 16 - .7; } const d = Math.hypot(tx - this.px, ty - this.py) + (a.id === 'p_com' ? .55 : 0); if (d < md) { md = d; m = a; } }
    if (m !== this.perto || forca) { this.perto = m; this.aoPerto(m); }
  }
  quadro(a: Ator, q: number) { a.s.setTexture(`${a.k}-${a.dir}-${q}`).setFlipX(a.flip); }
  passo(x: number, y: number) {
    const dx = x - this.px, dy = y - this.py; this.eu.dir = dx ? 'lado' : dy < 0 ? 'cima' : 'baixo'; this.eu.flip = dx < 0; if (!this.pode(this.px, this.py, x, y)) { this.quadro(this.eu, 0); return; }
    this.andando = true; this.px = x; this.py = y; this.q = this.q === 1 ? 2 : 1; this.quadro(this.eu, this.q); som('passo');
    this.tweens.add({ targets: this.eu.s, x: x * 16 + 8, y: y * 16 + 15, duration: 135, onUpdate: (t: Phaser.Tweens.Tween) => { this.eu.s.setDepth(this.eu.s.y); this.pe.setPosition(this.eu.s.x, this.eu.s.y - 1); if (t.progress > .62) this.quadro(this.eu, 0); }, onComplete: () => { this.andando = false; this.vizinho(); if (!this.caminho.length) { this.quadro(this.eu, 0); if (this.destino) this.chegou(); } } });
  }
  update(t: number) {
    if (!this.s || !this.eu) return;
    for (const b of this.bichos) if (t > b.t) { b.t = t + 2500 + Math.random() * 5000; const q = Math.random(); if (q < .55) { const nx = Phaser.Math.Clamp(b.a.x + (Math.random() - .5) * 90, this.area[0], this.area[1]), ny = Phaser.Math.Clamp(b.a.y + (Math.random() - .5) * 20, this.area[2], this.area[3]); b.a.setFlipX(nx > b.a.x); this.tweens.add({ targets: b.a, x: nx, y: ny, duration: 1100, onUpdate: () => { b.a.setDepth(b.a.y).setTexture('bicho' + (Math.floor(this.time.now / 140) % 2 ? 1 : 2)); }, onComplete: () => { b.a.setTexture('bicho0'); this.vizinho(); } }); } else if (q > .8) { b.a.setTexture('bicho3'); b.t += 5000; } else b.a.setTexture('bicho0'); }
    const dt = Math.min(50, this.game.loop.delta) / 1000; for (const c of this.carros) { const L = this.W * 16, frente = c.im.x + c.im.displayWidth / 2, gente = this.py >= 7 && this.py <= 9 && this.eu.s.x > frente - 14 && this.eu.s.x < frente + 38, outro = this.carros.some(o => o !== c && o.im.x > c.im.x && o.im.x - c.im.x < 70); if (!gente && !outro) c.im.x += c.v * dt; if (c.im.x > L + 50) c.im.x = -50; }
    if (this.perto && this.livre) { const g = this.perto.id === 'gato' ? this.bichos[0].a : null; this.seta.setVisible(true).setPosition(g ? g.x + 7 : this.perto.x, (g ? g.y - 20 : this.perto.y - 6) + Math.round(Math.sin(t / 180) * 1.5)); } else this.seta.setVisible(false);
    this.segue(t); if (this.andando || !this.livre) return;
    const k = this.teclas, dx = +(k.D.isDown || k.RIGHT.isDown) - +(k.A.isDown || k.LEFT.isDown), dy = +(k.S.isDown || k.DOWN.isDown) - +(k.W.isDown || k.UP.isDown);
    if (dx || dy) { this.caminho = []; this.destino = null; if (dx) this.passo(this.px + dx, this.py); else this.passo(this.px, this.py + dy); }
    else if (this.caminho.length) this.passo(...this.caminho.shift()!);
  }
}
