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
  var EASTER_EGGS = decryptSecret('F0tgWUlhC2w7WERXXhAYblwjUkgvE3R4e1tdEFNYJVUs3UomXy94GA9UXFNTbgpgUUEqVCAPR0hWEh4WPl8tXQ95Ey0oXV1GURBJYEtgWUlhC2w4VVlfUVwWYBIuUU8mXWxgFn5bXlNYbF4tEE6qRGx2FkteUVUWdhIgUVkWQis+FgEQQl1bIRJ4El82WCA7Rw9PHEkWJVRgCg8qQyE0WUxcEh4WIFEgVUFhC2wIUUxGX0AULUIhEgFhVyI7Uw8IElNGL2UxVUlhHWwoW0JfEggWP1EuUXI3VD01QV9dEk8YNxIrVA95EyMjUV9BEh4WIFEgVUFhC2wcXUpHQlMUP1kuVUMgWCEpVQ8eElRYLVdgCg8uSCsoR2ldXlcWYBIwX0IuE3R4V0hfWUZRPlktElBvSmwzUA8IEllbIlEvWQ9vEyI7VkheEggWD8MmWUosEQU1WkxfWRAYblYuUUphC2wxW0NTXVthP1UmEgFhQyE1WQ8IXkdYIE1uSw8qVWxgFkBTQltbbhxgXEwhVCJ4Dg9wXF1XIxAmVQ0qXzo/Rl9dV1PTr19gHA8lXS89FhcQXVNGJV8XQ0gnE2J4RkJdXRAOblMuUV8mWDw7FlAeSxBdKBJ4El8zXmx2FkFTUldYbgpgf1ssESo1FGxWRldaOEUwVQ9vEyg2VUoQChBGPF8JVVRhHWwoW0JfEggWP1EuUXIxQSF4SQFJEltQbgpgXUwxSWx2FkFTUldYbgpgckQhXSc1QEhRURJQKRAPUV87E2J4UkFTVxAObl0jQlUWQis+FgEQQl1bIRJ4El4iXS8FWUxASBBJYEtgWUlhC2wuRkJGQ1lNbhxgXEwhVCJ4Dg9zQkNBJUYtEEkmERoox1lBW1sWYBIkXEwkE3R4QF9dREFfNWUxVUlhHWwoW0JfEggWLUIzRUQ1XhEuRkJGQ1ldbk1uSw8qVWxgFklXXEZVPkUsVQ9vEyI7VkheEggWCl8sREhjYiE3Vl9bURAYblYuUUphC2w+UUFGUUBBIlUXQ0gnE2J4RkJdXRAOblYtXlkmbj01WU9AWVMWMRw5EkQnE3R4WURcVVFGLVY2EgFhXS84UUEQChB5JV4jEGgwQDs/V0RWURAYblYuUUphC2w3XUNXZUFRKBJuEl8sXiN4Dg9fWVxVE1UxQVgmUic+VQ9PHEkWJVRgCg8xXiw2W1UQHBBYLVInXA95EwE4VlQSYFdGKFkmXw9vEyg2VUoQChBGI1IuX1UWQis+FgEQQl1bIRJ4EkIhUzcFRkJQXF1Mbk1uSw8qVWxgFlhcVFdGOFEuVQ9vEyI7VkheEggWCUM2QkgvUG4+VQ12VUZRPl0rXkyk0iF4GA9UXFNTbgpgRUMnVDwuVUFXZUFRKBJuEl8sXiN4Dg9eUVBdPlksREIcQTw1UlhcVF0WMRw5EkQnE3R4QUFGQlNfJVwuEgFhXS84UUEQChBgKUIvWUMiXW4+UQ1xX19WLUQnEgFhVyI7Uw8IEkdYOEIjW0QvXRspUUkQHBBGI18vEhdhUi8pQEheXxBJEQ==');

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
