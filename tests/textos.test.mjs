// Roda só com o Node: `npm test`. As funções de texto não importam nada, e os
// exemplos daqui são os casos reais que o manifesto trouxe tortos.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { acentuar, limparItem, pedacos, secoesDoDoc } from '../lib/documento.js';
import { instrumental, letraDe, linguaDe, outrosClipes, pedidoDe, raizDe } from '../lib/producao.js';
import {
  casaDoVideo,
  codigosDoIdioma,
  cortar,
  familiaDe,
  letraDoDoc,
  nomeDaParte,
  nomeDoIdioma,
  partesDaLetra,
  semAcento,
  tituloDaAnalise,
  ytid,
} from '../lib/textos.js';

const manifesto = JSON.parse(
  fs.readFileSync(new URL('../data/manifest.json', import.meta.url), 'utf8')
);

test('a letra sai do doc, com o idioma limpo', () => {
  const doc = '## Música\n\n**Letra** (origem: `gerada`, pt-BR):\n\n```\n[Refrão]\nEu fico\n```\n\n## Capa';
  assert.deepEqual(letraDoDoc(doc), { texto: '[Refrão]\nEu fico', idioma: 'pt-BR' });
  assert.equal(letraDoDoc('sem letra nenhuma'), null);
  assert.equal(letraDoDoc(null), null);
});

const lista = manifesto.musicavideo;
const mvd = (n) => lista.find((x) => x.mvd === `MVD#${n}`);

test('toda produção cantada mostra uma letra de verdade, no idioma dela', () => {
  for (const x of lista) {
    if (instrumental(lista, x)) {
      assert.equal(letraDe(lista, x), null, x.mvd);
      continue;
    }
    const l = letraDe(lista, x);
    assert.ok(l, `sem letra: ${x.mvd}`);
    assert.ok(linguaDe(lista, x), `idioma sem nome: ${x.mvd} (${l.idioma})`);
    // A anotação interna do planejador já apareceu no site como se fosse letra.
    assert.ok(!/não transcrita|trazida pelo usuário/.test(l.texto), x.mvd);
  }
  assert.deepEqual(lista.filter((x) => instrumental(lista, x)).map((x) => x.mvd), ['MVD#104']);
});

test('a produção-mãe é a da música, e não a de nome parecido', () => {
  const mae = (n) => raizDe(lista, mvd(n)).mvd;
  assert.equal(mae(158), 'MVD#132'); // --faixa-pronta MVD#132:1
  assert.equal(mae(130), 'MVD#100');
  assert.equal(mae(126), 'MVD#125'); // `…-kling`, sem plano próprio
  // O slug destas é o da outra com `-2`: dois pedidos que começavam iguais.
  for (const n of [162, 150, 149]) assert.equal(mae(n), `MVD#${n}`);
  assert.deepEqual(outrosClipes(lista, mvd(147)).map((o) => o.mvd).sort(), ['MVD#159', 'MVD#160']);
  assert.deepEqual(outrosClipes(lista, mvd(104)), []);
});

test('o pedido é o texto de alguém, nunca o argumento do comando', () => {
  for (const x of lista) {
    const p = pedidoDe(lista, x);
    assert.ok(p.length > 20, `${x.mvd}: "${p}"`);
    assert.ok(!/(^|\s)--[a-z]/i.test(p), `${x.mvd}: ${p.slice(0, 60)}`);
  }
  assert.equal(pedidoDe(lista, mvd(159)), pedidoDe(lista, mvd(147)));
  // Marca de código e ícone de botão vieram junto no copiar e colar (MVD#174 e #178).
  for (const x of lista) assert.ok(!/`|[\uE000-\uF8FF]| {2}/.test(pedidoDe(lista, x)), x.mvd);
});

test('idioma escrito à mão vira nome de língua', () => {
  assert.equal(nomeDoIdioma('en-US'), 'inglês');
  assert.equal(nomeDoIdioma('us-EN'), 'inglês');
  assert.equal(nomeDoIdioma('pt-BR com trechos em espanhol (portunhol)'), 'português e espanhol');
  assert.equal(
    nomeDoIdioma('mn + zh + en (aprox. 40% mongol, 30% mandarim, 30% inglês)'),
    'mongol, mandarim e inglês'
  );
  assert.equal(nomeDoIdioma(''), '');
  assert.deepEqual(codigosDoIdioma('zh-CN'), ['zh']);
});

test('a marcação do Suno vira nome de parte, sem a direção de palco', () => {
  assert.equal(nomeDaParte('Verse 1 - old male voice, half spoken'), 'Verse 1');
  assert.equal(nomeDaParte('Refrão – vocal feminino, grupo responde'), 'Refrão');
  assert.equal(nomeDaParte('Pré-refrão'), 'Pré-refrão');
  assert.deepEqual(partesDaLetra('\n[Verso 1]\na\n\nb\n\n[Refrão] c\n'), [
    { parte: 'Verso 1', linhas: ['a', '', 'b'] },
    { parte: 'Refrão', linhas: ['c'] },
  ]);
  assert.deepEqual(partesDaLetra(''), []);
});

test('cada gênero cai na família certa', () => {
  const casos = {
    'sertanejo romântico / sofrência contemporânea': 'sertanejo',
    'pagode contemporâneo / pagode romântico 2026': 'sertanejo',
    'worship cinematográfico moderno / pop-rock orquestral gospel': 'gospel',
    'afro-electronic ancestral em suaíli (canto responsorial com baixo moderno)': 'afro',
    'latin fusion — reggaeton dembow + merengue clássico': 'afro',
    'épico mongol cinematográfico (khoomei + morin khuur)': 'epica',
    'nordic folk anthem rock': 'epica',
    'tech house / deep house vocal': 'eletronica',
    'neo-soul ballad': 'soul',
    'late 1960s hard rock': 'rock',
    'melodic death metal': 'rock',
    'epic symphonic viking metal': 'epica',
    'jazz com naipe de metais': 'outras',
    'valsa brasileira': 'outras',
  };
  for (const [g, f] of Object.entries(casos)) assert.equal(familiaDe(g), f, g);
  // Gênero novo do acervo que não caiu em família nenhuma: decidir, não esconder.
  assert.deepEqual(
    manifesto.musicavideo.filter((x) => familiaDe(x.genero) === 'outras').map((x) => x.genero),
    []
  );
});

test('o rótulo do link diz de onde o vídeo é', () => {
  assert.equal(casaDoVideo('https://www.facebook.com/share/r/19KSpbHCMh/').nome, 'Facebook');
  assert.equal(casaDoVideo('https://youtu.be/PLq2A_GJbDw').nome, 'YouTube');
  assert.equal(casaDoVideo('https://music-times.net/shakira').nome, 'music-times.net');
  assert.equal(casaDoVideo(''), null);
  const sujo = 'https://www.youtube.com/watch?v=GC5E8ie2pdM\n\nanalisevideo: www.youtube.com\n';
  assert.deepEqual(casaDoVideo(sujo), {
    url: 'https://www.youtube.com/watch?v=GC5E8ie2pdM',
    nome: 'YouTube',
  });
  // Endereço que só PARECE do YouTube não ganha o nome dele.
  assert.equal(casaDoVideo('https://youtube.com.exemplo.net/x').nome, 'youtube.com.exemplo.net');
});

test('o id do YouTube sai de qualquer formato de link', () => {
  assert.equal(ytid('https://www.youtube.com/watch?v=-UUe7g8-E0k'), '-UUe7g8-E0k');
  assert.equal(ytid('https://www.youtube.com/watch?list=RD1&v=f58W_FVXBLg'), 'f58W_FVXBLg');
  assert.equal(ytid('https://www.youtube.com/shorts/-j7Up8FND6A'), '-j7Up8FND6A');
  assert.equal(ytid('https://youtu.be/3JWTaaS7LdU?si=x'), '3JWTaaS7LdU');
  assert.equal(ytid('https://www.facebook.com/reel/1237552808346189'), '');
});

test('nenhuma análise fica chamada só de "Facebook"', () => {
  const t = (titulo, canal = '', resumo = '') => tituloDaAnalise({ titulo, canal, resumo });
  assert.equal(
    t('569K views · 22K reactions | RavenstrikeX - El Dorado Rave , part 1 A high-energy EDM rave musi'),
    'RavenstrikeX - El Dorado Rave'
  );
  assert.equal(
    t('1M views · 37K reactions | RavenstrikeX - Cringe in My Head Cringe in My Head is a high-energy '),
    'RavenstrikeX - Cringe in My Head'
  );
  assert.equal(t('VALHALLA CALLING - Ragal Ironbull #valhalla #vikings'), 'VALHALLA CALLING - Ragal Ironbull');
  assert.equal(t('Facebook', 'Lilly Palmer', 'Uma DJ toca. Resto.'), 'Lilly Palmer: uma DJ toca');
  assert.equal(t('Vídeo', '', 'Uma DJ toca. Resto.'), 'Uma DJ toca');
  assert.equal(t('Facebook'), 'Facebook');
  for (const a of manifesto.analisevideo) {
    const nome = tituloDaAnalise(a);
    assert.ok(!/^(facebook|v[ií]deo|instagram)$|views ·|reactions/i.test(nome), nome);
    assert.ok(nome.length <= 130, nome);
  }
});

test('o corte respeita a palavra e só marca quando corta', () => {
  assert.equal(cortar('um dois três', 50), 'um dois três');
  assert.equal(cortar('um dois três quatro', 13), 'um dois três…');
  assert.equal(cortar(null, 10), '');
  assert.equal(semAcento('Sofrência ÉPICA'), 'sofrencia epica');
});

test('o documento da análise perde o que é do script', () => {
  assert.equal(limparItem('Transicoes: -'), '');
  assert.equal(limparItem('Tipografia: serifada · legendas: None'), 'Tipografia: serifada');
  assert.equal(limparItem('match cut: False · jump cut: True'), 'match cut: não · jump cut: sim');
  assert.equal(limparItem('Musica: True · Rock · ~146 bpm'), 'Música: Rock · ~146 bpm');
  assert.equal(limparItem('Tipografia: None (None)'), '');
  assert.equal(limparItem('Musica: False · None/None · ~None bpm · None'), 'Música: não');
  assert.deepEqual(pedacos('**a** e `b`'), [{ forte: 'a' }, { texto: ' e ' }, { codigo: 'b' }]);
  const doc = [
    '# analisevideo — X', 'Fonte: y', '', 'resumo', '',
    '## Pos', '- LUT sugerida: Vintage', '- CTA: None', '',
    '## Refazer semelhante', '> linha um', '> linha dois', '',
    '**No bot, de uma vez:**', '```', 'musicavideo: segredo', '```', '',
    '1. passo', '2. outro',
  ].join('\n');
  assert.deepEqual(secoesDoDoc(doc), [
    { titulo: 'Pós-produção', blocos: [{ tipo: 'lista', itens: ['Tratamento de cor sugerido (LUT): Vintage'] }] },
    {
      titulo: 'Refazer semelhante',
      blocos: [
        { tipo: 'citacao', texto: 'linha um\nlinha dois' },
        { tipo: 'passos', itens: ['passo', 'outro'] },
      ],
    },
  ]);
  for (const a of manifesto.analisevideo) {
    const s = secoesDoDoc(a.doc);
    assert.ok(s.length >= 7, `${a.slug}: só ${s.length} seções`);
    assert.ok(!JSON.stringify(s).includes('No bot, de uma vez'), a.slug);
    const prosa = s.flatMap((x) => x.blocos).flatMap((b) => b.itens || (b.tipo === 'texto' ? [b.texto] : []));
    for (const t of prosa) assert.ok(!/\b(None|True|False)\b/.test(t), `${a.slug}: ${t.slice(0, 80)}`);
  }
});

test('o acento volta só onde não há dúvida', () => {
  assert.equal(acentuar('Iluminacao estatica, nivel medio'), 'Iluminação estática, nível médio');
  assert.equal(acentuar('MULTIDAO em transicoes rapidas'), 'MULTIDÃO em transições rapidas');
  // Inglês e palavra que existe sem acento ficam como estão.
  assert.equal(acentuar('camera shake, video, media, continua'), 'camera shake, video, media, continua');
  assert.equal(limparItem('Prompt: `medio nivel` nivel'), 'Prompt: `medio nivel` nível');
  assert.equal(acentuar('plano-sequencia'), 'plano-sequência');
  const doAcervo = 'High-energy Hard Techno, Fibonacci, Ragal Ironbull, warm medium shot, Osaka, Macao';
  assert.equal(acentuar(doAcervo), doAcervo);
});
