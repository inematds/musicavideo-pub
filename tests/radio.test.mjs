import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { raizDe, representa } from '../lib/producao.js';
import { andar, embaralhar, filaDe } from '../lib/radio.js';

const { musicavideo: producoes } = JSON.parse(
  fs.readFileSync(new URL('../data/manifest.json', import.meta.url), 'utf8')
);
// Os cards da home, só com o que a fila olha (o `cartao` de lib/acervo.js).
const cards = producoes.flatMap((x) =>
  (x.faixas || []).map((f) => ({
    id: `${x.mvd}:${f.n}`, titulo: x.titulo, som: f.url, capa: f.thumb,
    ok: Boolean(f.aprovada), unica: representa(producoes, x, f), mae: raizDe(producoes, x).mvd, genero: x.genero,
  }))
);
const maes = (lista) => [...new Set(lista.map((m) => m.mae))];
const maeDe = (id) => cards.find((m) => m.id === id).mae;

test('a fila tem uma versão de cada música, e só o que o player usa', () => {
  const lista = [
    { id: 'a-v1', titulo: 'A', som: '1', capa: 'c', mae: 'a', ok: false, unica: false, busca: 'x' },
    { id: 'a-v2', titulo: 'A', som: '2', capa: 'c', mae: 'a', ok: true, unica: true, busca: 'x' },
    { id: 'b-v1', titulo: 'B', som: '3', capa: 'c', mae: 'b', ok: true, unica: true, busca: 'x' },
    { id: 'c-v2', titulo: 'A', som: '4', capa: 'c', mae: 'a', ok: true, unica: false, busca: 'x' }, // clipe novo de A
  ];
  assert.deepEqual(filaDe(lista).map((m) => m.id), ['a-v2', 'b-v1']);
  assert.deepEqual(Object.keys(filaDe(lista)[0]), ['id', 'titulo', 'som', 'capa']);
  assert.deepEqual(filaDe([lista[0], lista[3]]).map((m) => m.id), ['c-v2']); // sem a principal, a aprovada
  assert.deepEqual(filaDe([lista[0]]).map((m) => m.id), ['a-v1']); // só há a segunda: toca ela
  assert.deepEqual(filaDe([]), []);
});

test('em qualquer busca do acervo, nenhuma música some da fila e nenhuma repete', () => {
  const buscas = new Set(['']);
  for (const m of cards) for (let n = 1; n <= m.id.length; n++) buscas.add(m.id.slice(0, n)); // MVD#1, MVD#15, MVD#154…
  for (const m of cards) buscas.add(m.titulo);
  for (const q of buscas) {
    const lista = cards.filter((m) => m.id.startsWith(q) || m.titulo === q);
    const fila = filaDe(lista).map((m) => maeDe(m.id));
    assert.deepEqual(fila, maes(lista), `busca "${q}"`);
  }
  assert.equal(filaDe(cards.filter((m) => m.id.startsWith('MVD#154'))).length, 1);
});

test('a rádio dá a volta nos dois sentidos', () => {
  assert.equal(andar(0, 3, 1), 1);
  assert.equal(andar(2, 3, 1), 0);
  assert.equal(andar(0, 3, -1), 2);
  assert.equal(andar(0, 0, 1), 0);
});

test('embaralhar não perde nem repete, e a que toca continua sendo a primeira', () => {
  const fila = 'abcdefgh'.split('').map((id) => ({ id }));
  let s = 7;
  const nova = embaralhar(fila, 3, () => ((s = (s * 16807) % 2147483647) / 2147483647));
  assert.equal(nova[0].id, 'd');
  assert.deepEqual(nova.map((m) => m.id).sort(), fila.map((m) => m.id).sort());
  assert.notDeepEqual(nova.slice(1), fila.filter((m) => m.id !== 'd'));
});
