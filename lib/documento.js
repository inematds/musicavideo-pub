// A análise chega como markdown escrito por um script: seções fixas, rótulos sem
// acento e valores de Python (`None`, `True`). Antes ela ia inteira para um
// `<pre>`; agora cada análise tem página própria, e quem chega nela pelo Google
// ou por um link nunca viu o painel. Aqui o texto vira blocos que a página
// desenha, já com a faxina feita. Não importa nada, para o `npm test` alcançar.

const SECOES = new Map([
  ['Camera (bloco a bloco)', 'Câmera, bloco a bloco'],
  ['Pos', 'Pós-produção'],
]);

const ROTULOS = [
  [/^Musica:/, 'Música:'],
  [/^Lente\/DOF:/, 'Lente e foco:'],
  [/^SFX:/, 'Efeitos sonoros:'],
  [/^LUT sugerida:/, 'Tratamento de cor sugerido (LUT):'],
  [/^Mood\/energia:/, 'Clima e energia:'],
  [/^CTA:/, 'Chamada final:'],
];

// O modelo que escreve a análise ora acentua, ora não: "estático" e "estatico"
// na mesma página. Estas são as palavras que mais se repetem sem acento no acervo
// e que SÓ existem com acento em português; as que também são inglês ou verbo
// (camera, video, media, continua, pratica) ficam de fora, porque corrigir errado
// é pior que não corrigir.
const COM_ACENTO = Object.fromEntries(
  `nível médio médios estático estática plongée rápida rápido rápidos refrão refrões ambiência
  clímax sequência sequências estética telão telões épico épica épicos violão dança dançando
  energético eufórico contínuo eletrônica analógico analógica dinâmica dinâmicas dinâmico
  dinâmicos fumaça salão chapéu multidão melancólico romântico estúdio água cenográfico
  cenográficos tripé estádio elétrico elétrica nostálgico cênica braços presença enérgico
  acústica acústico máquina tungstênio chão nórdico gaúcho clássica clássico canhões aérea aéreas
  aéreo aéreos alternância partículas atrás mãos título títulos práticos abraço sépia mínimo
  começa didático único gráfica gráfico estéreo pirotécnicas faíscas lábios geométrica ângulo
  ângulos trás terço galpão peão crianças interlúdio visível celebratório apocalíptico órgão grão
  fotográfico espaço inteligência altíssima rítmica cenário aquático estátua óptico pôr`
    .split(/\s+/)
    .map((p) => [p.normalize('NFD').replace(/[\u0300-\u036f]/g, ''), p])
    .filter(([sem]) => sem !== 'por')
);

export function acentuar(s) {
  return String(s || '').replace(/[A-Za-zÀ-ú]+/g, (p) => {
    const m = p.toLowerCase();
    // Nenhuma palavra do português termina em "cao", "coes" ou "sao" sem til. As
    // duas exceções são de fora: "cacao", como o inglês escreve, e a cidade.
    const certa =
      COM_ACENTO[m] ||
      (m.length > 4 && /(cao|coes|sao|soes)$/.test(m) && !['cacao', 'macao'].includes(m)
        ? m.replace(/cao$/, 'ção').replace(/coes$/, 'ções').replace(/sao$/, 'são').replace(/soes$/, 'sões')
        : m);
    if (certa === m) return p;
    if (p === p.toUpperCase()) return certa.toUpperCase();
    return p[0] === p[0].toUpperCase() ? certa[0].toUpperCase() + certa.slice(1) : certa;
  });
}

function nomeDaSecao(s) {
  return (SECOES.get(s) || s)
    .replace(/^Prompts p\/ gerador de video/, 'Prompts para gerador de vídeo')
    .replace(/: facil\)/, ': fácil)')
    .replace(/: dificil\)/, ': difícil)')
    .replace(/: media\)/, ': média)');
}

// Corrige só o que é prosa: o que está entre crases é prompt, quase sempre em
// inglês, e quem copia tem de receber igual ao que foi testado.
function comAcento(s) {
  let t = String(s || '');
  for (const [re, certo] of ROTULOS) if (re.test(t)) { t = t.replace(re, certo); break; }
  return t.split(/(`[^`]+`)/).map((p) => (p.startsWith('`') ? p : acentuar(p))).join('');
}

// "legendas: None", "Tipografia: None (None)", "~None bpm" e "SFX: -" não informam
// nada: saem. "match cut: False" vira "não". Item que ficou vazio some.
export function limparItem(s) {
  const t = comAcento(String(s || '').trim()).replace(/^Música: True(?: · |$)/, 'Música: ');
  const vazio = /^~?(None|-|–|n\/a)(\/None)?( bpm)?$/i;
  return t
    .split(' · ')
    .map((p) => p.replace(/\s*\(None\)/g, '').replace(/: True$/, ': sim').replace(/: False$/, ': não').trim())
    .filter((p) => p && !vazio.test(p) && !vazio.test(p.replace(/^[^:]+:\s*/, '')) && !/:$/.test(p))
    .join(' · ');
}

// "**forte** e `código`" → pedaços, para virar elementos (nunca HTML cru).
export function pedacos(s) {
  return String(s || '')
    .split(/(\*\*[^*]+\*\*|`[^`]+`)/)
    .filter(Boolean)
    .map((p) => {
      if (/^\*\*[^*]+\*\*$/.test(p)) return { forte: p.slice(2, -2) };
      if (/^`[^`]+`$/.test(p)) return { codigo: p.slice(1, -1) };
      return { texto: p };
    });
}

export function secoesDoDoc(doc) {
  const secoes = [];
  let secao = null;
  let bloco = null;
  let cerca = null; // o conteúdo de um ``` em aberto
  let pular = false; // dentro do recado que só serve para o bot

  const novo = (tipo, extra) => {
    bloco = { tipo, ...extra };
    secao.blocos.push(bloco);
  };

  for (const bruta of String(doc || '').split('\n')) {
    if (cerca) {
      if (bruta.startsWith('```')) {
        if (!pular && secao) novo('codigo', { texto: cerca.join('\n') });
        cerca = null;
        pular = false;
        bloco = null;
      } else cerca.push(bruta);
      continue;
    }
    if (bruta.startsWith('```')) {
      cerca = [];
      continue;
    }
    const linha = bruta.trim();
    if (linha.startsWith('## ')) {
      secao = { titulo: nomeDaSecao(linha.slice(3).trim()), blocos: [] };
      secoes.push(secao);
      bloco = null;
      continue;
    }
    // Antes da primeira seção vêm título, fonte, duração e o resumo: a página já
    // mostra os quatro no topo.
    if (!secao) continue;
    if (!linha) {
      bloco = null;
      continue;
    }
    if (linha.startsWith('**No bot, de uma vez')) {
      pular = true;
      bloco = null;
      continue;
    }
    if (linha.startsWith('### ')) {
      novo('subtitulo', { texto: acentuar(linha.slice(4).trim()) });
      bloco = null;
      continue;
    }
    const item = /^(-|\d+\.)\s+(.*)$/.exec(linha);
    if (item) {
      const tipo = item[1] === '-' ? 'lista' : 'passos';
      const texto = tipo === 'lista' ? limparItem(item[2]) : comAcento(item[2].trim());
      if (!texto) continue;
      if (bloco?.tipo !== tipo) novo(tipo, { itens: [] });
      bloco.itens.push(texto);
      continue;
    }
    if (linha.startsWith('>')) {
      const texto = linha.replace(/^>\s?/, '');
      if (bloco?.tipo !== 'citacao') novo('citacao', { texto });
      else bloco.texto += `\n${texto}`;
      continue;
    }
    novo('texto', { texto: comAcento(linha) });
    bloco = null;
  }
  return secoes.filter((s) => s.blocos.length);
}
