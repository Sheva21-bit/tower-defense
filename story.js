/*
 * story.js — Self-contained Story Mode campaign & visual-novel dialogue viewer
 * for The Sundered Crown.
 *
 * Exposes window.TDStory.
 * Requires story_data.js (window.STORY_DATA) and story.css (.tds-* classes).
 * Does not modify game.js, menu.js, or config.js directly; integrates via hooks:
 *   - TDStory.onStartBattle(fn)
 *   - TDStory.recordBattleResult({ chapterId, victory })
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'td.story.progress';
  const TYPE_MS = 20;
  const AUTO_DELAY_MS = 2600;

  function getData() {
    return window.STORY_DATA || {
      title: 'The Sundered Crown',
      subtitle: 'Story Mode',
      factions: {},
      characters: [],
      characterMap: {},
      chapters: [],
      chapterMap: {},
    };
  }

  // ---- Safe localStorage persistence ----
  function defaultProgress() {
    return {
      completed: [],
      seenScenes: [],
      lastChapterId: null,
      instantText: false,
      unlockAll: false,
    };
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultProgress();
      const parsed = JSON.parse(raw);
      return {
        completed: Array.isArray(parsed.completed) ? parsed.completed : [],
        seenScenes: Array.isArray(parsed.seenScenes) ? parsed.seenScenes : [],
        lastChapterId: typeof parsed.lastChapterId === 'string' ? parsed.lastChapterId : null,
        instantText: !!parsed.instantText,
        unlockAll: !!parsed.unlockAll,
      };
    } catch (e) {
      return defaultProgress();
    }
  }

  function saveProgress(p) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    } catch (e) {
      /* storage unavailable: keep in memory */
    }
  }

  let progress = loadProgress();
  let activeBattle = null; // { chapterId, title, side, enemy, mode }
  const startBattleHandlers = [];

  // ---- DOM helper (textContent only, no innerHTML) ----
  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'on') {
        for (const [ev, fn] of Object.entries(v)) n.addEventListener(ev, fn);
      } else if (k === 'style') {
        Object.assign(n.style, v);
      } else {
        n.setAttribute(k, v === true ? '' : String(v));
      }
    }
    for (const kid of kids.flat()) {
      if (kid != null) n.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return n;
  }

  function portraitImg(src, cls, altText) {
    const img = el('img', { src, class: cls, alt: altText || '', draggable: 'false' });
    img.addEventListener('error', () => {
      img.classList.add('tds-img-err');
    }, { once: true });
    return img;
  }

  // ---- Progression helpers ----
  function isCompleted(chapterId) {
    return progress.completed.includes(chapterId);
  }

  function isUnlocked(chapter) {
    if (progress.unlockAll) return true;
    const chapters = getData().chapters;
    const idx = chapters.findIndex((c) => c.id === chapter.id);
    if (idx <= 0) return true;
    return isCompleted(chapters[idx - 1].id);
  }

  function markSceneSeen(chapterId, phase) {
    const key = chapterId + ':' + phase;
    if (!progress.seenScenes.includes(key)) {
      progress.seenScenes.push(key);
      saveProgress(progress);
    }
  }

  function factionAccent(factionId) {
    const f = getData().factions[factionId];
    return (f && f.colors && f.colors[0]) || '#4a5580';
  }

  function factionName(factionId) {
    const f = getData().factions[factionId];
    return (f && f.name) || factionId;
  }

  // ---- Root overlay state ----
  let root = null;
  let view = 'chapters'; // 'chapters' | 'dialogue'
  let onCloseCallback = null;
  let confirmReset = false;
  let dlg = null;

  function ensureRoot() {
    if (root) return root;
    root = el('div', {
      id: 'td-story',
      class: 'tds-root',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': 'Story Mode',
      hidden: true,
    });
    document.body.append(root);
    document.addEventListener('keydown', onKeyDown, true);
    return root;
  }

  function isOpen() {
    return !!(root && !root.hidden);
  }

  function stopTimers() {
    if (!dlg) return;
    if (dlg.typingTimer) { clearInterval(dlg.typingTimer); dlg.typingTimer = null; }
    if (dlg.autoTimer) { clearTimeout(dlg.autoTimer); dlg.autoTimer = null; }
  }

  // ---- Chapter Select View ----
  function renderChapters() {
    stopTimers();
    dlg = null;
    view = 'chapters';

    const data = getData();
    const clearedCount = data.chapters.filter((c) => isCompleted(c.id)).length;
    const totalCount = data.chapters.length;

    const header = el('header', { class: 'tds-header' },
      el('div', { class: 'tds-title-group' },
        el('span', { class: 'tds-eyebrow' }, data.subtitle || 'Act I · Campaign'),
        el('h2', { class: 'tds-title' }, 'Story Mode'),
        el('span', { class: 'tds-progress-pill' }, clearedCount + ' / ' + totalCount + ' Chapters Cleared')
      ),
      el('div', { class: 'tds-header-actions' },
        window.TDGallery && typeof window.TDGallery.open === 'function'
          ? el('button', {
              type: 'button',
              class: 'tds-btn tds-btn-ghost',
              on: { click: () => { window.TDGallery.open({ tab: 'lore' }); } },
            }, 'Gallery')
          : null,
        el('button', {
          type: 'button',
          class: 'tds-btn tds-btn-ghost' + (progress.unlockAll ? ' is-active' : ''),
          title: 'Toggle free access to all chapters for previewing',
          on: {
            click: () => {
              progress.unlockAll = !progress.unlockAll;
              saveProgress(progress);
              renderChapters();
            },
          },
        }, progress.unlockAll ? 'Free Select: ON' : 'Free Select: OFF'),
        confirmReset
          ? el('button', {
              type: 'button',
              class: 'tds-btn tds-btn-danger',
              on: {
                click: () => {
                  resetProgress();
                  confirmReset = false;
                  renderChapters();
                },
              },
            }, 'Confirm Reset?')
          : el('button', {
              type: 'button',
              class: 'tds-btn tds-btn-ghost',
              on: {
                click: () => {
                  confirmReset = true;
                  renderChapters();
                  setTimeout(() => {
                    if (confirmReset && isOpen() && view === 'chapters') {
                      confirmReset = false;
                      renderChapters();
                    }
                  }, 4000);
                },
              },
            }, 'Reset'),
        el('button', {
          type: 'button',
          class: 'tds-btn tds-btn-close',
          'aria-label': 'Close Story Mode',
          on: { click: () => close() },
        }, 'Back')
      )
    );

    const grid = el('div', { class: 'tds-chapter-list', role: 'list' });

    for (const ch of data.chapters) {
      const cleared = isCompleted(ch.id);
      const unlocked = isUnlocked(ch);
      const isLast = progress.lastChapterId === ch.id;
      const accent = factionAccent(ch.side);

      const castRow = el('div', { class: 'tds-cast' });
      for (const cid of (ch.featured || []).slice(0, 4)) {
        const c = data.characterMap[cid];
        if (!c) continue;
        castRow.append(
          el('span', { class: 'tds-cast-chip', title: c.name },
            portraitImg(c.portrait, 'tds-cast-face', c.name)
          )
        );
      }

      const statusText = cleared ? 'Cleared' : (unlocked ? (isLast ? 'Continue' : 'Available') : 'Locked');
      const statusCls = cleared ? 'is-cleared' : (unlocked ? 'is-open' : 'is-locked');

      const actions = el('div', { class: 'tds-card-actions' });
      if (unlocked) {
        actions.append(
          el('button', {
            type: 'button',
            class: 'tds-btn tds-btn-primary',
            on: { click: () => startChapter(ch.id) },
          }, cleared ? 'Replay Chapter' : 'Play Chapter')
        );
        actions.append(
          el('button', {
            type: 'button',
            class: 'tds-btn tds-btn-ghost',
            on: {
              click: () => openScene(ch.id, 'intro', {
                replayOnly: true,
                onDone: () => renderChapters(),
              }),
            },
          }, 'Intro')
        );
        if (cleared || progress.seenScenes.includes(ch.id + ':outro') || progress.unlockAll) {
          actions.append(
            el('button', {
              type: 'button',
              class: 'tds-btn tds-btn-ghost',
              on: {
                click: () => openScene(ch.id, 'outro', {
                  replayOnly: true,
                  onDone: () => renderChapters(),
                }),
              },
            }, 'Outro')
          );
        }
      } else {
        actions.append(
          el('span', { class: 'tds-lock-note' }, 'Clear the previous chapter or toggle Free Select to unlock.')
        );
      }

      const card = el('article', {
        class: 'tds-chapter-card ' + statusCls + (isLast ? ' is-last' : ''),
        role: 'listitem',
        style: { '--tds-accent': accent },
      },
        el('div', { class: 'tds-card-top' },
          el('span', { class: 'tds-ch-num' }, 'Chapter ' + ch.number),
          el('span', { class: 'tds-badge tds-badge-side', style: { '--tds-accent': accent } },
            factionName(ch.side) + ' vs ' + factionName(ch.enemy)
          ),
          el('span', { class: 'tds-badge tds-badge-mode ' + (ch.mode === 'siege' ? 'is-siege' : '') },
            ch.mode === 'siege' ? 'Siege Mode' : 'Standard'
          ),
          el('span', { class: 'tds-status ' + statusCls }, statusText)
        ),
        el('h3', { class: 'tds-ch-title' }, ch.title),
        el('p', { class: 'tds-ch-loc' }, ch.location),
        el('p', { class: 'tds-ch-summary' }, ch.summary),
        el('p', { class: 'tds-ch-rivalry' }, ch.rivalryBeat),
        el('div', { class: 'tds-card-foot' }, castRow, actions)
      );

      grid.append(card);
    }

    const shell = el('div', { class: 'tds-shell' },
      header,
      el('div', { class: 'tds-scroll', tabindex: '0' }, grid)
    );

    root.replaceChildren(shell);
  }

  // ---- Visual-Novel Dialogue Viewer ----
  function pickInitialSlots(lines) {
    let left = null;
    let right = null;
    for (const line of lines) {
      if (line.side === 'left' && !left) left = line.speaker;
      if (line.side === 'right' && !right) right = line.speaker;
      if (left && right) break;
    }
    return { left, right };
  }

  function openScene(chapterId, phase, opts) {
    opts = opts || {};
    const data = getData();
    const ch = data.chapterMap[chapterId];
    if (!ch) return false;
    const lines = phase === 'outro' ? ch.outro : ch.intro;
    if (!Array.isArray(lines) || !lines.length) {
      if (typeof opts.onDone === 'function') opts.onDone();
      return false;
    }

    ensureRoot();
    root.hidden = false;
    document.documentElement.classList.add('tds-open');
    stopTimers();

    const slots = pickInitialSlots(lines);
    dlg = {
      chapter: ch,
      phase: phase === 'outro' ? 'outro' : 'intro',
      lines,
      index: 0,
      leftCharId: slots.left,
      rightCharId: slots.right,
      fullText: '',
      shownLen: 0,
      typingTimer: null,
      autoMode: false,
      autoTimer: null,
      onDone: typeof opts.onDone === 'function' ? opts.onDone : null,
      replayOnly: !!opts.replayOnly,
    };

    view = 'dialogue';
    markSceneSeen(ch.id, dlg.phase);
    renderDialogue();
    return true;
  }

  function finishTypewriter() {
    if (!dlg) return false;
    if (dlg.shownLen < dlg.fullText.length) {
      if (dlg.typingTimer) { clearInterval(dlg.typingTimer); dlg.typingTimer = null; }
      dlg.shownLen = dlg.fullText.length;
      const box = root && root.querySelector('.tds-vn-text');
      if (box) box.textContent = dlg.fullText;
      scheduleAutoIfOn();
      return true;
    }
    return false;
  }

  function scheduleAutoIfOn() {
    if (!dlg || !dlg.autoMode) return;
    if (dlg.autoTimer) clearTimeout(dlg.autoTimer);
    dlg.autoTimer = setTimeout(() => {
      if (!dlg || !dlg.autoMode) return;
      if (dlg.index < dlg.lines.length - 1) {
        advanceDialogue();
      } else {
        dlg.autoMode = false;
        const autoBtn = root && root.querySelector('[data-vn-auto]');
        if (autoBtn) {
          autoBtn.classList.remove('is-active');
          autoBtn.textContent = 'Auto: OFF';
        }
      }
    }, AUTO_DELAY_MS);
  }

  function advanceDialogue() {
    if (!dlg) return;
    if (finishTypewriter()) return;
    if (dlg.index < dlg.lines.length - 1) {
      dlg.index += 1;
      renderDialogue();
    } else {
      completeDialogue();
    }
  }

  function prevDialogue() {
    if (!dlg) return;
    stopTimers();
    if (dlg.index > 0) {
      dlg.index -= 1;
      renderDialogue();
    }
  }

  function completeDialogue() {
    if (!dlg) return;
    const finished = dlg;
    stopTimers();
    dlg = null;
    if (typeof finished.onDone === 'function') {
      finished.onDone();
      return;
    }
    if (!finished.replayOnly && finished.phase === 'intro') {
      launchChapterBattle(finished.chapter);
      return;
    }
    renderChapters();
  }

  function renderDialogue() {
    if (!dlg) return;
    stopTimers();

    const data = getData();
    const line = dlg.lines[dlg.index];
    if (line.side === 'left') dlg.leftCharId = line.speaker;
    else dlg.rightCharId = line.speaker;

    const speaker = data.characterMap[line.speaker] || {
      id: line.speaker,
      name: line.speaker,
      faction: 'neutral',
      rank: '',
      role: '',
      portrait: '',
    };
    const leftChar = dlg.leftCharId ? data.characterMap[dlg.leftCharId] : null;
    const rightChar = dlg.rightCharId ? data.characterMap[dlg.rightCharId] : null;
    const accent = factionAccent(speaker.faction);
    const isLastLine = dlg.index === dlg.lines.length - 1;

    const nextLabel = isLastLine
      ? (dlg.replayOnly ? 'Finish' : (dlg.phase === 'intro' ? 'Start Battle' : 'Continue'))
      : 'Next';

    const skipLabel = dlg.replayOnly
      ? 'Close'
      : (dlg.phase === 'intro' ? 'Skip to Battle' : 'Skip');

    const portraitSlot = (charObj, slotSide) => {
      if (!charObj) return el('div', { class: 'tds-vn-slot is-empty ' + slotSide });
      const active = line.side === slotSide;
      const cAccent = factionAccent(charObj.faction);
      return el('div', {
        class: 'tds-vn-slot ' + slotSide + (active ? ' is-active' : ' is-dim'),
        style: { '--tds-accent': cAccent },
      },
        el('div', { class: 'tds-vn-frame' },
          portraitImg(charObj.portrait, 'tds-vn-portrait', charObj.name)
        ),
        el('div', { class: 'tds-vn-slot-name' }, charObj.name)
      );
    };

    const textEl = el('p', { class: 'tds-vn-text', 'aria-live': 'polite' });
    dlg.fullText = line.text || '';

    const stage = el('div', { class: 'tds-vn-wrap' },
      el('div', { class: 'tds-vn-top' },
        el('div', { class: 'tds-vn-meta' },
          el('span', { class: 'tds-ch-num' }, 'Chapter ' + dlg.chapter.number),
          el('span', { class: 'tds-vn-chtitle' }, dlg.chapter.title),
          el('span', { class: 'tds-badge' }, dlg.phase === 'outro' ? 'Post-Battle' : 'Pre-Battle'),
          el('span', { class: 'tds-vn-counter' }, (dlg.index + 1) + ' / ' + dlg.lines.length)
        ),
        el('div', { class: 'tds-vn-top-btns' },
          el('button', {
            type: 'button',
            class: 'tds-btn tds-btn-ghost' + (progress.instantText ? ' is-active' : ''),
            on: {
              click: () => {
                progress.instantText = !progress.instantText;
                saveProgress(progress);
                if (progress.instantText) finishTypewriter();
                renderDialogue();
              },
            },
          }, progress.instantText ? 'Text: Instant' : 'Text: Type'),
          el('button', {
            type: 'button',
            class: 'tds-btn tds-btn-ghost' + (dlg.autoMode ? ' is-active' : ''),
            'data-vn-auto': '1',
            on: {
              click: (e) => {
                if (!dlg) return;
                dlg.autoMode = !dlg.autoMode;
                e.currentTarget.classList.toggle('is-active', dlg.autoMode);
                e.currentTarget.textContent = dlg.autoMode ? 'Auto: ON' : 'Auto: OFF';
                if (dlg.autoMode && dlg.shownLen >= dlg.fullText.length) {
                  scheduleAutoIfOn();
                } else if (!dlg.autoMode && dlg.autoTimer) {
                  clearTimeout(dlg.autoTimer);
                  dlg.autoTimer = null;
                }
              },
            },
          }, dlg.autoMode ? 'Auto: ON' : 'Auto: OFF'),
          el('button', {
            type: 'button',
            class: 'tds-btn tds-btn-ghost',
            on: { click: () => completeDialogue() },
          }, skipLabel)
        )
      ),
      el('div', { class: 'tds-vn-stage' },
        portraitSlot(leftChar, 'left'),
        portraitSlot(rightChar, 'right')
      ),
      el('div', {
        class: 'tds-vn-box',
        style: { '--tds-accent': accent },
        on: {
          click: (e) => {
            if (e.target.closest('button')) return;
            advanceDialogue();
          },
        },
      },
        el('div', { class: 'tds-vn-speaker-row' },
          el('span', { class: 'tds-vn-speaker' }, speaker.name),
          speaker.rank ? el('span', { class: 'tds-vn-rank' }, speaker.rank) : null,
          el('span', { class: 'tds-badge tds-badge-side', style: { '--tds-accent': accent } }, factionName(speaker.faction))
        ),
        textEl,
        el('div', { class: 'tds-vn-controls' },
          el('button', {
            type: 'button',
            class: 'tds-btn tds-btn-ghost',
            disabled: dlg.index === 0,
            on: { click: () => prevDialogue() },
          }, 'Back'),
          el('span', { class: 'tds-vn-hint' }, 'Space / Enter / Tap box to advance'),
          el('button', {
            type: 'button',
            class: 'tds-btn tds-btn-primary',
            on: { click: () => advanceDialogue() },
          }, nextLabel)
        )
      )
    );

    root.replaceChildren(stage);

    if (progress.instantText || !dlg.fullText.length) {
      dlg.shownLen = dlg.fullText.length;
      textEl.textContent = dlg.fullText;
      scheduleAutoIfOn();
    } else {
      dlg.shownLen = 0;
      textEl.textContent = '';
      dlg.typingTimer = setInterval(() => {
        if (!dlg) return;
        dlg.shownLen = Math.min(dlg.fullText.length, dlg.shownLen + 2);
        textEl.textContent = dlg.fullText.slice(0, dlg.shownLen);
        if (dlg.shownLen >= dlg.fullText.length) {
          clearInterval(dlg.typingTimer);
          dlg.typingTimer = null;
          scheduleAutoIfOn();
        }
      }, TYPE_MS);
    }
  }

  // ---- Battle launch & completion hooks ----
  function startChapter(chapterId) {
    const ch = getData().chapterMap[chapterId];
    if (!ch) return false;
    progress.lastChapterId = ch.id;
    saveProgress(progress);
    return openScene(ch.id, 'intro', {
      replayOnly: false,
      onDone: () => launchChapterBattle(ch),
    });
  }

  function launchChapterBattle(ch) {
    const payload = {
      side: ch.side,
      enemy: ch.enemy,
      mode: ch.mode || 'standard',
      chapterId: ch.id,
      title: 'Ch. ' + ch.number + ': ' + ch.title,
      stage: ch.number,
      aiHint: ch.id,
    };
    activeBattle = {
      chapterId: ch.id,
      title: payload.title,
      side: payload.side,
      enemy: payload.enemy,
      mode: payload.mode,
    };
    close({ keepMenuHidden: true });

    let handled = false;
    for (const fn of startBattleHandlers) {
      try {
        if (fn(payload) === true) handled = true;
      } catch (e) {
        console.error('[TDStory] onStartBattle handler failed', e);
      }
    }
    if (!handled && window.Game && typeof window.Game.start === 'function') {
      if (window.Menu && typeof window.Menu.hide === 'function') window.Menu.hide();
      if (window.TDAudio && typeof window.TDAudio.setScene === 'function') window.TDAudio.setScene('battle');
      window.Game.start({
        side: payload.side,
        enemy: payload.enemy,
        mode: payload.mode,
        stage: payload.stage,
      });
    }
    return payload;
  }

  function recordBattleResult(res) {
    res = res || {};
    const chapterId = res.chapterId || (activeBattle && activeBattle.chapterId);
    if (!chapterId) return { handled: false };
    const ch = getData().chapterMap[chapterId];
    if (!ch) return { handled: false };

    const victory = !!res.victory;
    if (victory) {
      if (!progress.completed.includes(ch.id)) {
        progress.completed.push(ch.id);
      }
      progress.lastChapterId = ch.id;
      saveProgress(progress);
      activeBattle = null;

      if (res.openOutro !== false) {
        openScene(ch.id, 'outro', {
          replayOnly: false,
          onDone: () => renderChapters(),
        });
      }
      return { handled: true, victory: true, chapterId: ch.id };
    }

    return { handled: true, victory: false, chapterId: ch.id };
  }

  // ---- Keyboard handler ----
  function onKeyDown(e) {
    if (!isOpen()) return;
    if (window.TDGallery && typeof window.TDGallery.isOpen === 'function' && window.TDGallery.isOpen()) return;

    e.stopPropagation();
    e.stopImmediatePropagation(); // keep this Escape from also reaching the other overlay / menu listeners
    if (e.key === 'Escape') {
      e.preventDefault();
      if (view === 'dialogue') {
        if (dlg && dlg.replayOnly && typeof dlg.onDone === 'function') {
          const fn = dlg.onDone;
          stopTimers();
          dlg = null;
          fn();
        } else {
          renderChapters();
        }
      } else {
        close();
      }
      return;
    }

    if (view === 'dialogue') {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') {
        e.preventDefault();
        advanceDialogue();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevDialogue();
      }
    }
  }

  // ---- Public API ----
  function open(opts) {
    opts = opts || {};
    ensureRoot();
    onCloseCallback = typeof opts.onClose === 'function' ? opts.onClose : null;
    confirmReset = false;
    root.hidden = false;
    document.documentElement.classList.add('tds-open');
    if (opts.chapterId && opts.phase) {
      openScene(opts.chapterId, opts.phase, opts);
    } else {
      renderChapters();
    }
  }

  function close(opts) {
    opts = opts || {};
    stopTimers();
    dlg = null;
    confirmReset = false;
    if (root) root.hidden = true;
    document.documentElement.classList.remove('tds-open');
    const cb = onCloseCallback;
    onCloseCallback = null;
    if (!opts.keepMenuHidden) {
      if (typeof cb === 'function') cb();
      // Closed from a post-battle flow (outro / chapters after a story battle): the menu is hidden
      // underneath, so bring it back instead of leaving the finished battlefield showing.
      else if (window.Menu && typeof window.Menu.show === 'function' && !window.Menu.open) window.Menu.show();
    }
  }

  function resetProgress() {
    progress = defaultProgress();
    saveProgress(progress);
    return progress;
  }

  window.TDStory = {
    open,
    close,
    isOpen,
    openScene,
    /** Open a chapter's post-battle outro (after the victory overlay's "Continue Story").
     *  When it ends (or Escape is pressed) the chapter select is shown. */
    openOutro(chapterId, opts) {
      opts = opts || {};
      return openScene(chapterId, 'outro', {
        replayOnly: false,
        onDone: typeof opts.onDone === 'function' ? opts.onDone : () => {
          ensureRoot();
          root.hidden = false;
          document.documentElement.classList.add('tds-open');
          renderChapters();
        },
      });
    },
    startChapter,
    onStartBattle(fn) {
      if (typeof fn === 'function') startBattleHandlers.push(fn);
    },
    recordBattleResult,
    getActiveBattle() {
      return activeBattle ? Object.assign({}, activeBattle) : null;
    },
    clearActiveBattle() {
      activeBattle = null;
    },
    getProgress() {
      return JSON.parse(JSON.stringify(progress));
    },
    resetProgress,
  };
})();
