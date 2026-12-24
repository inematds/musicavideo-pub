export const REPO = process.env.HF_REPO || 'Inematds/musicavideo-acervo';

// A DIVISÃO: mídia no Hugging Face, texto aqui.
//
// O manifesto é texto — títulos, letras, prompts, decupagem, as análises — e é
// exatamente o que esta página renderiza. Por isso ele mora no repo, viaja no
// build e sai junto com o deploy: a página desenha sem depender de rede
// nenhuma. Buscá-lo do HF deixaria a vitrine refém do HF estar de pé para
// mostrar até o próprio título.
//
// Já os arquivos pesados (clipe, faixa, capa) não moram aqui: o manifesto traz
// as URLs do HF e o navegador busca direto lá, que é o que mantém esta app leve e
// o range request do vídeo funcionando. A exceção é a capa deitada
// (`app/capa/[id]`): ela busca a quadrada no HF e a devolve em 16:9, sem guardar.
import inspiracoes from '@/data/inspiracoes.json';
import manifest from '@/data/manifest.json';
import { acentuar } from './documento';
import { inspiracaoDe, instrumental, linguaDe, raizDe, representa } from './producao';
import { casaDoVideo, codigosDoIdioma, familiaDe, semAcento, tituloDaAnalise, ytid } from './textos';

export function carregarAcervo() {
  return {
    musicavideo: manifest.musicavideo || [],
    analisevideo: manifest.analisevideo || [],
    erro: null,
  };
}

// O `#` do número do bot (`MVD#122`) NÃO pode ir para a URL: o navegador lê
// tudo depois dele como âncora, então `/mvd#122` vira um pedido de `/mvd` e o
// link morre. Aqui ele vira `-`, e o encontro continua aceitando a forma crua.
export function idSeguro(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function slugDoMvd(x) {
  return idSeguro(x.mvd || x.slug || '');
}

export function acharProducao(acervo, id) {
  const alvo = idSeguro(id);
  return acervo.musicavideo.find(
    (x) => slugDoMvd(x) === alvo || idSeguro(x.slug) === alvo
  );
}

// UMA MÚSICA, UMA PEÇA. O Suno entrega duas faixas por pedido e cada uma é uma
// música diferente — mesma letra, mesmo material de vídeo, outra interpretação.
// Empilhá-las dentro de um card só obrigava a comparar antes de ouvir; aqui
// cada uma tem o seu card e a sua página, com o clipe dela tocando inteiro.
// O texto (pedido, prompts, decupagem) se repete nas duas de propósito: é o
// preço de cada página se bastar sozinha.
// Faixa numerada vira `-v1`/`-v2`. Faixa SEM número (produção antiga que tem
// `faixa.mp3` ao lado de `faixa-1.mp3`) cairia em `-v1` e roubaria a URL da
// primeira — então ela usa o nome do arquivo, e duas páginas nunca disputam o
// mesmo endereço.
export function idDaMusica(x, f) {
  const base = slugDoMvd(x);
  const n = idSeguro(f.n);
  return n ? `${base}-v${n}` : `${base}-${idSeguro((f.nome || 'faixa').replace(/\.[^.]+$/, ''))}`;
}

export function musicas(acervo) {
  const fora = [];
  const vistos = new Set();
  for (const x of acervo.musicavideo) {
    for (const f of x.faixas || []) {
      let id = idDaMusica(x, f);
      // Rede de segurança: id repetido viraria duas páginas no mesmo endereço,
      // e o build escolheria uma delas em silêncio.
      while (vistos.has(id)) id += '-b';
      vistos.add(id);
      // `thumb` é a capa reduzida (~30 KB de JPEG contra 1,2 MB de PNG): é ela
      // que o card da grade pede. A capa cheia continua vindo em `capa`, para
      // o detalhe, o poster do vídeo e o clique em tamanho real.
      fora.push({
        id,
        producao: x,
        faixa: { ...f, capa: f.capa || x.capa, thumb: f.thumb || x.thumb || f.capa || x.capa },
      });
    }
  }
  return fora;
}

export function acharMusica(acervo, id) {
  const alvo = idSeguro(id);
  return musicas(acervo).find((m) => m.id === alvo);
}

export function mb(bytes) {
  if (!bytes) return '';
  return bytes >= 1073741824
    ? `${(bytes / 1073741824).toFixed(1)} GB`
    : `${Math.round(bytes / 1048576)} MB`;
}

// O código BCP 47 da letra, para o `lang` do HTML: é o que deixa o navegador
// oferecer a tradução e o leitor de tela trocar de voz. Letra em mais de uma
// língua não tem código — melhor nenhum que um errado.
export function langDaLetra(letra) {
  const cods = codigosDoIdioma(letra?.idioma);
  return cods.length === 1 ? cods[0] : undefined;
}

// O que UM CARD precisa, e nada além. A grade é um componente de navegador
// (busca, filtro, "mostrar mais"), então tudo que entra aqui viaja na página:
// passar a produção inteira mandaria prompts e plano de todas para quem só quer
// ouvir uma. A `busca` já vai sem acento e em minúsculas.
export function cartao(acervo, m) {
  const { producao: x, faixa: f } = m;
  const lista = acervo.musicavideo;
  const lingua = instrumental(lista, x) ? 'instrumental' : linguaDe(lista, x);
  return {
    id: m.id,
    chave: slugDoMvd(x),
    titulo: x.titulo,
    mvd: x.mvd,
    n: f.n,
    ok: Boolean(f.aprovada),
    unica: representa(lista, x, f),
    // A MÚSICA por trás do card: clipe novo em cima dela tem outro `chave` e o mesmo `mae`.
    mae: slugDoMvd(raizDe(lista, x)),
    clipe: Boolean(f.clipe),
    capa: f.thumb,
    som: f.url,
    familia: familiaDe(x.genero),
    meta: [x.genero, x.bpm && `${x.bpm} bpm`, x.tom, f.bytes && mb(f.bytes)].filter(Boolean).join(' · '),
    busca: semAcento(
      [x.titulo, x.mvd, x.genero, x.tom, x.bpm && `${x.bpm} bpm`, lingua, (x.tags || []).join(' ')]
        .filter(Boolean)
        .join(' ')
    ),
  };
}

// A capa deitada desta música. O `v` muda quando a produção muda: sem ele, a CDN
// guardaria por um ano a capa que foi trocada ontem.
export function capaDeitada(m) {
  const v = String(m.producao.atualizado || '').replace(/\D/g, '').slice(0, 14);
  return `/capa/${m.id}.jpg${v ? `?v=${v}` : ''}`;
}

// ───────────────────────────── análises ─────────────────────────────

// O `slug` é o endereço de cada análise. O título e a casa do vídeo saem do que
// veio do site de origem, já limpos (ver `textos.js`).
export function analises(acervo) {
  return acervo.analisevideo.map((a) => ({
    ...a,
    id: idSeguro(a.slug),
    nome: tituloDaAnalise({ ...a, resumo: acentuar(a.resumo) }),
    casa: casaDoVideo(a.url),
    yt: casaDoVideo(a.url)?.nome === 'YouTube' ? ytid(a.url) : '',
    ritmo: acentuar(a.ritmo),
    resumo: acentuar(a.resumo),
    mood: acentuar(a.mood),
    tags: (a.tags || []).map(acentuar),
  }));
}

export function acharAnalise(acervo, id) {
  const alvo = idSeguro(id);
  return analises(acervo).find((a) => a.id === alvo);
}

// O vídeo que inspirou a música, e as músicas que cada análise inspirou.
export function analiseDe(acervo, x) {
  const slug = inspiracaoDe(acervo.musicavideo, x, inspiracoes);
  return slug ? acharAnalise(acervo, slug) : undefined;
}

export function musicasDa(acervo, a) {
  const lista = acervo.musicavideo;
  return musicas(acervo).filter(
    (m) =>
      representa(lista, m.producao, m.faixa) &&
      idSeguro(inspiracaoDe(lista, m.producao, inspiracoes)) === a.id
  );
}
