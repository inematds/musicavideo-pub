import { analises, carregarAcervo, musicas } from '@/lib/acervo';
import { SITE } from '@/lib/site';

// Uma linha por página de verdade. A rota antiga (`/mvd-013`) fica de fora: ela
// mostra a mesma coisa que a da versão, e o `canonical` já aponta para lá.
export default function sitemap() {
  const acervo = carregarAcervo();
  return [
    { url: SITE },
    { url: `${SITE}/analises` },
    ...musicas(acervo).map((m) => ({
      url: `${SITE}/${m.id}`,
      lastModified: m.producao.atualizado || m.producao.quando,
    })),
    ...analises(acervo).map((a) => ({ url: `${SITE}/analises/${a.id}`, lastModified: a.quando })),
  ];
}
