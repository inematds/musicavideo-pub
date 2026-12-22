import pkg from '../package.json';

// A versão tem UMA casa: o `package.json`. Ela já esteve escrita em três
// lugares, e a aba dizia V2.2.0 enquanto o topo dizia V2.3.1.
export const VERSAO = pkg.version;

export const NOME = 'INEMA MUSICAVIDEO';

// O endereço público. Os links de compartilhamento precisam dele inteiro: quem
// monta a prévia (WhatsApp, Telegram) não resolve caminho relativo.
export const SITE = (process.env.SITE_URL || 'https://musicavideo.inema.club').replace(/\/+$/, '');

// Onde se aprende a fazer uma igual: o guia do motor, não o da vitrine.
export const GUIA = 'https://inematds.github.io/musicavideo/guia/';
export const CODIGO = 'https://github.com/inematds/musicavideo';

// A prévia de um link: o que o WhatsApp, o Telegram e o Facebook mostram. Quem
// define `openGraph` numa página apaga o do layout inteiro, inclusive a imagem
// padrão — por isso todas passam por aqui, e nenhuma sai sem capa.
export function previa({ title, description, url, imagem, type = 'website' }) {
  const images = [imagem || { url: '/opengraph-image.jpg', width: 1200, height: 630, alt: NOME }];
  return {
    openGraph: { title, description, url, images, type, siteName: NOME, locale: 'pt_BR' },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}
