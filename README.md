# Lobo Cinza — O Cálice de Ouro

Um jogo de aventura em HTML5 Canvas inspirado em **Adventure** (Atari 2600, 1980),
estrelado por um lobo cinza de uniforme escolar.

O objetivo é explorar o reino, encontrar a **chave dourada**, abrir o portão do
castelo, pegar a **espada**, derrotar o dragão e levar o **Cálice de Ouro** até o
altar do salão. Cuidado: o morcego rouba itens e os dragões não perdoam.

## Como jogar

Não precisa instalar nada. Basta abrir `index.html` no navegador (Chrome, Edge ou
Firefox). O jogo também funciona com controles de toque em celulares e tablets.

## Controles

| Ação | Teclas |
| --- | --- |
| Mover | Setas ou `W` `A` `S` `D` |
| Ação (golpe leve / pegar / usar / interagir) | `Espaço` |
| Golpe forte (espada) | `F` |
| Guarda / parry | `Shift` esquerdo ou direito (segurar) |
| Rolamento (dash) | `C` |
| Largar item | `Q` |
| Mapa | `M` |
| Ligar/desligar som | `N` |
| Pausar | `P` ou `Esc` |
| Começar / reiniciar | `Enter` (abre o modal de nome) |
| Ranking | `L` (título, gameover e vitória) |
| Avançar cutscene | `Espaço` ou `Enter` (`AÇÃO` no celular) |
| Pular cutscene | `Esc` |

No celular use o **joystick analógico** na tela (arraste o dedo para qualquer
direção; quanto mais longe do centro, mais rápido o lobo anda), além de `AÇÃO`,
`GOLPE`, `DEF`, `Q`, `M` e `CÓD`. O botão `AÇÃO` faz o golpe leve e interage;
`GOLPE` desfere o golpe forte; `DEF` segura a guarda; `CÓD` abre o campo de
comando secreto. Para rolar, dê **dois toques rápidos** (até 260 ms cada) na
mesma direção do joystick.

No título, as teclas `1`, `2` e `3` escolhem a dificuldade (fácil/médio/difícil)
imediatamente, sem precisar do `Enter`.

## Cutscenes

O jogo tem três cenas narradas em slides, com arte procedural e texto, além
da cena curta do final alternativo:

- **Introdução** — apresentada ao iniciar uma nova jornada, uma vez por sessão.
- **O Covil** — toca na primeira entrada no Covil do Dragão enquanto o chefe
  estiver vivo.
- **Final** — toca automaticamente depois de devolver o Cálice de Ouro ao altar,
  antes da tela de vitória.
- **Casamento** — cena do final alternativo (veja
  [O ingresso do Iron Maiden](#o-ingresso-do-iron-maiden-final-alternativo)).
  Por enquanto são apenas **slides provisórios**: a animação planejada do
  casamento ainda será desenhada.

`Espaço`/`Enter` (ou o botão `AÇÃO` no celular) completa o texto e avança; `Esc`
pula a cena inteira. O primeiro toque durante a digitação revela o texto por
completo.

## Regras rápidas

- Só **vitórias** entram no ranking online; derrotas não são enviadas.
- O lobo carrega **um item por vez**. Pise em um item para pegá-lo; use `Q` para
  largá-lo.
- Salas escuras exigem a **lanterna**.
- A **chave dourada** abre o portão do castelo.
- A **espada** é a única forma de ferir dragões e o morcego.
- Com a espada: `Espaço`/`AÇÃO` desfere um **golpe leve** (rápido, 1 de dano,
  recarga de 0,7s) e `F`/`GOLPE` um **golpe forte** (lento, 3 de dano, empurra o
  dragão, recarga de 3s). As recargas aparecem no HUD, à esquerda.
- Dragões comuns têm 2/3/4 de vida e o chefe 6/9/12, conforme a dificuldade
  (fácil/médio/difícil). A vida aparece acima do dragão depois do primeiro golpe.
- Dragões avisam antes de atacar: investida (risco/brilho), mordida, sopro em
  cone e rajada de bolas de fogo (o chefe sempre rajada; dragões comuns também
  atiram no difícil). Desvie do telegraph para não tomar dano.
- **Guarda/parry**: segure `Shift`/`DEF` para reduzir 75% do dano e do empurrão
  de golpes frontais (até ~100° do olhar); não é possível atacar enquanto
  defende. Golpes bloqueados custam 25% de um coração. Nos primeiros **0,25s**
  de guarda, um golpe frontal vira **parry**: o dano é anulado e o dragão fica
  atordoado por 1s. Levar dano derruba a guarda (solte e pressione de novo).
- **Rolamento**: `C`/duplo-toque move ~60px em 0,25s com i-frames próprios e
  recarga de 0,9s. Durante o rolamento o lobo não ataca, não defende e não troca
  de sala.
- O **coração** recupera uma vida (até o máximo da dificuldade: 3 no fácil, 2 no médio e no difícil).
- Coloque o **Cálice de Ouro** no altar do salão para vencer.
- O jogo termina se as vidas acabarem (3 no fácil, 2 no médio e no difícil). Seus melhores tempos — um para o Cálice e outro para o Casamento — ficam salvos no navegador.

## Segredos

- Digite **`0717`** em qualquer tela (título ou durante o jogo) para ciclar a
  trilha sonora:
  1. **Trilha original** (sintetizada)
  2. **Playlist local** — só entra no ciclo se `PLAYLIST` tiver faixas
  3. **YouTube — estrelo**
  4. volta para a trilha original
- A playlist local é opcional. Sem faixas configuradas, o código pula esse modo
  e avisa que ela está vazia.
- **Teleporte para easter eggs**: digite os comandos abaixo durante o jogo (ou
  no modal `CÓD` no celular) para ir direto à sala do respectivo segredo:
  - `/ALIEN` → **Cripta** (ovo alienígena)
  - `/BATMAN` → **Ruínas Esquecidas** (sinal no céu)
  - `/IRONMAN` → **Sala do Tesouro Real** (reator arc)
  - `/SPIDERMAN` → **Caverna Úmida** (âncora de teia)
  - `/MYERS` → **Cemitério Antigo** (figura silenciosa)
  - `/PANIC` → **Cabana Abandonada** (telefone)
  - `/BLOCK` → **Clareira da Escola** (bloco de interrogação)
  - `/RPO` ou `/ICE` → **Castelo de Gelo** (TV com Atari 2600 de verdade + recriação do minigame Adventure)
- **Códigos de teste dos finais**: digite durante o jogo (ou no modal `CÓD` no celular) para disparar diretamente um dos finais:
  - `/CALICE` → final do **Cálice de Ouro**
  - `/CASAMENTO` → final do **Casamento**
  - `/SOMBRA` → final da **Sombra**
  - `/LITO` → final de **Homenagem a Lito Souza**
- **Salas secretas**: as rachaduras são quase invisíveis. Só aparecem quando
  você chega bem perto da parede certa, e ficam ainda mais apagadas em salas
  escuras — use a lanterna e investigue com AÇÃO/Espaço.
  <details>
  <summary>Localizações (spoiler)</summary>

  - **Cemitério Antigo**, parede oeste → **Arquivo de Trótski**: tábua escura,
    faixa vermelha com estrela dourada, trem blindado, estantes, busto e papéis
    sobre a mesa.
  - **Abismo**, parede leste → **Fonte Sombria**: fonte de pedra escura com um
    coração brilhante, figura encapuzada e cristais roxos (homenagem original a
    Deltarune).
  - **Serra Rochosa**, parede leste → **Mina Esquecida**: blocos de terra,
    minério de diamante, bloco verde triste e uma bola amarela sorridente
    (homenagem original a Minecraft/Verity).
  - **Floresta Antiga**, parede norte → **Obby Perdido**: plataformas blocky,
    lava, bandeira de checkpoint e uma estátua amarela/azul/verde (homenagem
    original a Roblox).
  - **Cabana Abandonada**, parede norte → **Estúdio da Rbiana**: quarto gamer
    aconchegante com estante branca cheia de colecionáveis, cadeira gamer
    preta, gabinete com fans RGB, mesa com dois monitores (reacts e chat com
    contador “1,2K” e aba “FOFOCA”), microfone, webcam, ring light, LED roxo e
    um porta-retrato discreto do Tiago na estante.
  - **Fonte Esquecida**, parede leste → **Templo de Lito**: mármore grego,
    colunas, fonte de dois níveis e a melodia do rádio.
  - **Salão do Trono**, parede sul → **Biblioteca de Marx**: estantes, busto,
    mesa de estudo e um tapete vinho. A visita cura 1 coração por jornada.
  - **Sagrário**, parede sul → **Pódio de Senna**: pódio de três degraus,
    capacete e bandeiras quadriculadas. A homenagem dá um impulso de velocidade.
  - **Escadaria do Castelo**, parede leste → **Santuário de Richard**.
  - **Ruínas Esquecidas**, parede norte → **Castelo de Gelo**: um salão
    congelado com uma **TV** sobre uma plataforma de gelo e jogadores sentados
    diante dela. Aproxime-se da TV e use AÇÃO/Espaço para ligar o **Atari
    2600** de verdade (ou a recriação, se você não tiver a ROM) — detalhes
    abaixo.
  - Cada passagem só existe depois de revelada e precisa ser redescoberta em
    cada partida.
  </details>
- **Armas secretas por comando**: digite o comando durante o jogo (ou toque em
  `CÓD` no celular) para invocar a arma daquela homenagem. A arma vai para as
  mãos; se o lobo já carregar algo, o item antigo cai no chão. Cada arma tem
  dano, alcance e recarga próprios, e algumas têm efeito ao acertar.
  <details>
  <summary>Comandos (spoiler)</summary>

  - `/aviao` → **Avião de Papel** (Lito): golpes rápidos e de longo alcance.
  - `/manifesto` → **Manifesto** (Marx): lento, pesado e de dano alto.
  - `/volante` → **Volante de Corrida** (Senna): cada acerto dá um impulso de
    velocidade.
  - `/picador` → **Picador de Gelo** (Trótski): dano e empurrão altos.
  - `/coracao` → **Coração Sombrio** (Deltarune): cura um pouco a cada acerto.
  - `/diamante` → **Espada de Diamante** (Minecraft): dano alto.
  - `/verity` → **Bola Verity**: quica e atordoa o dragão.
  - `/checkpoint` ou `/bloxycola` → **Bloxy Cola** (Roblox): o golpe forte concede um
    escudo que bloqueia um golpe.
  - `/hamburguer` → **Hambúrguer da Rbiana**: cura um pouco a cada acerto.
  - `/estrela` → **Estrela da Determinação** (Undertale): dá invulnerabilidade
    breve após acertar.
  - `/moeda` → **Moeda de Aço** (Ultrakill): dano altíssimo e lento.
  - `/regimento` → **Papel de Regimento** (Santuário de Richard): atordoa o
    dragão por mais tempo.
  - Os comandos não usam acentos (ex.: `/coracao`, `/hamburguer`).
  </details>
- **Objetos escondidos** (aproxime-se e use AÇÃO/Espaço):
  - No **Labirinto Profundo**, uma pequena **estrela de determinação**
    (homenagem original a Undertale) recupera 1 coração, uma vez por jornada.
  - No **Castelo Principal**, um **terminal de combate vermelho** (homenagem
    original a Ultrakill) concede +1 de dano por 10s. Enquanto o efeito dura,
    um ícone de **fúria** aparece no HUD.
  - Na **Mina Esquecida**, a bola amarela **Verity** apenas sorri e solta
    partículas. O minério de diamante cura 1 coração, uma vez por jornada.
  - No **Arquivo de Trótski**, o busto aumenta o máximo de corações em 1, uma
    vez por jornada.
  - Na **Fonte Sombria**, o coração da fonte concede um **escudo** que bloqueia
    um golpe; o HUD mostra um coração roxo enquanto ele estiver ativo.
  - No **Obby Perdido**, a bandeira de checkpoint dá velocidade extra por 8s.
  - No **Estúdio da Rbiana**, a mesa de streaming inicia uma “live”: mensagem no
    toast, partículas e uma frase diferente a cada interação (reacts, fofocas e
    o chat da live).
- **Homenagens interativas** (aproxime-se e use AÇÃO/Espaço):
  - No Templo de Lito, a fonte de mármore guarda uma melodia original; ao lado,
    um rádio antigo com avião de papel lembra as duas paixões dele.
  - Na Biblioteca de Marx, o busto de pedra oferece um conselho e uma pequena
    ajuda.
  - No Pódio de Senna, o capacete amarelo lembra que velocidade também é
    coragem.
- Todas as salas acima são **interpretações originais em pixel art**: usam
  apenas formas, cores e nomes genéricos como referência. Não há sprites,
  logos, músicas ou frases protegidas copiadas de nenhum jogo ou marca.

### O ingresso do Iron Maiden (final alternativo)

No **Santuário de Richard** (leste da Escadaria do Castelo), interaja com o
**retrato** de Richard (AÇÃO/Espaço perto dele) para receber o **Ingresso do
Iron Maiden**. O retrato está na parede; o túmulo continua respondendo com a
mensagem de sempre.

O ingresso ocupa a mão como qualquer outro item e é frágil:

- **Só andar e trocar de sala são seguros.** Qualquer outra ação **destrói** o
  ingresso: levar dano (mesmo aparado ou bloqueado), rolar/dash, atacar,
  segurar a guarda, interagir com qualquer objeto e apertar `Q`.
- Quando ele se desfaz, é preciso voltar ao **retrato de Richard** e pegar
  outro.
- O morcego **não** rouba o ingresso.

**Final do Casamento:** entre no **Bosque Fechado** com o ingresso na mão. A
entrega é automática ao trocar de sala — sem precisar de AÇÃO — e dispara a
cena **Casamento**, com um final e um recorde próprios. O final alternativo não
substitui o final do Cálice: os dois caminhos continuam disponíveis.

### Easter eggs geek (mecânicas variadas)

Oito segredos espalhados pelo reino, cada um com um **mecanismo diferente**.
Todos são formas, cores e sons originais — nenhum sprite ou logo de marca é
usado.

- **Ovo alienígena** — *passivo*: fique parado perto dele por alguns segundos.
  O ovo eclode uma vez por jornada e concede +1 de dano por 6s.
- **Sinal no céu** — *lanterna + AÇÃO*: examine o objeto com a lanterna para
  acender o sinal e ganhar um escudo de 1 golpe.
- **Reator arc** — *guarda*: mantenha a guarda (DEF) perto do reator por 1,5s
  para ganhar escudo e +1 de dano por 8s, uma vez por jornada.
- **Âncora de teia** — *proximidade*: passe perto da âncora para puxar a teia
  e atordoar os dragões da Caverna por 4s. Tem recarga e pode ser repetido.
- **Figura silenciosa** — *olhar*: fique parado encarando a figura. A cada
  2,5s ela avança um estágio; no último, você sobrevive e recupera 1 coração.
- **Telefone** — *AÇÃO*: o telefone toca sozinho de tempos em tempos. Atenda
  para ouvir uma frase de terror diferente a cada chamada.
- **Código Konami** — *teclado*: digite ↑ ↑ ↓ ↓ ← → ← → B A durante o jogo
  para +1 coração máximo. No celular, abra `CÓD` e digite `KONAMI`.
- **Bloco de interrogação** — *golpe*: acerte o bloco com um ataque para
  recuperar 1 coração, uma vez por jornada.

<details>
<summary>Salas e localizações (spoiler)</summary>

- **Cripta** — ovo alienígena no canto sudeste.
- **Ruínas Esquecidas** — sinal no canto noroeste.
- **Sala do Tesouro Real** — reator arc no canto noroeste.
- **Caverna Úmida** — âncora de teia no canto nordeste.
- **Cemitério Antigo** — figura silenciosa no canto nordeste; ela se move
  para perto conforme os estágios avançam.
- **Cabana Abandonada** — telefone no canto sudeste.
- **Clareira da Escola** — bloco de interrogação no canto sudeste.
- O código Konami funciona em qualquer sala durante o jogo.

</details>

### Estúdio da Rbiana (homenagem não oficial)

O quarto secreto **Estúdio da Rbiana** homenageia **Rbiana** (também chamada de
**Biana**), streamer e youtuber brasileira. A cena recria um quarto gamer
aconchegante: parede lavanda com fita de **LED roxa**, piso de madeira, uma
**estante branca** cheia de colecionáveis genéricos (bonequinhos, caixas,
pelúcias, plantas pequenas e livros), **cadeira gamer preta** de encosto alto,
**gabinete preto** com lateral de vidro e fans RGB, mesa com **dois monitores**
(um com grade de memes/reacts e outro com o chat, o contador **1,2K** e a aba
**FOFOCA**), microfone, teclado, mouse, caneca com “B”, webcam com LED vermelho,
**ring light** de luz quente e uma câmera de live em tripé com **REC**
piscando. Na estante, um porta-retrato pequeno com uma estrela lembra o
**Tiago** (referência à bio pública “mãe do Tiago”).

A homenagem se apoia apenas em **informações públicas**: o conteúdo de lives,
reacts, memes e fofocas, a categoria **“SÓ NA CONVERSA”** e a descrição
“streamer nas horas vagas”, além dos nomes “Biana” e “mãe do Tiago”. O jogo não
exibe links nem endereços de canal. Nada aqui reproduz avatar, foto, rosto,
voz, logo, thumbnail ou qualquer asset oficial: o quarto é uma **interpretação
original em pixel art**, feita com formas genéricas e cores próprias. É uma
homenagem **não oficial**, sem vínculo com a criadora.

### Castelo de Gelo (homenagem a *Ready Player One*)

Atrás da parede norte das **Ruínas Esquecidas** fica o **Castelo de Gelo**:
uma sala congelada — plataforma de gelo com uma **TV** por cima, pilares e
pingentes de gelo, pilhas de frost, cristais azuis e um pôster de chave na
parede — recriando o clima de *Ready Player One*, em que se joga *Adventure*
para encontrar o ovo.

Aproxime-se da TV e use **AÇÃO/Espaço**. A TV abre o **Atari 2600 de verdade**
(emulador **Stella** via EmulatorJS, core `atari2600`) rodando *Adventure*.
Na TV de verdade, o botão dourado **ACHEI!** registra a descoberta
(na recriação, a própria recriação concede a recompensa ao tocar no
ponto invisível — veja "Recompensa" abaixo):

- **A ROM já vem no repositório** (`assets/game/adventure.a26`), então no
  deploy do **Render** a TV carrega o *Adventure* sozinha assim que você
  interage com ela. Ainda é possível usar **a sua** cópia em
  **`assets/game/`** com um dos nomes reconhecidos: **`adventure.bin`**,
  **`adventure.a26`**, **`adventure.rom`** ou
  **`Adventure (1978) (Atari).zip`**. A TV tenta nessa ordem (o `.zip` vai
  direto para o EmulatorJS, que tenta extrair; se falhar, use o seletor
  abaixo). Veja `assets/game/README.md`.
- **Sem a ROM** (ou jogando em `file://`, ou offline), a TV abre um seletor de
  arquivo: escolha o `.bin`/`.a26`/`.rom` direto no computador — funciona até
  em `file://` e a ROM nunca sai da sua máquina.
- **Precisa de internet** para baixar o emulador do CDN do EmulatorJS. Nada
  mais é baixado junto.
- Sem nenhuma ROM por perto, clique em **JOGAR A RECRIAÇÃO**: abre o minigame
  in-canvas (recriação original, em pixel art própria, sem assets oficiais).
  Esc sai a qualquer momento — e a recompensa é a mesma nos dois modos.
- Dentro da TV de verdade, **`Esc` fecha** a TV; o jogo por baixo fica
  congelado e nenhuma tecla vaza para o lobo enquanto ela está aberta.

**Recompensa (uma vez por jornada):** descobrir um segredo escondido dentro
do *Adventure* (o jogador experiente vai reconhecer) vale **+1 coração
máximo**. No emulador real, toque em
**ACHEI!** depois de encontrar a sala secreta dentro do
jogo; na recriação, a descoberta é automática ao encostar no ponto invisível
(veja o spoiler). O botão desativa depois de usado; sair e voltar não duplica
a recompensa. Vale tanto para o emulador real quanto para a recriação — é a
mesma chave `rpoKey`, uma vez por jornada.

<details>
<summary>Spoiler do minigame e recompensa</summary>

No modo recriação, **setas/WASD** (ou o joystick) movem o quadradinho, e
**AÇÃO/Esc** sai a qualquer momento. A jornada tem quatro telas: atravesse a
porta leste do castelo, desvie do dragão na caverna e toque no teto perto do
canto direito para achar a passagem secreta; no quarto do ovo
(**O OVO**), não há chave — existe um **ponto invisível** perto do canto
superior direito, e entrar na fase avisa que "Algo aqui não aparece…". Ao
encostar nele, você entra no aposento oculto **O NOME**, com o crédito que o
jogador experiente vai reconhecer, e recebe **+1 coração máximo** — uma vez por
jornada (a mesma chave `rpoKey` do emulador real; um coração ou outro,
nunca os dois). O dragão da caverna não tira vidas: ele apenas devolve o
quadradinho ao início. Na tela de vitória, AÇÃO/Esc retorna ao Castelo de Gelo.

Tudo é uma **homenagem não oficial**: a recriação e a sala são
reinterpretações originais em pixel art, feitas com formas, cores e nomes
próprios. Não há sprites, telas, músicas, logos ou qualquer asset oficial de
*Adventure*, da Atari ou de *Ready Player One*.

</details>

Use **`/ICE`** (o clássico `/RPO` continua valendo) no console secreto para se
teleportar direto para o Castelo de Gelo.

### Playlist local (recomendada offline)

1. Crie a pasta `assets/music/` na raiz do projeto.
2. Copie para ela arquivos `.mp3` ou `.ogg` que você já tenha (não baixe nada
   pelo jogo).
3. Abra `js/playlist.js` e preencha a lista `PLAYLIST`:

```js
const PLAYLIST = [
  { title: 'Tema do Covil', artist: 'Banda Local', src: 'assets/music/tema-covil.mp3' },
  { title: 'Noite no Castelo', artist: 'Banda Local', src: 'assets/music/noite-castelo.ogg' },
];
```

O `src` é sempre relativo ao `index.html`. A playlist toca em sequência e volta
ao início no fim. Links de Spotify/YouTube **não** tocam no modo local: é
necessário ter o arquivo de áudio na pasta do projeto.

### Modo YouTube

O terceiro modo usa a IFrame Player API do YouTube para tocar a playlist
pública **estrelo** (`PLXT54x4WKF0g`) em um mini-player visível no canto
inferior direito. Esse modo **exige internet** e uma playlist pública que
permita embed. Para trocar a playlist, edite `YOUTUBE_PLAYLIST_ID` e
`YOUTUBE_PLAYLIST_NAME` em `js/youtube.js`.

O embed é controlado pelo YouTube e pode mostrar vídeo e anúncios conforme a
conta/origem. O modo local continua sendo o recomendado para jogar offline.
Feche o mini-player pelo `✕` para voltar imediatamente à trilha original.
Se a API não carregar (offline, embed bloqueado ou restrições de `file://`), o
jogo avisa e volta sozinho para a trilha sintetizada sem travar.

Ao pausar o jogo (`P`/`Esc`), o modo ativo (local ou YouTube) pausa e retoma
junto. Ao vencer ou perder, ele também fica pausado; ao reiniciar, volta a
tocar do ponto em que parou.

## Ranking online (Firestore)

O ranking online é **opcional** e usa o Firebase Firestore pelo SDK **compat**
via CDN, sem build e sem npm. O jogo continua funcionando normalmente se o SDK
não carregar.

**Como ativar**

1. No console do Firebase, ative o **Firestore Database** em **modo produção**.
2. Publique as regras de `firestore.rules` (Firestore → **Regras**, ou
   `firebase deploy --only firestore:rules`).
3. As credenciais públicas do app web ficam em `js/firebase-config.js`.

- **Só vitórias são gravadas**, na coleção `runs`.
- **Offline / `file://` / CDN bloqueado:** nada quebra. `GameDB.available()`
  retorna `false`, gravações resolvem com `{ ok: false, error }` e leituras
  resolvem com listas vazias; o último erro fica em `GameDB.lastError`.
- Não são necessários índices compostos: as consultas usam um único campo
  (`time` ou `easterEggs`) e o agrupamento por final e por dificuldade é feito
  no cliente.
- O contador **OVOS** soma cada segredo cuja sala o jogador visitou na jornada
  (entrar na sala já conta), além dos segredos ativados por interação. O código
  Konami continua contando só quando é digitado.
- Cada run registra o seu **final** (`chalice` ou `wedding`). A aba **MELHOR
  TEMPO** tem um seletor **CÁLICE/CASAMENTO**: cada final mostra o seu próprio
  melhor tempo por dificuldade (`GameDB.getBestTimes()` devolve
  `{ chalice: { facil, medio, dificil }, wedding: { facil, medio, dificil } }`).
  Os recordes locais também são separados: `lobocinza_best` para o Cálice e
  `lobocinza_best_casamento` para o Casamento. O campo `ending` também é
  validado em `firestore.rules`, mas é opcional em documentos antigos (que
  caem em `chalice`).

Formato do documento:

```js
{
  name: 'Lobo',            // string, 1..16 caracteres
  time: 123.45,            // número, segundos
  difficulty: 'medio',     // 'facil' | 'medio' | 'dificil'
  ending: 'chalice',       // 'chalice' | 'wedding'
  easterEggs: 3,           // inteiro, 0..14
  easterIds: ['alien', 'batman', 'rpo'],
  createdAt: <serverTimestamp>
}
```

## Deploy no Render

O projeto é um site estático puro (HTML/CSS/JS, sem build), então o deploy no
[Render](https://render.com) não precisa de Node, npm nem variáveis de ambiente.

**Opção Blueprint (recomendada):** em **New → Blueprint**, selecione o
repositório. O `render.yaml` já configura tudo: static site, branch `master`,
publish path `.` e deploy automático.

**Opção manual:** em **New → Static Site**, selecione o repositório
`M100-ROSE/jogo-cepk` e a branch `master`, deixe o **Build Command vazio** e
preencha o **Publish Directory** com `.`.

## Estrutura do projeto

```
index.html            Ponto de entrada
css/style.css         Layout, escala do canvas, toque e mini-player do YouTube
js/util.js            Constantes, geometria e paletas
js/font.js            Fonte bitmap 5x7 com acentos
js/audio.js           Efeitos, música sintetizada e gerência dos modos de trilha
js/playlist.js        Lista local de faixas da trilha alternativa (0717)
js/youtube.js         Mini-player e IFrame API do YouTube (modo 0717)
js/assets.js          Atlas do jogador embutido em base64
js/world.js           Grade 5x7, salas, itens, inimigos e decoração
js/render.js          Renderização das salas, personagens e HUD
js/emulator.js        TV do Castelo de Gelo: EmulatorJS/Stella (ou recriação)
js/firebase-config.js Configuração pública do app web do Firebase
js/firebase.js        GameDB: gravação/leitura das runs vitoriosas (opcional)
js/stats.js           GameStats: flags de easter eggs descobertos na jornada
js/game.js            Loop, entrada, colisões, inimigos e estados do jogo
assets/               Sprite original do lobo e arquivos-fonte
assets/music/         Faixas locais da playlist (criar quando for usar)
assets/game/          ROM do Adventure versionada (adventure.a26) para o demo no Render; ver assets/game/README.md
shots/                Capturas de tela de teste
```

Não há build, dependências ou servidor: é só abrir o `index.html`.

## Créditos

- Inspiração: *Adventure* (Warren Robinett, Atari, 1980).
- Sprite do lobo gerado com **SpriteCook** (`gpt-image-2`), ver
  `assets/spritecook-assets.json`.
- Código, arte procedural e áudio: feitos para este projeto.
