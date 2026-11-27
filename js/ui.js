'use strict';

/* =========================================================================
   GameUI — modais HTML (nome do jogador e ranking online).

   Mantem o DOM fora da logica do jogo: js/game.js apenas chama
   GameUI.openNameModal / GameUI.openRanking / GameUI.syncMode.
   Nenhum dado do Firestore e inserido via innerHTML: nomes e numeros
   sempre entram por textContent.
   ========================================================================= */

(function (global) {
  var nameModal = null;
  var nameForm = null;
  var nameInput = null;
  var nameError = null;
  var nameCancel = null;

  var rankingModal = null;
  var rankingClose = null;
  var rankingTimesPanel = null;
  var rankingEasterPanel = null;
  var rankingFilters = null;
  var rankingEndings = null;
  var rankingTimesList = null;
  var rankingTimesStatus = null;
  var rankingEasterList = null;
  var rankingEasterStatus = null;
  var rankingTabs = [];
  var rankingFilterButtons = [];
  var rankingEndingButtons = [];

  var lastFocus = null;
  var nameOnConfirm = null;
  var activeTab = 'times';
  var activeDiff = 'facil';
  var activeEnding = 'chalice';
  var rankingRequest = 0;
  var rankingState = 'idle';
  var rankingData = null;
  var bodyMode = null;

  var DIFF_LABEL = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' };

  var MSG_LOADING = 'Carregando ranking...';
  var MSG_EMPTY = 'Nenhuma run registrada ainda';
  var MSG_UNAVAILABLE = 'Ranking indisponível — jogue com internet para enviar sua run';
  var MSG_ERROR = 'Não foi possível carregar o ranking. Tente novamente.';

  /* ----------------------------- utilidades ----------------------------- */

  function isOpen(el) {
    return !!el && el.classList.contains('open');
  }

  function isModalOpen() {
    return isOpen(nameModal) || isOpen(rankingModal);
  }

  function focusables(container) {
    var nodes = container.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), ' +
        'textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    var out = [];
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.offsetWidth || el.offsetHeight || el.getClientRects().length) out.push(el);
    }
    return out;
  }

  /* Mantem o Tab dentro do dialogo aberto. */
  function trapFocus(event, container) {
    if (event.key !== 'Tab') return;
    var items = focusables(container);
    if (!items.length) {
      event.preventDefault();
      return;
    }
    var first = items[0];
    var last = items[items.length - 1];
    var active = document.activeElement;
    var inside = container.contains(active);

    if (event.shiftKey) {
      if (!inside || active === first) {
        event.preventDefault();
        last.focus();
      }
    } else if (!inside || active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function openDialog(el) {
    if (!el) return;
    if (!isModalOpen()) {
      lastFocus = document.activeElement;
    }
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }

  function closeDialog(el) {
    if (!el) return;
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
    if (!isModalOpen()) {
      document.body.classList.remove('modal-open');
      var target = lastFocus;
      lastFocus = null;
      if (target && typeof target.focus === 'function') {
        try {
          target.focus();
        } catch (err) {
          /* elemento removido do DOM */
        }
      }
    }
  }

  /* ---------------------------- modal de nome --------------------------- */

  function openNameModal(options) {
    var opts = options || {};
    if (!nameModal) return;
    if (isOpen(rankingModal)) closeRanking();

    nameOnConfirm = typeof opts.onConfirm === 'function' ? opts.onConfirm : null;
    if (nameError) nameError.textContent = '';
    if (nameInput) {
      nameInput.value = typeof opts.initial === 'string' ? opts.initial : '';
    }

    openDialog(nameModal);
    if (nameInput) {
      try {
        nameInput.focus();
        nameInput.select();
      } catch (err) {
        /* input sem suporte a select */
      }
    }
  }

  function closeNameModal() {
    if (!isOpen(nameModal)) return;
    nameOnConfirm = null;
    closeDialog(nameModal);
  }

  function nameLength(value) {
    if (typeof Array.from === 'function') return Array.from(value).length;
    return value.length;
  }

  function confirmName(event) {
    if (event) event.preventDefault();
    if (!nameInput) return;
    var value = nameInput.value.trim();
    if (!value || nameLength(value) > 16) {
      if (nameError) {
        nameError.textContent = 'Informe de 1 a 16 caracteres.';
      }
      nameInput.focus();
      return;
    }
    var callback = nameOnConfirm;
    closeNameModal();
    if (callback) callback(value);
  }

  /* ------------------------------- ranking ------------------------------ */

  function formatTime(sec) {
    var value = Number(sec);
    if (!isFinite(value) || value < 0) value = 0;
    var hundredths = Math.round(value * 100);
    var minutes = Math.floor(hundredths / 6000);
    var seconds = Math.floor((hundredths % 6000) / 100);
    var cents = hundredths % 100;
    var pad = function (n) {
      return (n < 10 ? '0' : '') + n;
    };
    return minutes + ':' + pad(seconds) + '.' + pad(cents);
  }

  function diffLabel(key) {
    return DIFF_LABEL[key] || String(key || '');
  }

  function clearList(list) {
    if (!list) return;
    while (list.firstChild) list.removeChild(list.firstChild);
  }

  function setStatus(el, message, isError) {
    if (!el) return;
    el.textContent = message || '';
    el.classList.toggle('ranking-status--error', !!isError);
  }

  function makeRow(cells, extraClass) {
    var li = document.createElement('li');
    li.className = 'ranking-row' + (extraClass ? ' ' + extraClass : '');
    for (var i = 0; i < cells.length; i++) {
      var span = document.createElement('span');
      span.className = 'ranking-cell ' + cells[i].cls;
      span.textContent = cells[i].text;
      li.appendChild(span);
    }
    return li;
  }

  function emptyTimes() {
    var groups = rankingData && rankingData.times ? rankingData.times : null;
    var byEnding = groups && groups[activeEnding] ? groups[activeEnding] : null;
    var list = byEnding && Array.isArray(byEnding[activeDiff]) ? byEnding[activeDiff] : [];
    return list;
  }

  function emptyTimesData() {
    return {
      chalice: { facil: [], medio: [], dificil: [] },
      wedding: { facil: [], medio: [], dificil: [] },
      shadow: { facil: [], medio: [], dificil: [] },
      lito: { facil: [], medio: [], dificil: [] },
    };
  }

  function renderTimes() {
    if (!rankingTimesList) return;
    clearList(rankingTimesList);

    if (rankingState === 'loading') {
      setStatus(rankingTimesStatus, MSG_LOADING, false);
      return;
    }
    if (rankingState === 'unavailable') {
      setStatus(rankingTimesStatus, MSG_UNAVAILABLE, false);
      return;
    }
    if (rankingState === 'error') {
      setStatus(rankingTimesStatus, MSG_ERROR, true);
      return;
    }

    var runs = emptyTimes();
    if (!runs.length) {
      setStatus(rankingTimesStatus, MSG_EMPTY, false);
      return;
    }

    setStatus(rankingTimesStatus, '', false);
    for (var i = 0; i < runs.length; i++) {
      var run = runs[i] || {};
      rankingTimesList.appendChild(
        makeRow([
          { text: String(i + 1), cls: 'ranking-cell--num' },
          { text: String(run.name || 'Anônimo'), cls: 'ranking-cell--name' },
          { text: formatTime(run.time), cls: 'ranking-cell--time' },
          { text: diffLabel(run.difficulty), cls: 'ranking-cell--dim' },
          { text: String(run.easterEggs || 0), cls: 'ranking-cell--num' },
        ])
      );
    }
  }

  function renderEaster() {
    if (!rankingEasterList) return;
    clearList(rankingEasterList);

    if (rankingState === 'loading') {
      setStatus(rankingEasterStatus, MSG_LOADING, false);
      return;
    }
    if (rankingState === 'unavailable') {
      setStatus(rankingEasterStatus, MSG_UNAVAILABLE, false);
      return;
    }
    if (rankingState === 'error') {
      setStatus(rankingEasterStatus, MSG_ERROR, true);
      return;
    }

    var runs = rankingData && Array.isArray(rankingData.topEaster) ? rankingData.topEaster : [];
    if (!runs.length) {
      setStatus(rankingEasterStatus, MSG_EMPTY, false);
      return;
    }

    setStatus(rankingEasterStatus, '', false);
    for (var i = 0; i < runs.length; i++) {
      var run = runs[i] || {};
      rankingEasterList.appendChild(
        makeRow(
          [
            { text: String(i + 1), cls: 'ranking-cell--num' },
            { text: String(run.name || 'Anônimo'), cls: 'ranking-cell--name' },
            { text: String(run.easterEggs || 0), cls: 'ranking-cell--num' },
            { text: diffLabel(run.difficulty), cls: 'ranking-cell--dim' },
            { text: formatTime(run.time), cls: 'ranking-cell--time' },
          ],
          'ranking-row--easter'
        )
      );
    }
  }

  function renderRanking() {
    renderTimes();
    renderEaster();
  }

  function setTab(tab) {
    activeTab = tab === 'easter' ? 'easter' : 'times';
    for (var i = 0; i < rankingTabs.length; i++) {
      var btn = rankingTabs[i];
      var selected = btn.getAttribute('data-tab') === activeTab;
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      btn.classList.toggle('active', selected);
    }
    if (rankingTimesPanel) rankingTimesPanel.hidden = activeTab !== 'times';
    if (rankingEasterPanel) rankingEasterPanel.hidden = activeTab !== 'easter';
    if (rankingFilters) rankingFilters.hidden = activeTab !== 'times';
    if (rankingEndings) rankingEndings.hidden = activeTab !== 'times';
    renderRanking();
  }

  function setEnding(ending) {
    if (ending !== 'wedding' && ending !== 'shadow' && ending !== 'lito' && ending !== 'chalice') ending = 'chalice';
    activeEnding = ending;
    for (var i = 0; i < rankingEndingButtons.length; i++) {
      var btn = rankingEndingButtons[i];
      btn.setAttribute(
        'aria-pressed',
        btn.getAttribute('data-ending') === ending ? 'true' : 'false'
      );
    }
    renderTimes();
  }

  function setDiff(diff) {
    if (!DIFF_LABEL[diff]) return;
    activeDiff = diff;
    for (var i = 0; i < rankingFilterButtons.length; i++) {
      var btn = rankingFilterButtons[i];
      btn.setAttribute(
        'aria-pressed',
        btn.getAttribute('data-diff') === diff ? 'true' : 'false'
      );
    }
    renderTimes();
  }

  function loadRanking() {
    var request = ++rankingRequest;
    rankingData = null;
    rankingState = 'loading';
    renderRanking();

    var db = global.GameDB;
    var available = false;
    try {
      available = !!db && typeof db.getBestTimes === 'function' &&
        typeof db.getTopEaster === 'function' && db.available();
    } catch (err) {
      available = false;
    }

    if (!available) {
      rankingState = 'unavailable';
      renderRanking();
      return;
    }

    var safe = function (promise, fallback) {
      return promise.catch(function () {
        return fallback;
      });
    };

    // Firestore offline pode demorar para desistir; nao deixa o painel
    // preso em "Carregando" para sempre.
    var timeoutId = window.setTimeout(function () {
      if (request !== rankingRequest || rankingState !== 'loading') return;
      rankingState = 'error';
      renderRanking();
    }, 8000);

    Promise.all([
      safe(db.getBestTimes(10), emptyTimesData()),
      safe(db.getTopEaster(10), []),
    ]).then(
      function (results) {
        window.clearTimeout(timeoutId);
        if (request !== rankingRequest) return;
        var times = results[0] || emptyTimesData();
        var top = results[1] || [];
        rankingData = { times: times, topEaster: top };

        var total = 0;
        var endings = ['chalice', 'wedding', 'shadow', 'lito'];
        for (var e = 0; e < endings.length; e++) {
          var group = times[endings[e]];
          if (!group) continue;
          total += Array.isArray(group.facil) ? group.facil.length : 0;
          total += Array.isArray(group.medio) ? group.medio.length : 0;
          total += Array.isArray(group.dificil) ? group.dificil.length : 0;
        }
        total += Array.isArray(top) ? top.length : 0;

        if (total === 0 && db.lastError) {
          rankingState = 'error';
        } else {
          rankingState = 'ready';
        }
        renderRanking();
      },
      function () {
        window.clearTimeout(timeoutId);
        if (request !== rankingRequest) return;
        rankingState = 'error';
        renderRanking();
      }
    );
  }

  function openRanking() {
    if (!rankingModal) return;
    if (isOpen(nameModal)) return;

    if (isOpen(rankingModal)) {
      if (rankingClose) rankingClose.focus();
      return;
    }

    openDialog(rankingModal);
    setTab(activeTab);
    loadRanking();
    if (rankingClose) rankingClose.focus();
  }

  function closeRanking() {
    if (!isOpen(rankingModal)) return;
    rankingRequest += 1;
    rankingState = 'idle';
    closeDialog(rankingModal);
  }

  /* --------------------------- modo do body ----------------------------- */

  /* Aplica body.mode-title / mode-win / mode-gameover a partir do estado
     do jogo; o loop chama a cada frame, aqui so troca quando muda. */
  function syncMode(mode, hidden) {
    var next = '';
    if (!hidden) {
      if (mode === 'title') next = 'mode-title';
      else if (mode === 'win') next = 'mode-win';
      else if (mode === 'gameover') next = 'mode-gameover';
    }
    if (next === bodyMode) return;
    bodyMode = next;
    document.body.classList.remove('mode-title', 'mode-win', 'mode-gameover');
    if (next) document.body.classList.add(next);
  }

  /* ------------------------------- setup -------------------------------- */

  function init() {
    nameModal = document.getElementById('name-modal');
    nameForm = document.getElementById('name-form');
    nameInput = document.getElementById('name-input');
    nameError = document.getElementById('name-error');
    nameCancel = document.getElementById('name-cancel');

    rankingModal = document.getElementById('ranking-modal');
    rankingClose = document.getElementById('ranking-close');
    rankingTimesPanel = document.getElementById('ranking-times');
    rankingEasterPanel = document.getElementById('ranking-easter');
    rankingFilters = document.getElementById('ranking-filters');
    rankingEndings = document.getElementById('ranking-endings');
    rankingTimesList = document.getElementById('ranking-times-list');
    rankingTimesStatus = document.getElementById('ranking-times-status');
    rankingEasterList = document.getElementById('ranking-easter-list');
    rankingEasterStatus = document.getElementById('ranking-easter-status');

    var tabNodes = document.querySelectorAll('#ranking-modal .ranking-tab');
    rankingTabs = Array.prototype.slice.call(tabNodes);
    var filterNodes = document.querySelectorAll('#ranking-filters button');
    rankingFilterButtons = Array.prototype.slice.call(filterNodes);
    var endingNodes = document.querySelectorAll('#ranking-endings button');
    rankingEndingButtons = Array.prototype.slice.call(endingNodes);

    if (nameForm) {
      nameForm.addEventListener('submit', function (event) {
        confirmName(event);
      });
    }

    if (nameCancel) {
      nameCancel.addEventListener('click', function () {
        closeNameModal();
      });
    }

    if (nameModal) {
      nameModal.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          closeNameModal();
          return;
        }
        trapFocus(event, nameModal);
      });
      nameModal.addEventListener('pointerdown', function (event) {
        if (event.target === nameModal) closeNameModal();
      });
    }

    if (nameInput) {
      nameInput.addEventListener('input', function () {
        if (nameError && nameError.textContent) nameError.textContent = '';
      });
    }

    if (rankingClose) {
      rankingClose.addEventListener('click', function () {
        closeRanking();
      });
    }

    if (rankingModal) {
      rankingModal.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          closeRanking();
          return;
        }
        trapFocus(event, rankingModal);
      });
      rankingModal.addEventListener('pointerdown', function (event) {
        if (event.target === rankingModal) closeRanking();
      });
    }

    for (var i = 0; i < rankingTabs.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          setTab(btn.getAttribute('data-tab'));
        });
      })(rankingTabs[i]);
    }

    for (var j = 0; j < rankingFilterButtons.length; j++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          setDiff(btn.getAttribute('data-diff'));
        });
      })(rankingFilterButtons[j]);
    }

    for (var k = 0; k < rankingEndingButtons.length; k++) {
      (function (btn) {
        btn.addEventListener('click', function () {
          setEnding(btn.getAttribute('data-ending'));
        });
      })(rankingEndingButtons[k]);
    }

    var rankBtn = document.getElementById('ranking-btn');
    if (rankBtn) {
      rankBtn.addEventListener('click', function () {
        openRanking();
      });
    }
  }

  global.GameUI = {
    init: init,
    openNameModal: openNameModal,
    closeNameModal: closeNameModal,
    openRanking: openRanking,
    closeRanking: closeRanking,
    syncMode: syncMode,
    isModalOpen: isModalOpen,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
