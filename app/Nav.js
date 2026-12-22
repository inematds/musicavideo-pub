'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// As duas abas do site. `aria-current` acende a aba em que se está — o estilo já
// existia no CSS, e nada nunca o ligava. Página de música conta como "clipes &
// músicas": é de lá que se chega nela.
export default function Nav() {
  const emAnalises = (usePathname() || '/').startsWith('/analises');
  return (
    <>
      <Link href="/" aria-current={emAnalises ? undefined : 'page'}>clipes &amp; músicas</Link>
      <Link href="/analises" aria-current={emAnalises ? 'page' : undefined}>análises de vídeo</Link>
    </>
  );
}
