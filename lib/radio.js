// A RÁDIO: uma fila de músicas que passa sozinha para a próxima.
//
// O player mora no `layout`, que o navegador não desmonta ao trocar de página, e a
// lista mora na home. Os dois conversam por evento da janela: quem pede não precisa
// saber quem toca, e a página de uma música não carrega nada disto.
export const PEDE = 'radio:tocar';
export const AVISA = 'radio:agora';

// A home é desmontada quando se abre uma música; ao voltar, ela pergunta quem está no ar.
let noAr = '';
export const agora = () => noAr;

export function avisar(id) {
  noAr = id;
  window.dispatchEvent(new CustomEvent(AVISA, { detail: id }));
}

export function tocarFila(fila, nome = '') {
  if (fila.length) window.dispatchEvent(new CustomEvent(PEDE, { detail: { fila, nome } }));
}

// Uma versão por MÚSICA, e não por produção: as duas do Suno têm a mesma letra, e há
// clipe novo em cima de música antiga. Ouvi-las em seguida parece defeito. De cada
// música que está na lista toca uma: a que a representa; se ela não está, a aprovada;
// senão, a que houver. A ordem é a da tela.
export function filaDe(lista) {
  const peso = (m) => (m.unica ? 2 : m.ok ? 1 : 0);
  const porMusica = new Map();
  for (const m of lista) {
    const tem = porMusica.get(m.mae);
    if (!tem || peso(m) > peso(tem)) porMusica.set(m.mae, m);
  }
  return [...porMusica.values()].map(({ id, titulo, som, capa }) => ({ id, titulo, som, capa }));
}

// A posição seguinte, dando a volta: rádio não acaba.
export function andar(i, total, passo) {
  return total ? (((i + passo) % total) + total) % total : 0;
}

// Embaralha sem mexer no que está tocando: ela vai para o começo e o resto, sorteado.
export function embaralhar(fila, i, sorteio = Math.random) {
  const resto = fila.filter((_, k) => k !== i);
  for (let k = resto.length - 1; k > 0; k--) {
    const j = Math.floor(sorteio() * (k + 1));
    [resto[k], resto[j]] = [resto[j], resto[k]];
  }
  return fila[i] ? [fila[i], ...resto] : resto;
}
