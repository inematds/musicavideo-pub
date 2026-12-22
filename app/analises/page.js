import Link from 'next/link';
import { analises, carregarAcervo } from '@/lib/acervo';
import { previa } from '@/lib/site';
import { cortar, semAcento } from '@/lib/textos';
import Filtro from './Filtro';
import Miniatura from './Miniatura';

export const revalidate = 3600;

const DESCRICAO =
  'Clipes, shows e reels analisados plano a plano: câmera, cor, montagem, música e o prompt para refazer algo parecido.';

export const metadata = {
  title: 'Análises de vídeo',
  description: DESCRICAO,
  alternates: { canonical: '/analises' },
  ...previa({ title: 'Análises de vídeo', description: DESCRICAO, url: '/analises' }),
};

// A análise sobe como TEXTO, e só. O `fonte.mp4` — o vídeo de terceiros baixado
// do YouTube — nunca sai da máquina: re-hospedar seria redistribuição de obra
// alheia, e o valor da análise é o que está escrito nela. O vídeo original
// aparece pela miniatura e pelo link oficiais, quando há URL de origem.
//
// Aqui vai só o CARD. O texto completo de cada uma mora na página dela: com os
// 57 embutidos, esta lista pesava 1,5 MB para mostrar 57 resumos.
export default async function Analises() {
  const lista = analises(await carregarAcervo());
  if (!lista.length) return <p className="vazio">Nenhuma análise publicada ainda.</p>;
  return (
    <>
      <section className="abertura so-texto">
        <div>
          <h1>Como estes vídeos foram feitos, plano a plano.</h1>
          <p>
            Clipes, shows e reels desmontados em câmera, luz, cor, corte e música. No fim de cada
            análise há o prompt para você refazer algo parecido.
          </p>
        </div>
      </section>
      <Filtro total={lista.length}>
        {lista.map((a) => (
          <article
            className="card analise"
            key={a.id}
            data-busca={semAcento(
              [a.nome, a.canal, a.tipo, a.ritmo, a.musica, a.mood, a.look, a.casa?.nome, (a.tags || []).join(' ')]
                .filter(Boolean)
                .join(' ')
            )}
          >
            <Link className="capa" href={`/analises/${a.id}`} prefetch={false}>
              {/* Só o YouTube oferece miniatura oficial. Para os outros a capa é
                  a paleta do próprio vídeo, que é parte da análise. */}
              <Miniatura yt={a.yt} paleta={a.paleta} />
              {a.casa ? <span className="temclipe">{a.casa.nome}</span> : null}
            </Link>
            <div className="b">
              <h2><Link href={`/analises/${a.id}`} prefetch={false}>{a.nome}</Link></h2>
              <div className="meta">
                {[a.tipo && cortar(a.tipo, 42), a.ritmo && `ritmo ${a.ritmo}`, a.bpm && `${a.bpm} bpm`]
                  .filter(Boolean)
                  .join(' · ')}
              </div>
              {a.resumo ? <p className="resumo">{cortar(a.resumo, 190)}</p> : null}
              <Link className="ler" href={`/analises/${a.id}`} prefetch={false}>ler a análise →</Link>
            </div>
          </article>
        ))}
      </Filtro>
    </>
  );
}
