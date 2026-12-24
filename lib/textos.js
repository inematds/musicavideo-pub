// As funções de TEXTO da vitrine: tiram do manifesto o que a tela precisa dizer.
//
// Vivem fora de `acervo.js` por dois motivos. Não importam nada, então o
// `npm test` roda só com o Node, sem build. E podem ir para o navegador: quem
// importa `acervo.js` num componente de cliente leva junto o manifesto inteiro
// (1,6 MB), e a página que devia ser leve vira a mais pesada do site.

export function semAcento(s) {
  return String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

// Corta na palavra, nunca no meio dela. O `…` só aparece quando algo saiu.
export function cortar(s, max) {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const corte = t.slice(0, max + 1);
  const fim = corte.lastIndexOf(' ');
  return `${corte.slice(0, fim > max * 0.5 ? fim : max).replace(/[\s,;:.–—-]+$/, '')}…`;
}

// ───────────────────────────── a letra ─────────────────────────────

// A letra já viaja no manifesto, dentro do `doc` (o PLANO em markdown), no
// bloco cercado logo depois de `**Letra**`. É o mesmo texto do `plano.json`.
const RE_LETRA = /\*\*Letra\*\*([^\n]*)\n+```[^\n]*\n([\s\S]*?)\n```/;

export function letraDoDoc(doc) {
  const m = RE_LETRA.exec(doc || '');
  if (!m || !m[2].trim()) return null;
  // "(origem: `gerada`, pt-BR):" → "pt-BR". O idioma é texto livre do
  // planejador: chega "us-EN", "mn + zh + en (aprox. 40% mongol…)".
  const idioma = m[1]
    .trim()
    .replace(/^\(origem:\s*`[^`]*`\s*,?\s*/, '')
    .replace(/\)?:?$/, '')
    .trim();
  return { texto: m[2].trim(), idioma };
}

const LINGUAS = {
  pt: 'português',
  en: 'inglês',
  es: 'espanhol',
  sw: 'suaíli',
  ff: 'fulfulde',
  mn: 'mongol',
  zh: 'mandarim',
};

// Os códigos citados no rótulo livre, na ordem em que aparecem.
export function codigosDoIdioma(rotulo) {
  const t = String(rotulo || '').toLowerCase();
  const achados = [];
  for (const [cod, nome] of Object.entries(LINGUAS)) {
    const porCodigo = t.search(new RegExp(`(^|[^a-zà-ú])${cod}([^a-zà-ú]|$)`));
    const porNome = t.indexOf(nome);
    const onde = [porCodigo, porNome].filter((i) => i >= 0);
    if (onde.length) achados.push([Math.min(...onde), cod]);
  }
  return achados.sort((a, b) => a[0] - b[0]).map(([, cod]) => cod);
}

export function nomeDoIdioma(rotulo) {
  const nomes = codigosDoIdioma(rotulo).map((c) => LINGUAS[c]);
  if (!nomes.length) return '';
  if (nomes.length === 1) return nomes[0];
  return `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`;
}

// "Verse 1 - old male voice, half spoken" → "Verse 1". O resto da marcação é
// direção para o Suno, não é letra: quem lê quer saber em que parte está.
export function nomeDaParte(marca) {
  return String(marca || '').split(/\s[-–—]\s|[,:;|(]/)[0].trim();
}

// A letra em blocos: `[{ parte, linhas }]`. Linha vazia no meio do bloco fica
// (separa estrofe); nas pontas, sai.
export function partesDaLetra(texto) {
  const blocos = [];
  let atual = { parte: '', linhas: [] };
  const fecha = () => {
    while (atual.linhas.length && !atual.linhas[0]) atual.linhas.shift();
    while (atual.linhas.length && !atual.linhas[atual.linhas.length - 1]) atual.linhas.pop();
    if (atual.parte || atual.linhas.length) blocos.push(atual);
  };
  for (const bruta of String(texto || '').split('\n')) {
    const linha = bruta.trim();
    const m = /^\[([^\]]+)\]\s*(.*)$/.exec(linha);
    if (m) {
      fecha();
      atual = { parte: nomeDaParte(m[1]), linhas: m[2] ? [m[2]] : [] };
    } else {
      atual.linhas.push(linha);
    }
  }
  fecha();
  return blocos;
}

// ─────────────────────────── o estilo ───────────────────────────

// São 45 gêneros escritos à mão pelo planejador para 58 produções: um botão
// para cada um não filtra nada. As famílias abaixo são o que uma pessoa
// procuraria. A ORDEM decide: "afro-electronic ancestral" é afro antes de ser
// eletrônica, e "cinematic modern worship" é gospel antes de ser cinematográfica.
const FAMILIAS = [
  ['sertanejo', 'sertanejo, pagode e raiz', /sertanej|sofrencia|agronejo|pagode|samba|nativista|campeir|forro|mpb/],
  ['gospel', 'gospel', /worship|gospel|louvor/],
  ['afro', 'afro e latina', /afro|sahel|fulfulde|ngoma|suaili|latin|reggaeton|merengue/],
  ['epica', 'épica e ancestral', /epico|ancestral|nordic|viking|khoomei|folk mongol/],
  ['eletronica', 'eletrônica', /\bedm\b|house|techno|big room|rave|electronic|eletronic/],
  ['soul', 'soul e balada', /soul|r&b|ballad|balada/],
  ['rock', 'rock e metal', /rock|\bmetal\b/],
  ['pop', 'pop', /pop/],
];

export function familiaDe(genero) {
  const g = semAcento(genero);
  const f = FAMILIAS.find(([, , re]) => re.test(g));
  return f ? f[0] : 'outras';
}

export const NOME_DA_FAMILIA = {
  ...Object.fromEntries(FAMILIAS.map(([id, nome]) => [id, nome])),
  outras: 'outras',
};
export const ORDEM_DAS_FAMILIAS = [...FAMILIAS.map(([id]) => id), 'outras'];

// ────────────────────────── as análises ──────────────────────────

// O campo `url` é o que a pessoa colou no pedido. Uma das análises tem o
// endereço seguido de sete linhas de lixo; vale o primeiro endereço de verdade.
export function primeiraUrl(u) {
  const m = /https?:\/\/[^\s"'<>]+/.exec(String(u || ''));
  return m ? m[0] : '';
}

const CASAS = [
  [/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube'],
  [/(^|\.)(facebook\.com|fb\.watch)$/, 'Facebook'],
  [/(^|\.)instagram\.com$/, 'Instagram'],
  [/(^|\.)tiktok\.com$/, 'TikTok'],
];

// O link dizia "assistir no YouTube" para todo mundo, e 21 das 57 análises são
// de outro lugar. Quem diz de onde o vídeo é, é o endereço.
export function casaDoVideo(u) {
  const url = primeiraUrl(u);
  if (!url) return null;
  let host;
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
  const casa = CASAS.find(([re]) => re.test(host));
  return { url, nome: casa ? casa[1] : host.replace(/^www\./, '') };
}

export function ytid(u) {
  const m = /(?:youtube\.com\/(?:watch\?(?:[^\s#]*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/.exec(
    u || ''
  );
  return m ? m[1] : '';
}

const SEM_NOME = /^(facebook|v[ií]deos?|instagram|reels?|tiktok|(animate|video)_\S+|video by .+|\S+\.(mp4|mov|webm))$/i;

const RE_CONTADOR =
  /^[\d.,]+\s*[KM]?\s*(views|reactions)\s*·\s*[\d.,]+\s*[KM]?\s*(reactions|shares)\s*\|\s*/i;

// O que vem depois do contador é a LEGENDA do post, não um título: "Artista -
// Música , part 1 A high-energy EDM rave music video about… | Página". O nome
// está no começo; o resto é a descrição emendada nele.
function nomeNaLegenda(s) {
  return s
    .split(' | ')[0]
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/^[^\p{L}\p{N}«“"]*full song[^\p{L}\p{N}«“"]*/iu, '')
    .replace(/\s+is (now )?available\b.*$/i, '')
    .replace(/\s*,?\s*\bpart \d+\b.*$/i, '')
    .replace(/(\b\S.{5,}?)\s+\1\b.*$/, '$1')
    .replace(/\s+An? [a-z].*$/, '');
}

// O título vem do site de origem e às vezes não é título: o Facebook devolve
// "Facebook", ou "569K views · 22K reactions | …". Aqui sai o contador, saem as
// hashtags do fim, e o que não tem nome nenhum ganha um do canal com o resumo.
export function tituloDaAnalise(a) {
  const veio = String(a?.titulo || '').trim();
  const semContador = veio.replace(RE_CONTADOR, '');
  const cru = (semContador === veio ? veio : nomeNaLegenda(semContador))
    .replace(/(\s*#[\p{L}\p{N}_]+)+\s*$/u, '')
    .replace(/\s+,/g, ',')
    .replace(/\s+/g, ' ')
    .trim();
  if (cru && !SEM_NOME.test(cru)) return cortar(cru, 90);
  const frase = String(a?.resumo || '').split(/[.;:](?:\s|$)/)[0].trim();
  const canal = String(a?.canal || '').replace(/\s+/g, ' ').trim();
  if (!frase) return canal || cru || 'vídeo sem título';
  if (!canal) return cortar(frase, 70);
  return `${canal}: ${cortar(frase.charAt(0).toLowerCase() + frase.slice(1), 60)}`;
}
