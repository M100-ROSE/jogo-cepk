'use strict';

/* =========================================================================
   GameStats — contador de easter eggs descobertos em uma jornada.

   Mapeia os flags de `freshEasterFlags()` (js/game.js) para descobertas
   exibíveis. Usado pelo ranking online e pela tela de vitória.
   Não altera o estado do jogo: apenas lê `state.easter`.
   ========================================================================= */

(function (global) {
  var EASTER_EGGS = [
    { id: 'alien', label: 'Ovo alienígena', flag: 'alienUsed' },
    { id: 'batman', label: 'Sinal no céu', flag: 'batUsed' },
    { id: 'ironman', label: 'Reator arc', flag: 'arcUsed' },
    { id: 'myers', label: 'Figura silenciosa', flag: 'myersDone' },
    { id: 'konami', label: 'Código Konami', flag: 'konamiUsed' },
    { id: 'mario', label: 'Bloco de interrogação', flag: 'marioUsed' },
    { id: 'rpo', label: 'Ovo do Adventure', flag: 'rpoKey' },
    { id: 'marx', label: 'Biblioteca de Marx', flag: 'marxUsed' },
    { id: 'trotsky', label: 'Arquivo de Trótski', flag: 'trotskyUsed' },
    { id: 'deltarune', label: 'Fonte Sombria', flag: 'deltaruneUsed' },
    { id: 'minecraft', label: 'Mina Esquecida', flag: 'mineUsed' },
    { id: 'roblox', label: 'Obby Perdido', flag: 'robloxUsed' },
    { id: 'undertale', label: 'Estrela da Determinação', flag: 'undertaleUsed' },
    { id: 'ultrakill', label: 'Terminal de Combate', flag: 'ultrakillUsed' },
  ];

  /* Lê o objeto de flags com tolerância a estado ausente/incompleto. */
  function easterFlags(state) {
    return state && state.easter ? state.easter : null;
  }

  /* Quantidade de flags de descoberta marcadas como true. */
  function countEasterEggs(state) {
    var flags = easterFlags(state);
    if (!flags) return 0;
    var total = 0;
    for (var i = 0; i < EASTER_EGGS.length; i++) {
      if (flags[EASTER_EGGS[i].flag] === true) total += 1;
    }
    return total;
  }

  /* Ids das descobertas na mesma ordem declarativa de EASTER_EGGS. */
  function collectedEasterIds(state) {
    var flags = easterFlags(state);
    if (!flags) return [];
    var ids = [];
    for (var i = 0; i < EASTER_EGGS.length; i++) {
      if (flags[EASTER_EGGS[i].flag] === true) ids.push(EASTER_EGGS[i].id);
    }
    return ids;
  }

  global.GameStats = {
    EASTER_EGGS: EASTER_EGGS,
    countEasterEggs: countEasterEggs,
    collectedEasterIds: collectedEasterIds,
  };
})(window);
