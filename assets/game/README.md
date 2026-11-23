# ROM do Adventure (Atari 2600)

Esta pasta guarda a ROM do *Adventure* (Atari 2600, NTSC, ~4 KB) usada pela
**TV do Castelo de Gelo**.

## Versão incluída no repositório

`adventure.a26` está versionado para que o demo publicado no **Render** já
suba com o emulador funcionando: basta interagir com a TV. Os direitos do jogo
continuam sendo da Atari (1978/1980); o arquivo é mantido aqui apenas como
homenagem educacional ao clássico.

Qualquer outra ROM continua fora do git por direitos autorais
(`.gitignore`: `*.bin`, `*.a26`, `*.rom`, `*.zip`, com exceção de
`adventure.a26`).

## Nomes reconhecidos automaticamente

O jogo tenta carregar a ROM sozinho, nesta ordem:

1. `assets/game/adventure.bin`
2. `assets/game/adventure.a26`
3. `assets/game/adventure.rom`
4. `assets/game/Adventure (1978) (Atari).zip`

O primeiro nome que responder com sucesso vira a URL de boot da TV.

**Nota sobre o `.zip`:** `EJS_gameUrl` aponta para a própria URL do zip e o
EmulatorJS tenta extrair a ROM de dentro dele. Se a extração falhar (por
formato inesperado, zip corrompido etc.), o emulador não sobe — nesse caso,
use o seletor de arquivo descrito abaixo e escolha o `.bin`/`.a26`/`.rom`
direto no seu computador.

## Seletor de arquivo (fallback)

Se **nenhum** dos nomes acima existir (ou o jogo estiver aberto via `file://`,
ou o navegador bloquear o acesso), a TV mostra um seletor e você escolhe o
arquivo da ROM no seu computador. Funciona até em `file://` — a ROM nunca sobe
para servidor nenhum, fica no navegador.

## Como obter uma cópia legal

- Dumps de cartuchos que **você possui fisicamente** (backup pessoal).
- Compre/jogue através de serviços oficiais que distribuam o título.
