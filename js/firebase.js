'use strict';

/* =========================================================================
   GameDB — persistência opcional das runs vitoriosas no Firestore.

   - SDK compat carregado por <script defer> no index.html (sem módulos).
   - Inicialização preguiçosa e idempotente.
   - Offline, file:// ou CDN bloqueado: as funções nunca lançam; leituras
     resolvem com arrays vazios e gravações com { ok: false, error }.
   - Nenhuma credencial é impressa em log.
   ========================================================================= */

(function (root) {
  var RUNS_COLLECTION = 'runs';
  var VALID_DIFFICULTIES = ['facil', 'medio', 'dificil'];
  var VALID_ENDINGS = ['chalice', 'wedding', 'shadow', 'lito'];
  var MAX_EASTER_EGGS = 14;
  var MAX_NAME_LENGTH = 16;

  var app = null;
  var db = null;

  /* ----------------------------- utilidades ----------------------------- */

  function cleanText(value) {
    if (typeof value !== 'string') return '';
    // Remove caracteres de controle (inclui quebras de linha e NUL).
    return value.replace(/[\u0000-\u001f\u007f]/g, '').trim();
  }

  function truncateChars(value, max) {
    var chars = Array.from(value);
    if (chars.length <= max) return value;
    return chars.slice(0, max).join('');
  }

  function clampLimit(value, fallback, max) {
    var n = Math.floor(Number(value));
    if (!isFinite(n) || n <= 0) n = fallback;
    return Math.max(1, Math.min(max, n));
  }

  function describeError(err) {
    if (!err) return 'Erro desconhecido no Firestore.';
    if (typeof err === 'string') return err;
    if (err.code && err.message) return err.code + ': ' + err.message;
    return err.message || 'Falha ao acessar o Firestore.';
  }

  function normalizeLimit(value, fallback, max) {
    return clampLimit(value, fallback, max);
  }

  /* Normaliza ids para uma lista curta de strings únicas. */
  function normalizeEasterIds(value) {
    if (!Array.isArray(value)) return [];
    var ids = [];
    var seen = Object.create(null);
    for (var i = 0; i < value.length && ids.length < MAX_EASTER_EGGS; i++) {
      var id = cleanText(value[i]);
      if (!id || seen[id]) continue;
      seen[id] = true;
      ids.push(id);
    }
    return ids;
  }

  /* Valida e converte a entrada. O final (`ending`) é opcional nos documentos
     antigos e cai em 'chalice'. Retorna { run } ou { error }. */
  function normalizeRun(input) {
    var data = input || {};

    var name = truncateChars(cleanText(data.name), MAX_NAME_LENGTH);
    if (!name) return { error: 'Nome inválido: informe de 1 a 16 caracteres.' };

    var time = Number(data.time);
    if (!isFinite(time) || time < 0) {
      return { error: 'Tempo inválido: use um número de segundos maior ou igual a zero.' };
    }

    var difficulty = data.difficulty;
    if (VALID_DIFFICULTIES.indexOf(difficulty) === -1) {
      return { error: 'Dificuldade inválida. Use facil, medio ou dificil.' };
    }

    var easterEggs = Number(data.easterEggs);
    if (!isFinite(easterEggs) || Math.floor(easterEggs) !== easterEggs ||
        easterEggs < 0 || easterEggs > MAX_EASTER_EGGS) {
      return { error: 'Easter eggs inválidos: informe um inteiro entre 0 e 14.' };
    }

    // Final ausente/inválido (documentos antigos) cai no Cálice.
    var ending = VALID_ENDINGS.indexOf(data.ending) === -1 ? 'chalice' : data.ending;

    return {
      run: {
        name: name,
        time: Math.round(time * 100) / 100,
        difficulty: difficulty,
        ending: ending,
        easterEggs: easterEggs,
        easterIds: normalizeEasterIds(data.easterIds),
      },
    };
  }

  /* Converte um documento do Firestore para o formato público Run. */
  function toRun(id, data) {
    var source = data || {};
    var createdAt = source.createdAt;
    if (createdAt && typeof createdAt.toDate === 'function') {
      createdAt = createdAt.toDate();
    }
    return {
      id: id,
      name: typeof source.name === 'string' ? source.name : '',
      time: typeof source.time === 'number' ? source.time : 0,
      difficulty: source.difficulty,
      ending: VALID_ENDINGS.indexOf(source.ending) === -1 ? 'chalice' : source.ending,
      easterEggs: typeof source.easterEggs === 'number' ? source.easterEggs : 0,
      easterIds: Array.isArray(source.easterIds) ? source.easterIds.slice() : [],
      createdAt: createdAt || null,
    };
  }

  /* -------------------------- inicialização ----------------------------- */

  function getFirebase() {
    if (!root) return null;
    var fb = root.firebase;
    if (!fb || typeof fb.initializeApp !== 'function' || typeof fb.firestore !== 'function') {
      return null;
    }
    return fb;
  }

  /* Idempotente: cria o app e o Firestore uma única vez por página. */
  function init() {
    if (db) return db;

    var fb = getFirebase();
    if (!fb) return null;

    var config = root.FIREBASE_CONFIG;
    if (!config || !config.projectId) return null;

    try {
      if (fb.apps && fb.apps.length > 0) {
        app = fb.apps[0];
      } else {
        app = fb.initializeApp(config);
      }
      db = fb.firestore(app);
      return db;
    } catch (err) {
      app = null;
      db = null;
      GameDB.lastError = describeError(err);
      return null;
    }
  }

  /* ------------------------------- API ---------------------------------- */

  var GameDB = {
    RUNS_COLLECTION: RUNS_COLLECTION,
    lastError: null,

    /* O SDK compat carregou e o Firestore foi inicializado? */
    available: function available() {
      return !!init();
    },

    /* Grava uma run vitoriosa. Nunca lança. */
    saveRun: async function saveRun(input) {
      GameDB.lastError = null;
      try {
        var normalized = normalizeRun(input);
        if (normalized.error) {
          GameDB.lastError = normalized.error;
          return { ok: false, error: normalized.error };
        }

        var store = init();
        if (!store) {
          var unavailable = 'Firestore indisponível (SDK não carregado ou offline).';
          GameDB.lastError = unavailable;
          return { ok: false, error: unavailable };
        }

        var fb = getFirebase();
        var createdAt = fb && fb.firestore && fb.firestore.FieldValue
          ? fb.firestore.FieldValue.serverTimestamp()
          : new Date();

        await store.collection(RUNS_COLLECTION).add({
          name: normalized.run.name,
          time: normalized.run.time,
          difficulty: normalized.run.difficulty,
          ending: normalized.run.ending,
          easterEggs: normalized.run.easterEggs,
          easterIds: normalized.run.easterIds,
          createdAt: createdAt,
        });

        return { ok: true };
      } catch (err) {
        var message = describeError(err);
        GameDB.lastError = message;
        return { ok: false, error: message };
      }
    },

    /* Top N por final e por dificuldade, ordenado por tempo ascendente.
       Retorna { chalice: { facil, medio, dificil }, wedding: { facil, medio, dificil },
                  shadow: { facil, medio, dificil }, lito: { facil, medio, dificil } }.
       Usa apenas orderBy('time') — sem índice composto — e agrupa no cliente.
       Em erro resolve com a mesma estrutura de listas vazias. */
    getBestTimes: async function getBestTimes(limitPerDifficulty) {
      GameDB.lastError = null;
      var perDifficulty = normalizeLimit(limitPerDifficulty, 10, 100);
      var empty = {
        chalice: { facil: [], medio: [], dificil: [] },
        wedding: { facil: [], medio: [], dificil: [] },
        shadow: { facil: [], medio: [], dificil: [] },
        lito: { facil: [], medio: [], dificil: [] },
      };

      try {
        var store = init();
        if (!store) {
          GameDB.lastError = 'Firestore indisponível (SDK não carregado ou offline).';
          return empty;
        }

        // Janela global maior: até N por final e por dificuldade (8 grupos).
        var fetchLimit = Math.max(perDifficulty * 20, 400);
        var snapshot = await store
          .collection(RUNS_COLLECTION)
          .orderBy('time', 'asc')
          .limit(fetchLimit)
          .get();

        var groups = {
          chalice: { facil: [], medio: [], dificil: [] },
          wedding: { facil: [], medio: [], dificil: [] },
          shadow: { facil: [], medio: [], dificil: [] },
          lito: { facil: [], medio: [], dificil: [] },
        };
        snapshot.forEach(function (doc) {
          var run = toRun(doc.id, doc.data());
          var ending = VALID_ENDINGS.indexOf(run.ending) === -1 ? 'chalice' : run.ending;
          if (groups[ending] && groups[ending][run.difficulty]) {
            groups[ending][run.difficulty].push(run);
          }
        });

        VALID_ENDINGS.forEach(function (endingKey) {
          VALID_DIFFICULTIES.forEach(function (key) {
            var list = groups[endingKey][key];
            list.sort(function (a, b) { return a.time - b.time; });
            groups[endingKey][key] = list.slice(0, perDifficulty);
          });
        });

        return groups;
      } catch (err) {
        GameDB.lastError = describeError(err);
        return empty;
      }
    },

    /* Top N geral por quantidade de easter eggs. Em erro resolve com []. */
    getTopEaster: async function getTopEaster(limit) {
      GameDB.lastError = null;
      var max = normalizeLimit(limit, 10, 100);

      try {
        var store = init();
        if (!store) {
          GameDB.lastError = 'Firestore indisponível (SDK não carregado ou offline).';
          return [];
        }

        var snapshot = await store
          .collection(RUNS_COLLECTION)
          .orderBy('easterEggs', 'desc')
          .limit(max)
          .get();

        var runs = [];
        snapshot.forEach(function (doc) {
          runs.push(toRun(doc.id, doc.data()));
        });
        return runs;
      } catch (err) {
        GameDB.lastError = describeError(err);
        return [];
      }
    },
  };

  root.GameDB = GameDB;
})(window);
