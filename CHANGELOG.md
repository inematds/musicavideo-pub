# CHANGELOG — INEMA MUSICAVIDEO V2

## 2.5.2 — 2026-12-24

- **Três músicas novas:** "Luz Verde", "A Fondo" e "We Are the Storm". O estilo "rock"
  passou a se chamar "rock e metal", porque "A Fondo" é metal e não tinha onde ficar.
- **14 clipes do tamanho da música.** Alguns paravam antes do fim da música e outros
  terminavam mudos. O endereço de cada um é o mesmo.
- "Menos Eu" e "Em Pouca Foto" saíam com o título errado na capa.

## 2.5.1 — 2026-12-24

- **Tocar em sequência.** Um botão ao lado da busca toca o que está na tela, uma
  música depois da outra, e respeita o estilo e a busca: dá para pôr só o sertanejo.
  A barra fica embaixo e continua tocando quando se abre outra página do site. Tem
  próxima, anterior e embaralhar; onde o navegador permite, avançar e voltar respondem
  também aos botões do fone e da tela bloqueada. De cada música toca uma versão só.
- **De que vídeo a música nasceu.** Muita música do acervo começou numa análise daqui.
  Agora a página da música leva à análise, e a da análise leva à música. As 19 que já
  estavam no ar foram ligadas pelo texto: o prompt da análise está inteiro no pedido.

## 2.4.1 — 2026-12-22

Pacote de melhorias aprovado pelo dono depois da auditoria de 22/12.

- **O site diz o que é.** A home abre com uma chamada, os números do acervo (saem do
  manifesto) e a música mais nova; "Quero fazer a minha" leva ao passo a passo.
- **Busca e estilos.** 109 cards em sequência viraram busca (título, clima, idioma,
  MVD, sem ligar para acento), sete estilos com a conta de cada um, e
  "uma versão por música", que também junta os clipes da mesma canção. Entram 24 por vez. O filtro mora no endereço: dá para
  mandar o link já filtrado, e voltar de uma música não perde a busca.
- **A letra de cada música**, com as partes marcadas e o idioma. Ela já viajava no
  manifesto e nenhuma página mostrava. Clipe novo em cima de música que já existia usa
  a letra e o pedido da produção de origem, e uma página leva à outra.
- **Link compartilhado sai com capa.** Cada música ganhou capa deitada, título e
  descrição para WhatsApp, Telegram e Facebook, além de `robots.txt`, `sitemap.xml`,
  ícone e botão de compartilhar. O pôster do clipe usa a mesma capa: caiu de 1,4 MB
  para uns 100 KB.
- **Uma página por análise.** A lista carregava os 57 textos inteiros (1,5 MB) e agora
  pesa 180 KB. O link diz de onde o vídeo é (21 deles diziam "YouTube" sem ser), as
  análises chamadas só de "Facebook" ganharam nome, e o texto perdeu os `None`, os
  `True` e boa parte dos acentos que faltavam.
- **Um som por vez**: dar play numa música pausa a outra.
- **Celular**: o menu quebra linha (a página tinha 612 px numa tela de 390) e os
  cards ficam deitados. A home caiu de 60 mil para 5 mil px de altura.
- **Sai o botão do YouTube**: o canal `@amoanimais2k` não existe mais (404).
- **O like não pergunta ao servidor** enquanto não houver contador ligado: eram 109
  chamadas por visita para ouvir 109 zeros. O botão e a chave continuam iguais.
- **Next 16.5.3 e sharp 0.35.6**: a 16.3.3 tinha falhas críticas publicadas, entre
  elas execução remota de código.
- **Versão num lugar só** (`package.json`): a aba dizia 2.2.0 e o topo, 2.3.1.
- `npm test`: as funções de texto, contra o manifesto de verdade.

## 2.2.0 — 2026-08-27

- **O nome no topo volta para o acervo.** De dentro da página de uma música,
  clicar em "INEMA MUSICAVIDEO" leva para casa — é o gesto que todo mundo tenta
  antes de procurar um link de voltar, e ele não fazia nada.

- **Uma música, um card, uma página.** O Suno entrega duas faixas por pedido e
  cada uma é uma música diferente — mesma letra e mesmo material de vídeo, outra
  interpretação. Elas viviam empilhadas dentro de um card só, o que obrigava a
  escolher antes de ouvir e deixava o clipe atrás de um segundo clique. Agora
  cada faixa tem o seu card, o seu endereço (`/mvd-013-v1`) e a sua página, e
  **o clipe abre primeiro, ocupando a largura**. O texto (pedido, prompts,
  decupagem) se repete nas duas de propósito: cada página tem de se bastar
  sozinha, e no fim de cada uma há o link para a irmã, para quem quiser
  comparar.
- **Selo de clipe no card**, porque a pergunta que o card faz é "tem vídeo
  aqui?". Quem não tem diz por quê, em vez de mostrar um espaço vazio.
- **O `#` do número do bot não vai mais para a URL.** Produção numerada pelo
  `inemaccbot` chega como `MVD#122`; `/mvd#122` seria lido como âncora e o link
  morreria em `/mvd`. Todo id passa por um sanitizador (`MVD#122` → `mvd-122`),
  e o encontro continua aceitando a forma crua.
- **Rota antiga preservada.** `/mvd-013` continua respondendo: manda para a
  versão aprovada (ou para a primeira). Link já compartilhado não quebra.
- **Faixa sem número não rouba a URL da primeira.** Produção antiga com
  `faixa.mp3` ao lado de `faixa-1.mp3` gerava duas páginas no mesmo endereço, e
  o build escolhia uma em silêncio. Agora ela usa o nome do arquivo
  (`/mvd-001-faixa`), com uma rede de segurança contra qualquer id repetido.

## 2.1.0 — 2026-08-27

- **Like por FAIXA**, não por produção: a chave carrega a versão (`MVD-025:2`) e
  cada capa tem o seu botão. É o que transforma o like em medida — o Suno
  entrega duas faixas por música e a dúvida real é qual das duas vinga.
- **O texto vem no repo.** O manifesto (títulos, letras, prompts, decupagem e as
  análises) vive em `data/manifest.json` e viaja no build: a página desenha sem
  depender de rede. No Hugging Face fica só mídia.
- **Topo com as três casas**: INEMA.CLUB (azul), INEMA.PRO (preto e branco) e o
  canal @amoanimais2k (vermelho), cada um na cor da sua marca.

## 2.0.0 — 2026-08-27

- A vitrine nasce: grade com as duas capas e os dois players, ficha por
  `MVD-000` com as versões empilhadas e os prompts, aba de análises em texto.
- `vercel.json` declara o framework no repo, não na tela.
- Next 16 (o 15.5.4 tinha RCE no protocolo React flight).
