import Link from 'next/link';
import { CODIGO, GUIA, NOME, SITE, VERSAO } from '@/lib/site';
import Nav from './Nav';
import Radio from './Radio';
import UmPorVez from './UmPorVez';
import './globals.css';

const DESCRICAO =
  'Músicas, capas e clipes feitos por IA a partir de um pedido em texto. Ouça, assista e leia a letra e o pedido de cada uma.';

export const metadata = {
  // Quem monta a prévia de um link (WhatsApp, Telegram) não resolve caminho
  // relativo: a base transforma `/capa/…` em endereço inteiro.
  metadataBase: new URL(SITE),
  title: { default: `${NOME} · clipes e músicas feitos por IA`, template: `%s · ${NOME}` },
  description: DESCRICAO,
  openGraph: { siteName: NOME, locale: 'pt_BR', type: 'website' },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <header className="topo">
          {/* O nome é a volta para casa: de dentro da página de uma música,
              clicar no topo leva ao acervo inteiro — é o gesto que todo mundo
              já tenta antes de procurar um link de voltar.

              A versão fica visível de propósito: são dois painéis vivendo lado a
              lado (o local é o V1), e captura de tela sem versão vira
              adivinhação. */}
          <p className="marca-site">
            <Link href="/">
              INEMA MUSICAVIDEO <span>V{VERSAO}</span>
            </Link>
          </p>
          <span className="sub">o acervo</span>
          <nav aria-label="principal">
            <Nav />
            <a href={GUIA} target="_blank" rel="noopener">faça a sua</a>
            {/* As duas casas. Cores da marca de cada uma, não da vitrine: o
                INEMA.CLUB é azul, o PRO é preto com borda branca — é assim que
                quem já conhece reconhece de longe, sem ler. */}
            <a className="marca club" href="https://inema.club" target="_blank" rel="noopener">
              INEMA.CLUB
            </a>
            <a className="marca pro" href="https://inema.pro" target="_blank" rel="noopener">
              INEMA.PRO
            </a>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="rodape">
          <p>
            Feito com o <a href={CODIGO} target="_blank" rel="noopener">musicavideo</a>, projeto
            aberto do <a href="https://inema.club" target="_blank" rel="noopener">INEMA.CLUB</a>.
            O <a href={GUIA} target="_blank" rel="noopener">passo a passo</a> é grátis, direto na
            internet.
          </p>
          <p>
            Nas análises, o texto é nosso e os vídeos são dos autores: ficam no endereço original.
          </p>
        </footer>
        <Radio />
        <UmPorVez />
      </body>
    </html>
  );
}
