'use strict';

/* =========================================================================
   GameStats — contador de easter eggs descobertos em uma jornada.

   Mapeia os flags de `freshEasterFlags()` (js/game.js) para descobertas
   exibíveis. Usado pelo ranking online e pela tela de vitória.
   Não altera o estado do jogo: apenas lê `state.easter`.

   Cada segredo também declara a sala onde mora. Entrar na sala já conta a
   descoberta (`state.easter.seenRooms`), sem exigir a interação.
   ========================================================================= */

(function (global) {
  var EASTER_EGGS = [
    { id: 'alien', label: 'Ovo alienígena', flag: 'alienUsed', room: 'cripta' },
    { id: 'batman', label: 'Sinal no céu', flag: 'batUsed', room: 'ruinas' },
    { id: 'ironman', label: 'Reator arc', flag: 'arcUsed', room: 'sala_tesouro' },
    { id: 'myers', label: 'Figura silenciosa', flag: 'myersDone', room: 'cemiterio' },
    { id: 'konami', label: 'Código Konami', flag: 'konamiUsed', room: null },
    { id: 'mario', label: 'Bloco de interrogação', flag: 'marioUsed', room: 'clareira' },
    { id: 'rpo', label: 'Ovo do Adventure', flag: 'rpoKey', room: 'sala_rpo' },
    { id: 'marx', label: 'Biblioteca de Marx', flag: 'marxUsed', room: 'sala_marx' },
    { id: 'trotsky', label: 'Arquivo de Trótski', flag: 'trotskyUsed', room: 'arquivo_trotski' },
    { id: 'deltarune', label: 'Fonte Sombria', flag: 'deltaruneUsed', room: 'fonte_sombria' },
    { id: 'minecraft', label: 'Mina Esquecida', flag: 'mineUsed', room: 'mina_esquecida' },
    { id: 'roblox', label: 'Obby Perdido', flag: 'robloxUsed', room: 'obby_roblox' },
    { id: 'undertale', label: 'Estrela da Determinação', flag: 'undertaleUsed', room: 'labirinto_profundo' },
    { id: 'ultrakill', label: 'Terminal de Combate', flag: 'ultrakillUsed', room: 'castelo' },
  ];

  /* Lê o objeto de flags com tolerância a estado ausente/incompleto. */
  function easterFlags(state) {
    return state && state.easter ? state.easter : null;
  }

  /* Descoberta = interagiu com o segredo OU já entrou na sala dele. */
  function isFound(flags, egg) {
    if (flags[egg.flag] === true) return true;
    return !!(egg.room && flags.seenRooms && flags.seenRooms[egg.room] === true);
  }

  /* Quantidade de descobertas marcadas. */
  function countEasterEggs(state) {
    var flags = easterFlags(state);
    if (!flags) return 0;
    var total = 0;
    for (var i = 0; i < EASTER_EGGS.length; i++) {
      if (isFound(flags, EASTER_EGGS[i])) total += 1;
    }
    return total;
  }

  /* Ids das descobertas na mesma ordem declarativa de EASTER_EGGS. */
  function collectedEasterIds(state) {
    var flags = easterFlags(state);
    if (!flags) return [];
    var ids = [];
    for (var i = 0; i < EASTER_EGGS.length; i++) {
      if (isFound(flags, EASTER_EGGS[i])) ids.push(EASTER_EGGS[i].id);
    }
    return ids;
  }

  global.GameStats = {
    EASTER_EGGS: EASTER_EGGS,
    countEasterEggs: countEasterEggs,
    collectedEasterIds: collectedEasterIds,
  };
})(window);
