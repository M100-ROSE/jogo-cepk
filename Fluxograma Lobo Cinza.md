# Fluxograma: Lobo Cinza, O Cálice de Ouro

Fluxograma completo do jogo, montado a partir do código-fonte (`js/*.js`, `index.html` e `firestore.rules`). Está dividido em 16 módulos. Os segredos do jogo aparecem como **CENSURADO**.

> Os diagramas usam [Mermaid](https://mermaid.js.org/), que o GitHub desenha automaticamente ao abrir este arquivo.

## Legenda

| Forma / cor | Significado |
|---|---|
| Caixa branca | Processo ou tela |
| Hexágono amarelo | Decisão |
| Caixa verde | Vitória ou sucesso |
| Caixa vermelha | Derrota ou erro |
| Cilindro azul | Serviço externo ou armazenamento |
| Caixa preta | Conteúdo censurado |

## Sumário

**Visão geral**
1. [Arquitetura dos arquivos](#1-arquitetura-dos-arquivos)
2. [Mapa do reino](#2-mapa-do-reino)
3. [Jornada completa do jogador](#3-jornada-completa-do-jogador)

**Núcleo do jogo**

4. [Inicialização e loop principal](#4-inicialização-e-loop-principal)
5. [Máquina de estados](#5-máquina-de-estados)
6. [Teclado e toque](#6-teclado-e-toque)
7. [Quadro de jogo](#7-quadro-de-jogo)

**Jogabilidade**

8. [Botão de ação](#8-botão-de-ação)
9. [Itens e portão](#9-itens-e-portão)
10. [Troca de sala](#10-troca-de-sala)
11. [Ataque, guarda e rolamento](#11-ataque-guarda-e-rolamento)
12. [Dano no lobo](#12-dano-no-lobo)
13. [IA do dragão e do morcego](#13-ia-do-dragão-e-do-morcego)
14. [Finais e vitória](#14-finais-e-vitória)

**Outros**

15. [Segredos](#15-segredos)
16. [Áudio, ranking e Firestore](#16-áudio-ranking-e-firestore)

---

# Visão geral

## 1. Arquitetura dos arquivos

Site estático sem build. O `index.html` carrega os scripts nesta ordem: util, font, audio, playlist, youtube, assets, world, render, emulator, stats, ui e, por último, `game.js`, que comanda tudo. Firebase e YouTube vêm de CDNs e são opcionais: se falharem, o jogo continua.

```mermaid
flowchart TB
  IDX(["index.html"]) --> GAME["game.js<br/>loop, entrada, regras e estados"]
  IDX --> CSS["css/style.css"]

  subgraph BASE["Base"]
    direction TB
    UTIL["util.js<br/>constantes e geometria"] ~~~ FONT["font.js<br/>fonte bitmap 5x7"] ~~~ AS["assets.js<br/>sprite do lobo"]
  end
  subgraph MUNDO["Mundo e tela"]
    direction TB
    WORLD["world.js<br/>salas, itens, inimigos"] ~~~ REN["render.js<br/>desenho e HUD"]
  end
  subgraph SOM["Som"]
    direction TB
    AUD["audio.js<br/>efeitos e trilha"] ~~~ PL["playlist.js<br/>faixas locais"] ~~~ YT["youtube.js<br/>mini-player"]
  end
  subgraph DADOS["Interface e dados"]
    direction TB
    UI["ui.js<br/>nome e ranking"] ~~~ STATS["stats.js<br/>contador OVOS"] ~~~ FB["firebase.js<br/>GameDB"] ~~~ FBC["firebase-config.js"]
  end
  EMU["emulator.js<br/>CENSURADO"]

  GAME --> BASE
  GAME --> MUNDO
  GAME --> SOM
  GAME --> DADOS
  GAME --> EMU

  DADOS --> FS[("Firestore<br/>coleção runs")]
  SOM --> YTAPI[["YouTube IFrame API"]]
  GAME --> LS[("localStorage<br/>nome e recordes")]

  classDef st fill:#ffffff,stroke:#8a948e,stroke-width:1.2px,color:#1f2420
  classDef core fill:#fff3d1,stroke:#b8860b,stroke-width:1.6px,color:#3d2e00
  classDef ext fill:#e3f1f8,stroke:#2c6e8f,stroke-width:1.4px,color:#123446
  classDef cens fill:#1b1f1d,stroke:#1b1f1d,stroke-width:1px,color:#f2f3ef
  class IDX,GAME core
  class CSS,UTIL,FONT,AS,WORLD,REN,AUD,PL,YT,UI,STATS,FB,FBC st
  class FS,YTAPI,LS ext
  class EMU cens
```

## 2. Mapa do reino

Grade de 5 × 7 salas (`world.js`). Cada sala se liga às vizinhas nas quatro direções, com duas exceções: a ligação **Labirinto Profundo ↔ Salão do Castelo** é bloqueada, e o **portão** entre Portão do Castelo e Salão do Castelo exige a chave. Salas escuras (🌑) ficam pretas sem lanterna, mas não impedem a passagem.

| | col 0 | col 1 | col 2 | col 3 | col 4 | col 5 | col 6 |
|---|---|---|---|---|---|---|---|
| **0** | Bosque Fechado<br>*Lanterna* | Bosque Antigo | Ruínas Esquecidas | Pântano Sombrio<br>*dragão* | Cabana Abandonada<br>*Coração* | Floresta Antiga | Serra Rochosa<br>*Coração, dragão* |
| **1** | **Clareira da Escola**<br>*início* | Labirinto de Sebes<br>*morcego* | Portão do Castelo<br>*portão ↓* | Ponte Quebrada | Lago Negro | 🌑 Mar de Névoa<br>*Coração, dragão* | Fonte Esquecida |
| **2** | Trilha de Terra | 🌑 Labirinto Profundo<br>*Chave Dourada, morcego* | Salão do Castelo<br>*Espada, portão ↑* | Caverna Úmida<br>*dragão* | Ilha do Abismo | 🌑 Tempestade<br>*Lanterna 2* | 🌑 Abismo<br>*Coração* |
| **3** | 🌑 Cemitério Antigo | 🌑 Cripta<br>*morcego* | Covil do Dragão<br>**chefe** | Câmara do Tesouro | 🌑 Ponte Submersa | Campo de Cinzas<br>*dragão* | 🌑 Covil Secundário<br>*dragão* |
| **4** | Castelo Principal<br>*dragão* | Sala do Tesouro Real<br>*Cálice de Ouro* | Salão do Trono | 🌑 Covil Final<br>**chefe** | 🌑 Altar do Cálice<br>*altar* | 🌑 Sagrário<br>*Coração* | Escadaria do Castelo |

No médio e no difícil nascem 1 ou 2 dragões extras. Ao roubar um item, o morcego o larga numa sala sorteada entre Labirinto, Cripta, Bosque Antigo, Pântano e Ruínas.

## 3. Jornada completa do jogador

O caminho principal segue o texto de objetivo do HUD (`updateObjective`).

```mermaid
flowchart TD
  A(["Abrir o jogo"]) --> B["Tela de título"]
  B --> C{{"Tecla?"}}
  C -- "1 / 2 / 3" --> C1["Define dificuldade<br/>fácil, médio, difícil"]
  C1 --> B
  C -- "L" --> RK["Painel de ranking"]
  RK --> B
  C -- "Enter" --> D["Modal de nome<br/>até 16 caracteres"]
  D --> E{{"Introdução já vista<br/>nesta sessão?"}}
  E -- "Não" --> F["Cutscene Introdução"]
  E -- "Sim" --> G
  F --> G["Clareira da Escola<br/>começa a contar o tempo"]
  G --> H["1. Pegar a Lanterna<br/>Bosque Fechado"]
  H --> I["2. Pegar a Chave Dourada<br/>Labirinto Profundo"]
  I --> J["3. Abrir o portão<br/>Portão do Castelo → Salão"]
  J --> K["4. Pegar a Espada<br/>Salão do Castelo"]
  K --> L["5. Derrotar os 2 dragões seniores<br/>Covil do Dragão e Covil Final"]
  L --> M["6. Pegar o Cálice de Ouro<br/>Sala do Tesouro Real"]
  M --> N["7. Levar ao Altar do Cálice<br/>e apertar Espaço"]
  N --> W1(["Final Cálice"])
  G -.-> S1["CENSURADO"]
  S1 -.-> S2["CENSURADO"]
  S2 -.-> WS(["Finais CENSURADO"])
  S1 -.-> G
  G --> X{{"Corações chegaram a 0?"}}
  X -- "Sim" --> GO(["Game over"])
  GO -- "Enter" --> D
  GO -- "L" --> RK
  W1 --> V["Cutscene do final<br/>→ tela de vitória"]
  WS -.-> V
  V --> SV["Salva recorde local<br/>e envia run ao Firestore"]
  SV -- "Enter" --> D
  SV -- "L" --> RK
  class A,B,C1,RK,D,F,G,H,I,J,K,L,M,N,V,SV st
  class C,E,X dec
  class W1 win
  class GO lose
  class S1,S2,WS cens
  classDef st fill:#ffffff,stroke:#8a948e,stroke-width:1.2px,color:#1f2420
  classDef core fill:#fff3d1,stroke:#b8860b,stroke-width:1.6px,color:#3d2e00
  classDef dec fill:#fff8e6,stroke:#c9962a,stroke-width:1.4px,color:#3d2e00
  classDef win fill:#e2f4e8,stroke:#2f7d4a,stroke-width:1.6px,color:#173d24
  classDef lose fill:#fbe5e2,stroke:#b4453a,stroke-width:1.6px,color:#5a1a14
  classDef ext fill:#e3f1f8,stroke:#2c6e8f,stroke-width:1.4px,color:#123446
  classDef cens fill:#1b1f1d,stroke:#1b1f1d,stroke-width:1px,color:#f2f3ef
```

> No código, os dragões seniores não bloqueiam o acesso ao Cálice: derrotá-los é só o passo que o objetivo do HUD sugere.

---

# Núcleo do jogo

## 4. Inicialização e loop principal

`game.js · loop()`: roda a cada quadro via `requestAnimationFrame`, com o passo de tempo limitado a 50 ms. Escolhe o que atualizar conforme o estado e sempre desenha a tela no fim.

```mermaid
flowchart TD
  A(["Página carregada"]) --> B["setupTouch: joystick e botões"]
  B --> C["resize: escala inteira do canvas"]
  C --> D["requestAnimationFrame(loop)"]
  D --> E["loop(now)<br/>dt = tempo do quadro, máx 0,05 s"]
  E --> F{{"Primeiro quadro?"}}
  F -- "Sim" --> F1["createState<br/>mode = title, resetRun"]
  F1 --> G
  F -- "Não" --> G{{"CENSURADO?"}}
  G -- "Sim" --> G1["CENSURADO"]
  G -- "Não" --> H["readInput: teclado + joystick"]
  H --> J{{"mode?"}}
  J -- "play" --> J1["update: quadro de jogo<br/>ver módulo 7"]
  J -- "cutscene" --> J2["updateCutscene<br/>texto digitado letra a letra"]
  J -- "title / pause / gameover / win" --> J3["Só anima o toast"]
  G1 --> K
  J1 --> K
  J2 --> K
  J3 --> K
  K["Sound.inGame = play, pause ou cutscene"] --> L["render: sala, entidades,<br/>escuridão, HUD, telas"]
  L --> M["GameUI.syncMode<br/>mostra ou esconde botão de ranking"]
  M --> D
  class A,B,C,D,E,F1,H,J1,J2,J3,K,L,M st
  class F,J dec
  class G,G1 cens
  classDef st fill:#ffffff,stroke:#8a948e,stroke-width:1.2px,color:#1f2420
  classDef core fill:#fff3d1,stroke:#b8860b,stroke-width:1.6px,color:#3d2e00
  classDef dec fill:#fff8e6,stroke:#c9962a,stroke-width:1.4px,color:#3d2e00
  classDef win fill:#e2f4e8,stroke:#2f7d4a,stroke-width:1.6px,color:#173d24
  classDef lose fill:#fbe5e2,stroke:#b4453a,stroke-width:1.6px,color:#5a1a14
  classDef ext fill:#e3f1f8,stroke:#2c6e8f,stroke-width:1.4px,color:#123446
  classDef cens fill:#1b1f1d,stroke:#1b1f1d,stroke-width:1px,color:#f2f3ef
```

## 5. Máquina de estados

`gameState.mode`: seis estados principais (`title`, `cutscene`, `play`, `pause`, `gameover`, `win`), mais os modais HTML de nome e de ranking.

```mermaid
stateDiagram-v2
  [*] --> title
  title --> NomeModal: Enter
  gameover --> NomeModal: Enter
  win --> NomeModal: Enter
  NomeModal --> title: cancelar
  NomeModal --> cutscene: confirmar, 1ª vez na sessão (intro)
  NomeModal --> play: confirmar, intro já vista
  play --> pause: P ou Esc
  pause --> play: P ou Esc
  play --> cutscene: 1ª entrada no Covil com chefe vivo
  cutscene --> play: fim da cena (intro ou covil)
  play --> cutscene: winGame (cena do final)
  cutscene --> win: fim da cena do final
  play --> gameover: corações = 0
  title --> Ranking: L
  gameover --> Ranking: L
  win --> Ranking: L
  Ranking --> title: fechar
  play --> Segredo: CENSURADO
  Segredo --> play: CENSURADO
  state "Modal de nome (GameUI)" as NomeModal
  state "Painel de ranking (GameUI)" as Ranking
  state "CENSURADO" as Segredo
```

## 6. Teclado e toque

`handleKeyDown · setupTouch`: cada tecla passa por filtros em ordem de prioridade. O primeiro filtro que a consome encerra o processamento, e por isso nenhuma tecla "vaza" de um modal para o jogo.

```mermaid
flowchart TD
  K(["Tecla pressionada"]) --> A{{"Modal HTML aberto?<br/>nome ou ranking"}}
  A -- "Sim" --> X1["Ignora"]
  A -- "Não" --> B{{"CENSURADO?"}}
  B -- "Sim" --> B1["CENSURADO"]
  B -- "Não" --> D{{"Em cutscene?"}}
  D -- "Sim" --> D1{{"Tecla"}}
  D1 -- "Esc" --> D2["Pula a cena inteira"]
  D1 -- "Enter / Espaço" --> D3["Completa o texto<br/>ou vai ao próximo slide"]
  D -- "Não" --> F{{"CENSURADO?"}}
  F -- "Sim" --> F1["CENSURADO"]
  F -- "Não" --> G{{"Enter?"}}
  G -- "Sim, em title / gameover / win" --> G1["requestNewRun<br/>abre modal de nome"]
  G -- "Não" --> H{{"L em title / gameover / win?"}}
  H -- "Sim" --> H1["GameUI.openRanking"]
  H -- "Não" --> I{{"1, 2 ou 3 no título?"}}
  I -- "Sim" --> I3["Define a dificuldade"]
  I -- "Não" --> J{{"P ou Esc?"}}
  J -- "Sim" --> J1["Alterna play ⇄ pause<br/>pausa ou retoma a música"]
  J -- "Não" --> L{{"mode = play?"}}
  L -- "Não" --> X2["Ignora"]
  L -- "Sim" --> N{{"Tecla de jogo"}}
  N -- "M" --> N1["Mapa liga/desliga"]
  N -- "N" --> N2["Som liga/desliga"]
  N -- "Q" --> N3["dropItem"]
  N -- "Espaço" --> N4["doAction: módulo 8"]
  N -- "F" --> N5["tryAttack heavy"]
  N -- "C" --> N6["startRoll"]
  N -- "setas / WASD / Shift" --> N7["keys: lidas por readInput<br/>movimento e guarda"]
  T(["Toque no celular"]) --> T1["Joystick analógico<br/>velocidade proporcional"]
  T --> T2["Dois toques na mesma direção<br/>em até 260 ms = rolamento"]
  T --> T3["Botões AÇÃO, GOLPE, DEF, Q e M"]
  T --> T4["CENSURADO"]
  T1 --> N7
  T2 --> N6
  T3 --> N
  class K,T,X1,X2,D2,D3,G1,H1,I3,J1,N1,N2,N3,N4,N5,N6,N7,T1,T2,T3 st
  class A,D,D1,G,H,I,J,L,N dec
  class B,B1,F,F1,T4 cens
  classDef st fill:#ffffff,stroke:#8a948e,stroke-width:1.2px,color:#1f2420
  classDef core fill:#fff3d1,stroke:#b8860b,stroke-width:1.6px,color:#3d2e00
  classDef dec fill:#fff8e6,stroke:#c9962a,stroke-width:1.4px,color:#3d2e00
  classDef win fill:#e2f4e8,stroke:#2f7d4a,stroke-width:1.6px,color:#173d24
  classDef lose fill:#fbe5e2,stroke:#b4453a,stroke-width:1.6px,color:#5a1a14
  classDef ext fill:#e3f1f8,stroke:#2c6e8f,stroke-width:1.4px,color:#123446
  classDef cens fill:#1b1f1d,stroke:#1b1f1d,stroke-width:1px,color:#f2f3ef
```

## 7. Quadro de jogo

`update(st, dt)`: o que acontece a cada quadro enquanto `mode = play`. Durante a troca de sala o lobo não se move e o cronômetro para.

```mermaid
flowchart TD
  A(["update"]) --> B{{"Entrou no Covil do Dragão<br/>com o chefe vivo pela 1ª vez?"}}
  B -- "Sim" --> B1["Cutscene O Covil<br/>e encerra o quadro"]
  B -- "Não" --> C["Desconta recargas e timers<br/>golpes, rolamento, invulnerável, bônus"]
  C --> D["updateGuard: guarda e janela de parry"]
  D --> E{{"Troca de sala em andamento?"}}
  E -- "Sim" --> E1["Aos 0,13 s: applyTransition<br/>aos 0,28 s: fim da transição"]
  E -- "Não" --> F["elapsed += dt<br/>cronômetro da partida"]
  F --> G{{"Rolando?"}}
  G -- "Sim" --> G1["updateRoll"]
  G -- "Não" --> G2["movePlayer: movimento,<br/>colisões, saída pela porta"]
  G1 --> H
  G2 --> H{{"Mão livre e encostou<br/>num item?"}}
  H -- "Sim" --> H1["pickupItem: módulo 9"]
  H -- "Não" --> I
  H1 --> I["updateEnemies: dragões"]
  I --> J["updateBat: morcego"]
  J --> K["CENSURADO"]
  E1 --> L
  K --> L["updateProjectiles: bolas de fogo"]
  L --> M["updateParticles"]
  M --> N["Tremor de tela"]
  class A,B1,C,D,E1,F,G1,G2,H1,I,J,L,M,N st
  class B,E,G,H dec
  class K cens
  classDef st fill:#ffffff,stroke:#8a948e,stroke-width:1.2px,color:#1f2420
  classDef core fill:#fff3d1,stroke:#b8860b,stroke-width:1.6px,color:#3d2e00
  classDef dec fill:#fff8e6,stroke:#c9962a,stroke-width:1.4px,color:#3d2e00
  classDef win fill:#e2f4e8,stroke:#2f7d4a,stroke-width:1.6px,color:#173d24
  classDef lose fill:#fbe5e2,stroke:#b4453a,stroke-width:1.6px,color:#5a1a14
  classDef ext fill:#e3f1f8,stroke:#2c6e8f,stroke-width:1.4px,color:#123446
  classDef cens fill:#1b1f1d,stroke:#1b1f1d,stroke-width:1px,color:#f2f3ef
```

---

# Jogabilidade

## 8. Botão de ação

`doAction`: o Espaço faz coisas diferentes conforme o contexto, nesta ordem de prioridade.

```mermaid
flowchart TD
  A(["Espaço / AÇÃO"]) --> A0{{"Trocando de sala?"}}
  A0 -- "Sim" --> Z["Nada"]
  A0 -- "Não" --> D{{"CENSURADO?"}}
  D -- "Sim" --> D1["CENSURADO"]
  D -- "Não" --> F{{"Segurando o Cálice?"}}
  F -- "Sim, junto ao altar" --> F1(["winGame: final Cálice"])
  F -- "Sim, longe do altar" --> F2["Toast: leve o cálice ao altar"]
  F -- "Não" --> G{{"Segurando a Espada?"}}
  G -- "Sim" --> G1["tryAttack light: golpe leve"]
  G -- "Não" --> H{{"Segurando outro item?"}}
  H -- "Sim" --> H1["dropItem: larga no chão"]
  H -- "Não" --> Z
  class A,Z,F2,G1,H1 st
  class A0,F,G,H dec
  class F1 win
  class D,D1 cens
  classDef st fill:#ffffff,stroke:#8a948e,stroke-width:1.2px,color:#1f2420
  classDef core fill:#fff3d1,stroke:#b8860b,stroke-width:1.6px,color:#3d2e00
  classDef dec fill:#fff8e6,stroke:#c9962a,stroke-width:1.4px,color:#3d2e00
  classDef win fill:#e2f4e8,stroke:#2f7d4a,stroke-width:1.6px,color:#173d24
  classDef lose fill:#fbe5e2,stroke:#b4453a,stroke-width:1.6px,color:#5a1a14
  classDef ext fill:#e3f1f8,stroke:#2c6e8f,stroke-width:1.4px,color:#123446
  classDef cens fill:#1b1f1d,stroke:#1b1f1d,stroke-width:1px,color:#f2f3ef
```

## 9. Itens e portão

`pickupItem · dropItem · canPassGate`: o lobo carrega um item por vez. Lanterna e coração não ocupam a mão: são consumidos assim que o lobo pisa neles.

```mermaid
flowchart TD
  A(["Encostou num item<br/>mão livre e sem recarga"]) --> B{{"Tipo do item"}}
  B -- "Coração" --> B1{{"Saúde cheia?"}}
  B1 -- "Não" --> B2["+1 coração"]
  B1 -- "Sim" --> B3["Toast: saúde cheia<br/>item é consumido"]
  B -- "Lanterna" --> C1["hasLantern = true<br/>salas escuras ficam visíveis"]
  B -- "Chave, Espada ou Cálice" --> D["Vai para a mão<br/>marca keyTaken, swordTaken<br/>ou chaliceTaken"]
  D --> E["updateObjective"]
  C1 --> E
  Q(["Tecla Q / largar"]) --> Q3["Item cai à frente do lobo<br/>fica na sala atual"]
  P(["Tentou passar pelo portão<br/>Portão do Castelo ↓ / Salão ↑"]) --> P1{{"Portão já aberto?"}}
  P1 -- "Sim" --> P4["Passa"]
  P1 -- "Não" --> P2{{"Segurando a Chave Dourada?"}}
  P2 -- "Sim" --> P3["Chave é usada e some<br/>gateUnlocked = true"]
  P3 --> P4
  P2 -- "Não" --> P5["Toast: precisa da chave<br/>bloqueia a passagem"]
  class A,B2,B3,C1,D,E,Q,Q3,P,P3 st
  class B,B1,P1,P2 dec
  class P4 win
  class P5 lose
  classDef st fill:#ffffff,stroke:#8a948e,stroke-width:1.2px,color:#1f2420
  classDef core fill:#fff3d1,stroke:#b8860b,stroke-width:1.6px,color:#3d2e00
  classDef dec fill:#fff8e6,stroke:#c9962a,stroke-width:1.4px,color:#3d2e00
  classDef win fill:#e2f4e8,stroke:#2f7d4a,stroke-width:1.6px,color:#173d24
  classDef lose fill:#fbe5e2,stroke:#b4453a,stroke-width:1.6px,color:#5a1a14
  classDef ext fill:#e3f1f8,stroke:#2c6e8f,stroke-width:1.4px,color:#123446
  classDef cens fill:#1b1f1d,stroke:#1b1f1d,stroke-width:1px,color:#f2f3ef
```

## 10. Troca de sala

`movePlayer → startTransition → applyTransition`

```mermaid
flowchart TD
  A(["Lobo passa pela abertura<br/>de uma parede"]) --> B{{"Existe saída desse lado?"}}
  B -- "Não" --> B1["Parede sólida"]
  B -- "Sim" --> C{{"canPassGate"}}
  C -- "Bloqueado" --> B1
  C -- "Liberado" --> D["startTransition<br/>efeito de fade"]
  D --> E["applyTransition: entra na nova sala<br/>visited = true"]
  E --> G{{"CENSURADO?"}}
  G -- "Sim" --> WS(["Final CENSURADO"])
  G -- "Não" --> J["Apaga projéteis da sala anterior"]
  J --> K["Posiciona o lobo no lado oposto<br/>cancela guarda e rolamento"]
  K --> L["Toast com o nome da sala"]
  L --> M{{"Sala escura e sem lanterna?"}}
  M -- "Sim" --> M1["Toast: escuro demais,<br/>encontre uma luz"]
  M -- "Não" --> N(["Continua jogando"])
  class A,B1,D,E,J,K,L,M1,N st
  class B,C,M dec
  class G,WS cens
  classDef st fill:#ffffff,stroke:#8a948e,stroke-width:1.2px,color:#1f2420
  classDef core fill:#fff3d1,stroke:#b8860b,stroke-width:1.6px,color:#3d2e00
  classDef dec fill:#fff8e6,stroke:#c9962a,stroke-width:1.4px,color:#3d2e00
  classDef win fill:#e2f4e8,stroke:#2f7d4a,stroke-width:1.6px,color:#173d24
  classDef lose fill:#fbe5e2,stroke:#b4453a,stroke-width:1.6px,color:#5a1a14
  classDef ext fill:#e3f1f8,stroke:#2c6e8f,stroke-width:1.4px,color:#123446
  classDef cens fill:#1b1f1d,stroke:#1b1f1d,stroke-width:1px,color:#f2f3ef
```

## 11. Ataque, guarda e rolamento

`tryAttack · updateGuard · startRoll`: golpe leve com 1 de dano e recarga de 0,7 s; golpe forte com 3 de dano, mais empurrão e recarga de 3 s.

```mermaid
flowchart TD
  A(["Espaço com espada = leve<br/>F = forte"]) --> B{{"Tem a espada na mão?"}}
  B -- "Não" --> X["Nada"]
  B -- "Sim" --> C{{"Defendendo, rolando,<br/>golpe em curso ou em recarga?"}}
  C -- "Sim" --> X
  C -- "Não" --> D["Inicia o golpe<br/>swingId + 1, inicia a recarga"]
  D --> E{{"Dragão no alcance<br/>e no arco à frente?"}}
  E -- "Sim, 1 acerto por golpe" --> F["hitDragon: aplica o dano"]
  F --> F1["Cancela o ataque do dragão<br/>e o empurra para trás"]
  F1 --> G{{"Vida do dragão ≤ 0?"}}
  G -- "Sim" --> G1["killDragon<br/>chefe conta em bossKills"]
  G -- "Não" --> G2["Barra de vida aparece"]
  E -- "Morcego perto" --> H1["Morcego foge por 9 s"]
  S(["Segurar Shift / DEF"]) --> S1{{"Guarda quebrada?<br/>levou dano sem soltar"}}
  S1 -- "Sim" --> S2["Precisa soltar e<br/>apertar de novo"]
  S1 -- "Não" --> S3["guarding = true<br/>primeiros 0,25 s = janela de parry"]
  R(["C ou dois toques"]) --> R1{{"Recarga livre?<br/>sem golpe e sem troca de sala"}}
  R1 -- "Não" --> X
  R1 -- "Sim" --> R2["Desliza cerca de 60 px em 0,25 s<br/>invulnerável durante o movimento"]
  R2 --> R3["Recarga de 0,9 s"]
  class A,X,D,F,F1,G2,H1,S,S2,S3,R,R2,R3 st
  class B,C,E,G,S1,R1 dec
  class G1 win
  classDef st fill:#ffffff,stroke:#8a948e,stroke-width:1.2px,color:#1f2420
  classDef core fill:#fff3d1,stroke:#b8860b,stroke-width:1.6px,color:#3d2e00
  classDef dec fill:#fff8e6,stroke:#c9962a,stroke-width:1.4px,color:#3d2e00
  classDef win fill:#e2f4e8,stroke:#2f7d4a,stroke-width:1.6px,color:#173d24
  classDef lose fill:#fbe5e2,stroke:#b4453a,stroke-width:1.6px,color:#5a1a14
  classDef ext fill:#e3f1f8,stroke:#2c6e8f,stroke-width:1.4px,color:#123446
  classDef cens fill:#1b1f1d,stroke:#1b1f1d,stroke-width:1px,color:#f2f3ef
```

## 12. Dano no lobo

`hurtPlayer`: chamado quando um dragão encosta, morde, sopra fogo ou acerta uma bola de fogo.

```mermaid
flowchart TD
  A(["Golpe atinge o lobo"]) --> B{{"Rolando?"}}
  B -- "Sim" --> B1["Ignora: i-frames do rolamento"]
  B -- "Não" --> C{{"Invulnerável após dano?"}}
  C -- "Sim" --> B1
  C -- "Não" --> E{{"Guarda nos primeiros 0,25 s<br/>e golpe vindo da frente?"}}
  E -- "Sim" --> E1(["PARRY: sem dano<br/>dragão atordoado por 1 s"])
  E -- "Não" --> F{{"CENSURADO?"}}
  F -- "Sim" --> F1(["CENSURADO"])
  F -- "Não" --> G{{"Defendendo e golpe frontal?<br/>até cerca de 100° do olhar"}}
  G -- "Sim" --> G1["Dano × 0,25 e empurrão reduzido"]
  G -- "Não" --> G2["Dano cheio: 1 coração"]
  G1 --> H["Guarda cai<br/>invulnerável por 1,6 s, empurrão"]
  G2 --> H
  H --> I{{"Corações = 0?"}}
  I -- "Sim" --> I1(["mode = gameover<br/>derrota não vai ao ranking"])
  I -- "Não" --> I2["Continua jogando"]
  class A,B1,G1,G2,H,I2 st
  class B,C,E,G,I dec
  class E1 win
  class I1 lose
  class F,F1 cens
  classDef st fill:#ffffff,stroke:#8a948e,stroke-width:1.2px,color:#1f2420
  classDef core fill:#fff3d1,stroke:#b8860b,stroke-width:1.6px,color:#3d2e00
  classDef dec fill:#fff8e6,stroke:#c9962a,stroke-width:1.4px,color:#3d2e00
  classDef win fill:#e2f4e8,stroke:#2f7d4a,stroke-width:1.6px,color:#173d24
  classDef lose fill:#fbe5e2,stroke:#b4453a,stroke-width:1.6px,color:#5a1a14
  classDef ext fill:#e3f1f8,stroke:#2c6e8f,stroke-width:1.4px,color:#123446
  classDef cens fill:#1b1f1d,stroke:#1b1f1d,stroke-width:1px,color:#f2f3ef
```

## 13. IA do dragão e do morcego

`updateEnemies · startDragonWindup · updateBat`: todo ataque de dragão tem um aviso (telegraph) com a direção travada, o que dá tempo de desviar.

```mermaid
flowchart TD
  A(["Cada dragão vivo na sala atual"]) --> B{{"Atordoado?"}}
  B -- "Sim" --> B1["Fica parado"]
  B -- "Não" --> C{{"Em telegraph ou atacando?"}}
  C -- "Telegraph acabou" --> C1["executeDragonAttack"]
  C -- "Atacando" --> C2["updateDragonAttack<br/>investida para ao bater na parede"]
  C -- "Livre" --> D{{"Recarga zerada e lobo<br/>a menos de 200 px?"}}
  D -- "Sim" --> E{{"Escolhe o padrão"}}
  E -- "Chefe" --> E1["Alterna: rajada → sopro → investida<br/>sopro vira rajada se longe"]
  E -- "Comum, lobo muito perto" --> E2["Mordida 55% ou investida"]
  E -- "Comum no difícil, lobo longe" --> E3["Rajada 30%"]
  E -- "Outros casos" --> E4["Investida"]
  E1 --> W["Telegraph: rugido ou brilho<br/>0,28 a 0,6 s × fator da dificuldade"]
  E2 --> W
  E3 --> W
  E4 --> W
  D -- "Não" --> F{{"Lobo perto?"}}
  F -- "Sim" --> F1["Persegue o lobo"]
  F -- "Não" --> F2["Patrulha no seu eixo"]
  C1 --> G["Investida, mordida, sopro em cone<br/>ou rajada de 1 a 3 bolas de fogo"]
  G --> H["Nova recarga de 2,2 a 6 s"]
  B1 --> I
  C2 --> I
  F1 --> I
  F2 --> I
  H --> I{{"Encostou no lobo?"}}
  I -- "Sim" --> I1["hurtPlayer: módulo 12"]

  BA(["Morcego"]) --> BA1{{"Sala é Labirinto, Labirinto<br/>Profundo ou Cripta?"}}
  BA1 -- "Não" --> BA2["Inativo"]
  BA1 -- "Sim" --> BA3{{"Atingido pela espada?"}}
  BA3 -- "Sim" --> BA4["Foge por 9 s"]
  BA3 -- "Não" --> BA5["Persegue o lobo se perto"]
  BA5 --> BA6{{"Encostou, lobo segura item<br/>e sorteio pela dificuldade?"}}
  BA6 -- "Sim" --> BA7["Rouba o item e o larga<br/>numa sala sorteada<br/>recarga de 11 s"]
  BA6 -- "Não" --> BA5

  class A,B1,C1,C2,E1,E2,E3,E4,W,F1,F2,G,H,BA,BA2,BA4,BA5 st
  class B,C,D,E,F,I,BA1,BA3,BA6 dec
  class I1,BA7 lose
  classDef st fill:#ffffff,stroke:#8a948e,stroke-width:1.2px,color:#1f2420
  classDef core fill:#fff3d1,stroke:#b8860b,stroke-width:1.6px,color:#3d2e00
  classDef dec fill:#fff8e6,stroke:#c9962a,stroke-width:1.4px,color:#3d2e00
  classDef win fill:#e2f4e8,stroke:#2f7d4a,stroke-width:1.6px,color:#173d24
  classDef lose fill:#fbe5e2,stroke:#b4453a,stroke-width:1.6px,color:#5a1a14
  classDef ext fill:#e3f1f8,stroke:#2c6e8f,stroke-width:1.4px,color:#123446
  classDef cens fill:#1b1f1d,stroke:#1b1f1d,stroke-width:1px,color:#f2f3ef
```

| Dificuldade | Corações | Vida dragão / chefe | Velocidade | Bolas de fogo (comuns) | Roubo do morcego | Dragões extras |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| **Fácil** | 3 | 2 / 6 | × 1,00 | não | 45% | 0 |
| **Médio** | 2 | 3 / 9 | × 1,35 | não | 60% | 1 |
| **Difícil** | 2 | 4 / 12 | × 1,75 | sim | 80% | 2 |

## 14. Finais e vitória

`winGame(st, ending)`: cada final tem recorde local e cutscene próprios. A run vitoriosa é enviada ao Firestore uma única vez; se a rede não responder em 12 s, a tela mostra erro.

```mermaid
flowchart TD
  T1(["Cálice no altar + Espaço"]) --> W
  T2(["CENSURADO"]) --> W
  W["winGame<br/>ending = chalice ou CENSURADO<br/>won = true, pausa a música"] --> R{{"Tempo menor que o<br/>recorde desse final?"}}
  R -- "Sim" --> R1[("localStorage<br/>um recorde por final")]
  R -- "Não" --> S
  R1 --> S{{"Run já enviada?"}}
  S -- "Sim" --> CS
  S -- "Não" --> P["Monta o payload<br/>nome, tempo, dificuldade, final,<br/>contador OVOS via GameStats"]
  P --> Q["GameDB.saveRun"]
  Q --> Q1{{"Resposta"}}
  Q1 -- "ok" --> Q2["runSaveState = saved"]
  Q1 -- "erro ou 12 s sem resposta" --> Q3["runSaveState = error"]
  Q2 --> CS
  Q3 --> CS
  CS["Cutscene do final"] --> V(["mode = win<br/>tela de vitória"])
  V --> V1{{"Tecla"}}
  V1 -- "Enter" --> V2["Nova jornada: modal de nome"]
  V1 -- "L" --> V3["Ranking"]
  class W,P,Q,CS,V2,V3 st
  class R,S,Q1,V1 dec
  class T1,V,Q2 win
  class Q3 lose
  class R1 ext
  class T2 cens
  classDef st fill:#ffffff,stroke:#8a948e,stroke-width:1.2px,color:#1f2420
  classDef core fill:#fff3d1,stroke:#b8860b,stroke-width:1.6px,color:#3d2e00
  classDef dec fill:#fff8e6,stroke:#c9962a,stroke-width:1.4px,color:#3d2e00
  classDef win fill:#e2f4e8,stroke:#2f7d4a,stroke-width:1.6px,color:#173d24
  classDef lose fill:#fbe5e2,stroke:#b4453a,stroke-width:1.6px,color:#5a1a14
  classDef ext fill:#e3f1f8,stroke:#2c6e8f,stroke-width:1.4px,color:#123446
  classDef cens fill:#1b1f1d,stroke:#1b1f1d,stroke-width:1px,color:#f2f3ef
```

---

# Outros

## 15. Segredos

Conteúdo censurado.

```mermaid
flowchart LR
  G(["Exploração do reino"]) --> S1["CENSURADO"]
  G --> S2["CENSURADO"]
  G --> S3["CENSURADO"]
  G --> S4["CENSURADO"]
  S1 --> R["CENSURADO"]
  S2 --> R
  S3 --> R
  S4 --> R
  R --> G
  R --> CNT[("GameStats<br/>contador OVOS")]
  class G st
  class S1,S2,S3,S4,R cens
  class CNT ext
  classDef st fill:#ffffff,stroke:#8a948e,stroke-width:1.2px,color:#1f2420
  classDef core fill:#fff3d1,stroke:#b8860b,stroke-width:1.6px,color:#3d2e00
  classDef dec fill:#fff8e6,stroke:#c9962a,stroke-width:1.4px,color:#3d2e00
  classDef win fill:#e2f4e8,stroke:#2f7d4a,stroke-width:1.6px,color:#173d24
  classDef lose fill:#fbe5e2,stroke:#b4453a,stroke-width:1.6px,color:#5a1a14
  classDef ext fill:#e3f1f8,stroke:#2c6e8f,stroke-width:1.4px,color:#123446
  classDef cens fill:#1b1f1d,stroke:#1b1f1d,stroke-width:1px,color:#f2f3ef
```

## 16. Áudio, ranking e Firestore

`audio.js · youtube.js · firebase.js · ui.js · firestore.rules`: três fluxos independentes do jogo. Todos têm alternativa em caso de falha: na pior hipótese o jogo volta à trilha sintetizada e mostra o ranking vazio.

```mermaid
flowchart TD
  subgraph AUDIO["Trilha sonora: Sound.cycleMusicMode"]
    A0(["CENSURADO"]) --> A1{{"Modo atual"}}
    A1 -- "synth" --> A2{{"PLAYLIST tem faixas?"}}
    A2 -- "Sim" --> A3["Modo local<br/>toca assets/music em sequência"]
    A2 -- "Não" --> A4["Modo YouTube<br/>avisa: playlist local vazia"]
    A1 -- "local" --> A4
    A1 -- "youtube" --> A5["Modo synth<br/>trilha sintetizada original"]
    A4 --> A6{{"IFrame API carregou<br/>e o vídeo pode ser embutido?"}}
    A6 -- "Não" --> A7["Volta sozinho ao synth<br/>e mostra o motivo"]
    A6 -- "Sim" --> A8["Mini-player no canto"]
    A8 -- "✕ fechar" --> A5
    A3 -- "faixa falhou" --> A5
  end

  subgraph SAVE["Gravar run: GameDB.saveRun"]
    S0(["Payload da vitória"]) --> S1["normalizeRun: nome 1 a 16,<br/>tempo, dificuldade, final, ovos 0 a 14"]
    S1 --> S2{{"Válido?"}}
    S2 -- "Não" --> S3["ok: false + lastError"]
    S2 -- "Sim" --> S4{{"SDK carregado e<br/>FIREBASE_CONFIG presente?"}}
    S4 -- "Não" --> S3
    S4 -- "Sim" --> S5["runs.add com createdAt<br/>= serverTimestamp"]
    S5 --> S6{{"firestore.rules aprovam?<br/>só criar, campos validados"}}
    S6 -- "Sim" --> S7(["ok: true"])
    S6 -- "Não" --> S3
  end

  subgraph RANK["Ranking: GameUI.openRanking"]
    K0(["L ou botão de ranking"]) --> K1["Abre o diálogo<br/>prende o foco no painel"]
    K1 --> K2{{"Aba"}}
    K2 -- "MELHOR TEMPO" --> K3["getBestTimes<br/>orderBy time, até 400 docs"]
    K3 --> K4["Agrupa no cliente por final<br/>e dificuldade, top 10 de cada"]
    K4 --> K5["Seletor de final: Cálice ou CENSURADO<br/>+ Fácil, Médio, Difícil"]
    K2 -- "OVOS" --> K6["getTopEaster<br/>orderBy easterEggs desc"]
    K3 -- "erro / offline" --> K7["Listas vazias + aviso"]
    K6 -- "erro / offline" --> K7
  end

  S5 --> DB[("Firestore<br/>coleção runs")]
  K3 --> DB
  K6 --> DB

  class A3,A4,A5,A8,S1,S5,K1,K3,K4,K5,K6 st
  class A1,A2,A6,S2,S4,S6,K2 dec
  class S7 win
  class A7,S3,K7 lose
  class DB ext
  class A0 cens
  class S0,K0 st
  classDef st fill:#ffffff,stroke:#8a948e,stroke-width:1.2px,color:#1f2420
  classDef core fill:#fff3d1,stroke:#b8860b,stroke-width:1.6px,color:#3d2e00
  classDef dec fill:#fff8e6,stroke:#c9962a,stroke-width:1.4px,color:#3d2e00
  classDef win fill:#e2f4e8,stroke:#2f7d4a,stroke-width:1.6px,color:#173d24
  classDef lose fill:#fbe5e2,stroke:#b4453a,stroke-width:1.6px,color:#5a1a14
  classDef ext fill:#e3f1f8,stroke:#2c6e8f,stroke-width:1.4px,color:#123446
  classDef cens fill:#1b1f1d,stroke:#1b1f1d,stroke-width:1px,color:#f2f3ef
```

---

<sub>Diferença em relação ao README: o altar fica na sala "Altar do Cálice" (linha 4, coluna 4), e não no Salão do Castelo.</sub>
