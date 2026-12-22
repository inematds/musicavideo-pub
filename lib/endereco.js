// O que se está buscando mora no endereço: o link sai filtrado, e voltar de uma
// página não perde a busca. Só mexe nas chaves pedidas — `utm_source` e a âncora
// de quem chegou por uma campanha continuam onde estavam.
export function gravarNoEndereco(valores) {
  const p = new URLSearchParams(window.location.search);
  for (const [chave, valor] of Object.entries(valores)) {
    if (valor) p.set(chave, valor);
    else p.delete(chave);
  }
  const s = p.toString();
  window.history.replaceState(
    null,
    '',
    `${window.location.pathname}${s ? `?${s}` : ''}${window.location.hash}`
  );
}
