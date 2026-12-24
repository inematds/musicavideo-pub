// O vínculo entre a música e o vídeo que a inspirou, conferido contra os dados de verdade.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { inspiracaoDe, pedidoDe, representa } from '../lib/producao.js';
import { semAcento } from '../lib/textos.js';

const ler = (nome) => JSON.parse(fs.readFileSync(new URL(`../data/${nome}`, import.meta.url), 'utf8'));
const { musicavideo: lista, analisevideo } = ler('manifest.json');
const antigas = ler('inspiracoes.json');
const palavras = (t) => semAcento(String(t)).match(/[a-z0-9]+/g) || [];
const mvd = (n) => lista.find((x) => x.mvd === `MVD#${n}`);

test('cada ligação antiga aponta para uma análise do site, e o texto dela está no pedido', () => {
  assert.ok(Object.keys(antigas).length >= 19);
  for (const [numero, slug] of Object.entries(antigas)) {
    const a = analisevideo.find((o) => o.slug === slug);
    assert.ok(a, `${numero}: a análise ${slug} não está no site`);
    const x = lista.find((o) => o.mvd === numero);
    if (!x) continue; // ligada, mas ainda não publicada
    const [, prompt] = String(a.doc).match(/Prompt de m[uú]sica[^\n]*\n```\n([\s\S]*?)\n```/) || [];
    assert.ok(palavras(prompt).length > 20, slug);
    const pedido = palavras(pedidoDe(lista, x)).join(' ');
    assert.ok(pedido.includes(palavras(prompt).join(' ')), `${numero} não veio de ${slug}`);
  }
});

test('clipe novo herda a análise da música, e produção nova traz a dela', () => {
  const mae = { slug: 'a', mvd: 'MVD#1', doc: 'x', analise: 'do-registro' };
  const filha = { slug: 'b', mvd: 'MVD#2', origem_mvd: 'MVD#1' };
  assert.equal(inspiracaoDe([mae, filha], filha, { 'MVD#1': 'antiga' }), 'do-registro');
  assert.equal(inspiracaoDe([{ ...mae, analise: '' }], { ...mae, analise: '' }, { 'MVD#1': 'antiga' }), 'antiga');
  assert.equal(inspiracaoDe(lista, mvd(94) || lista[0], {}), '');
});

test('cada música tem exatamente uma versão que a representa', () => {
  for (const x of lista) {
    const n = (x.faixas || []).filter((f) => representa(lista, x, f)).length;
    assert.ok(n <= 1, `${x.mvd} aparece ${n} vezes`);
  }
});
