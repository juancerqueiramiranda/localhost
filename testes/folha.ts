// Folha de conferência: cabelos novos, corpos e peças novas de frente, lado e costas.
import { pessoa, retrato, ORDEMCABELOF, NCABELO } from '../src/art';
import { ITENS, kits } from '../src/estilo';
const base = { pele: 2, cabelo: 8, cor: 1, camisa: 0, oculos: false, cilios: true, corpo: 1 };
const l: [string, any][] = [];
const q = new URLSearchParams(location.search).get('q') || 'cabelo';
if (q === 'cabelo') [21, 22, 23, 24, 25, 26, 27, 28, 29, 8, 2, 13].forEach((c, i) => l.push([NCABELO[c], { ...base, cabelo: c, pele: [2, 1, 4, 0, 1, 3, 5, 0, 2, 2, 1, 1][i], cor: [2, 1, 0, 3, 4, 1, 0, 0, 2, 0, 3, 0][i] }]));
if (q === 'kits') kits('f').forEach((k, i) => l.push([k.nome, { ...base, cabelo: ORDEMCABELOF[i], corpo: [1, 3, 0, 2][i % 4], veste: k.v, batom: i % 7 }]));
if (q === 'pecas') ['macacao', 'blazerrosa', 'vestidolongo', 'gala', 'vestidopreto', 'saiacouro', 'saialonga', 'pantalona', 'bota', 'plataforma', 'lubuta', 'laco', 'faixa', 'tiara', 'perola', 'argolaouro', 'ecobag', 'mochila', 'vintem'].forEach(k => l.push([k, { ...base, cabelo: ITENS[k].slot === 'brinco' ? 3 : 2, veste: { [ITENS[k].slot]: k } }]));
document.body.style.cssText = 'margin:8px;background:#e8a585;display:flex;flex-wrap:wrap;gap:6px;font:12px sans-serif';
for (const [n, L] of l) { const d = document.createElement('div'); for (const [dir, f] of [['baixo', 0], ['lado', 1], ['cima', 0]] as any) { const c = pessoa(L, dir, f); c.style.cssText = 'width:96px;height:144px;image-rendering:pixelated'; d.append(c); } d.append(document.createElement('br'), n); document.body.append(d); }
