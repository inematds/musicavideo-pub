// O que uma produção É: de onde veio a música, qual é a letra, qual foi o pedido.
// Recebe a lista de produções e não importa o manifesto, para o `npm test` poder
// rodar as mesmas regras que a página usa, contra os dados de verdade.
import { letraDoDoc, nomeDoIdioma, partesDaLetra } from './textos.js';

// A PRODUÇÃO-MÃE. Muita produção é um clipe novo em cima de uma música que já
// existia, e o campo `origem_mvd` diz qual (a música entrou com `--faixa-pronta
// MVD#132:1`). O sufixo no slug (`…-kling` nasceu de `…`) só conta para produção
// SEM plano próprio: `…-2` também aparece quando dois pedidos começam iguais, e
// aí são duas músicas — "Em Pouca Foto" ganharia a letra de "Menos Eu".
// Quem não tem mãe no acervo é mãe de si mesma.
export function raizDe(lista, x) {
  let atual = x;
  const vistos = new Set();
  while (atual && !vistos.has(atual.slug)) {
    vistos.add(atual.slug);
    const mae = maeDe(lista, atual);
    if (!mae) return atual;
    atual = mae;
  }
  return x;
}

function maeDe(lista, x) {
  if (x.origem_mvd) {
    const o = lista.find((p) => p.mvd === x.origem_mvd && p.slug !== x.slug);
    if (o) return o;
  }
  if (letraDoDoc(x.doc)) return null;
  let slug = x.slug || '';
  while (slug.includes('-')) {
    slug = slug.slice(0, slug.lastIndexOf('-'));
    const o = lista.find((p) => p.slug === slug);
    if (o) return o;
  }
  return null;
}

// As outras produções da MESMA música: outro clipe, a mesma canção.
export function outrosClipes(lista, x) {
  const raiz = raizDe(lista, x).slug;
  return lista.filter((o) => o.slug !== x.slug && raizDe(lista, o).slug === raiz);
}

export function instrumental(lista, x) {
  return /"instrumental":\s*true/.test(raizDe(lista, x).doc || '');
}

// Menos de duas linhas cantadas não é letra: é a anotação que o planejador deixa
// quando não recebeu nenhuma ("Letra da faixa trazida pelo usuário…").
function cantada(letra) {
  return partesDaLetra(letra.texto).flatMap((p) => p.linhas).filter(Boolean).length > 1;
}

// A letra desta música. Quem manda é a produção-mãe: o áudio é o dela, então a
// letra também é. A da própria produção só vale se a mãe não tiver.
export function letraDe(lista, x) {
  if (instrumental(lista, x)) return null;
  for (const p of [raizDe(lista, x), x]) {
    const l = p.letra?.texto ? { texto: p.letra.texto, idioma: p.letra.idioma || '' } : letraDoDoc(p.doc);
    if (l && cantada(l)) return l;
  }
  return null;
}

export function linguaDe(lista, x) {
  return nomeDoIdioma(letraDe(lista, x)?.idioma);
}

// O pedido que deu origem à música. Em quatro produções ele é só o argumento de
// linha de comando que reaproveitou a faixa: aí vale o da mãe, que é o texto que
// alguém escreveu. Opções soltas (`--en-US`) também não são pedido.
export function pedidoDe(lista, x) {
  const limpar = (s) =>
    String(s || '').replace(/(^|\s)--[a-z][\w-]*(?:[ =]MVD#\S+)?/gi, ' ').trim();
  return limpar(x.solicitacao) || limpar(raizDe(lista, x).solicitacao);
}
