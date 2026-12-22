# Falhas

Uma linha por falha real. Mais recente no topo.

| data | o que quebrou | menor correção | prompt \| infra |
|---|---|---|---|
| 2026-12-22 | site no ar com Next 16.3.3, versão com falhas críticas publicadas (execução remota de código): nada aqui avisa quando sai correção de segurança | `npm audit fix` dentro da 16 (16.5.3); rodar `npm audit --omit=dev` antes de cada push de código | infra |
| 2026-12-22 | botão vermelho do topo levava a um canal que não existe (`@amoanimais2k`, 404) | tirar o botão até haver canal certo | prompt |
| 2026-12-22 | página com 612 px de largura num celular de 390: `flex-wrap` estava no cabeçalho e não no menu, que é outro flex | `flex-wrap: wrap` no `nav` | prompt |
| 2026-12-22 | 21 links "assistir no YouTube" levavam ao Facebook, Instagram e outros: rótulo fixo no código | `casaDoVideo()` lê o domínio do endereço | prompt |
| 2026-12-22 | aba dizia V2.2.0 e topo V2.3.1: a versão estava escrita em três lugares | `lib/site.js` lê o `package.json`, e só ele | prompt |
