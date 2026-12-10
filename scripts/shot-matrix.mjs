// Cetak JSON matrix shot dari story.js episode: [{shot,a,b},...]
// Dipakai workflow render untuk fan-out per shot.
import fs from 'fs';
const ep = process.argv[2] || 'ep01-dont-answer-the-well';
const src = fs.readFileSync(`episodes/${ep}/story.js`, 'utf8');
const m = src.match(/SHOTS\s*=\s*(\[[\s\S]*?\n\])/);
if (!m) { console.error('SHOTS tidak ditemukan'); process.exit(1); }
const shots = eval(m[1]).map((s, i) => ({ shot: i + 1, a: s.a, b: s.b }));
console.log(JSON.stringify(shots));
