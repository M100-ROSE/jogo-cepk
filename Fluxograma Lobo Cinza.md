jogo-cepk · M100-ROSE · branch master

# Lobo Cinza: O Cálice de Ouro

Fluxograma completo do sistema, montado a partir do código-fonte (`js/*.js`, `index.html`, `firestore.rules`) e dividido em 16 módulos. Todo conteúdo secreto aparece censurado.

- Processo / tela
- Decisão
- Vitória / sucesso
- Derrota / erro
- Serviço externo / armazenamento
- Censurado

Visão geral [1 Arquitetura](#m1)[2 Mapa do reino](#m2)[3 Jornada completa](#m3)

Núcleo [4 Inicialização e loop](#m4)[5 Estados do jogo](#m5)[6 Teclado e toque](#m6)[7 Quadro de jogo](#m7)

Jogabilidade [8 Ação (Espaço)](#m8)[9 Itens e portão](#m9)[10 Troca de sala](#m10)[11 Ataque, guarda e rolamento](#m11)[12 Dano no lobo](#m12)[13 IA do dragão e morcego](#m13)[14 Finais e vitória](#m14)

Outros [15 Segredos](#m15)[16 Áudio, ranking e Firestore](#m16)

## Visão geral

### 01Arquitetura dos arquivos `index.html → js/*`

Site estático sem build. O `index.html` carrega os scripts nesta ordem: util, font, audio, playlist, youtube, assets, world, render, emulator, stats, ui e, por último, `game.js`, que comanda tudo. Firebase e YouTube vêm de CDNs e são opcionais: se falharem, o jogo continua.

### 02Mapa do reino `world.js · GRID 5×7`

35 salas na grade, ligadas às vizinhas nas quatro direções. Exceções: a ligação Labirinto Profundo ↔ Salão do Castelo é bloqueada, e o portão entre Portão do Castelo e Salão do Castelo exige a chave. Salas escuras ficam pretas sem lanterna, mas não impedem a passagem. A partida começa na Clareira da Escola.

itemitem inicial dragãodragão comum chefedragão sênior morcegosalas do morcego portãoexige chave fundo escuro = sala escura

|  | col 0 | col 1 | col 2 | col 3 | col 4 | col 5 | col 6 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | **Bosque Fechado**Lanterna | **Bosque Antigo** | **Ruínas Esquecidas** | **Pântano Sombrio**dragão | **Cabana Abandonada**Coração | **Floresta Antiga** | **Serra Rochosa**Coraçãodragão |
| 1 | **Clareira da Escola**início | **Labirinto de Sebes**morcego | **Portão do Castelo**portão ↓ | **Ponte Quebrada** | **Lago Negro** | **Mar de Névoa**Coraçãodragão | **Fonte Esquecida** |
| 2 | **Trilha de Terra** | **Labirinto Profundo**Chave Douradamorcego | **Salão do Castelo**Espadaportão ↑ | **Caverna Úmida**dragão | **Ilha do Abismo** | **Tempestade**Lanterna 2 | **Abismo**Coração |
| 3 | **Cemitério Antigo** | **Cripta**morcego | **Covil do Dragão**chefe | **Câmara do Tesouro** | **Ponte Submersa** | **Campo de Cinzas**dragão | **Covil Secundário**dragão |
| 4 | **Castelo Principal**dragão | **Sala do Tesouro Real**Cálice de Ouro | **Salão do Trono** | **Covil Final**chefe | **Altar do Cálice**altar | **Sagrário**Coração | **Escadaria do Castelo** |

No médio e no difícil nascem 1 ou 2 dragões extras. Ao roubar um item, o morcego o larga em uma destas salas, sorteada: Labirinto, Cripta, Bosque Antigo, Pântano ou Ruínas. Salas fora da grade estão censuradas.

### 03Jornada completa do jogador `resumo de ponta a ponta`

O caminho principal segue o texto de objetivo do HUD (`updateObjective`). Os módulos seguintes detalham cada bloco.

No código, os dragões seniores não bloqueiam o acesso ao Cálice: derrotá-los é só o passo que o objetivo do HUD sugere.

## Núcleo do jogo

### 04Inicialização e loop principal `game.js · loop()`

O loop roda a cada quadro via `requestAnimationFrame`, com o passo de tempo limitado a 50 ms. Ele escolhe o que atualizar conforme o estado e sempre desenha a tela no fim.

### 05Máquina de estados `gameState.mode`

Seis estados principais (title, cutscene, play, pause, gameover, win), mais os modais HTML de nome e de ranking.

O painel de ranking fecha e volta para a tela de onde foi aberto (título, game over ou vitória).

### 06Teclado e toque `handleKeyDown · setupTouch`

Cada tecla passa por filtros em ordem de prioridade. O primeiro filtro que a consome encerra o processamento, e por isso nenhuma tecla "vaza" de um modal para o jogo.

### 07Quadro de jogo `update(st, dt)`

O que acontece a cada quadro enquanto `mode = play`. Durante a animação de troca de sala o lobo não se move e o cronômetro para.

## Jogabilidade

### 08Botão de ação `doAction · Espaço / AÇÃO`

O Espaço faz coisas diferentes conforme o contexto, nesta ordem de prioridade.

### 09Itens e portão `pickupItem · dropItem · canPassGate`

O lobo carrega um item por vez. Lanterna e coração não ocupam a mão: são consumidos assim que o lobo pisa neles.

### 10Troca de sala `movePlayer → startTransition → applyTransition`

Ao sair pela abertura de uma parede, o jogo verifica o portão, faz uma transição curta e posiciona o lobo do outro lado.

### 11Ataque, guarda e rolamento `tryAttack · updateGuard · startRoll`

Espada: golpe leve com 1 de dano e recarga de 0,7 s; golpe forte com 3 de dano, mais empurrão e recarga de 3 s.

### 12Dano no lobo `hurtPlayer`

Chamado quando um dragão encosta, morde, sopra fogo ou acerta uma bola de fogo. A ordem das checagens decide se o golpe vira parry, é bloqueado ou causa dano.

### 13IA do dragão e do morcego `updateEnemies · startDragonWindup · updateBat`

Todo ataque de dragão tem um aviso (telegraph) com a direção travada, o que dá tempo de desviar. A dificuldade muda vida, velocidade, recarga, duração do aviso e o uso de bolas de fogo.

| Dificuldade | Corações | Vida dragão / chefe | Velocidade | Bolas de fogo (comuns) | Roubo do morcego | Dragões extras |
| --- | --- | --- | --- | --- | --- | --- |
| **Fácil** | 3 | 2 / 6 | × 1,00 | não | 45% | 0 |
| **Médio** | 2 | 3 / 9 | × 1,35 | não | 60% | 1 |
| **Difícil** | 2 | 4 / 12 | × 1,75 | sim | 80% | 2 |

### 14Finais e vitória `winGame(st, ending)`

Cada final tem recorde local e cutscene próprios. A run vitoriosa é enviada ao Firestore uma única vez; se a rede não responder em 12 s, a tela mostra erro em vez de ficar presa em "ENVIANDO".

## Outros módulos

### 15Segredos `CENSURADO`

Conteúdo censurado.

### 16Áudio, ranking e Firestore `audio.js · youtube.js · firebase.js · ui.js · firestore.rules`

Três fluxos independentes do jogo: o ciclo de trilhas sonoras, a gravação das runs vitoriosas e a leitura do ranking. Todos têm alternativa em caso de falha: na pior hipótese o jogo volta à trilha sintetizada e mostra o ranking vazio.

Pausar o jogo, vencer ou perder pausa também o modo de música ativo, seja a playlist local ou o YouTube. Ao voltar a jogar, a música continua de onde parou.

Feito a partir do código-fonte do repositório [M100-ROSE/jogo-cepk](https://github.com/M100-ROSE/jogo-cepk), branch master, em 28/11/2026. Diferença em relação ao README: o altar fica na sala "Altar do Cálice" (linha 4, coluna 4), e não no Salão do Castelo.