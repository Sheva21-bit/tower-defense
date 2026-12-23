/*
 * gallery.js — Self-contained in-game Gallery (Lore Synopsis, Characters, Chronicle)
 * for The Sundered Crown.
 *
 * Exposes window.TDGallery.
 * Requires story_data.js (window.STORY_DATA) and story.css (.tdg-* classes).
 * Integrates optionally with window.TDStory for Chronicle scene replays.
 */
(function () {
  'use strict';

  function getData() {
    return window.STORY_DATA || {
      title: 'The Sundered Crown',
      factions: {},
      loreSections: [],
      characters: [],
      characterMap: {},
      chapters: [],
      chapterMap: {},
    };
  }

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

  function factionAccent(factionId) {
    const f = getData().factions[factionId];
    return (f && f.colors && f.colors[0]) || '#4a5580';
  }

  function factionName(factionId) {
    const f = getData().factions[factionId];
    return (f && f.name) || factionId;
  }

  let root = null;
  let activeTab = 'lore'; // 'lore' | 'characters' | 'chronicle'
  let charFilter = 'all'; // 'all' | 'valkyrie' | 'deva' | 'neutral'
  let highlightCharId = null;
  let onCloseCallback = null;

  function ensureRoot() {
    if (root) return root;
    root = el('div', {
      id: 'td-gallery',
      class: 'tdg-root',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': 'Gallery & Lore',
      hidden: true,
    });
    document.body.append(root);
    document.addEventListener('keydown', onKeyDown, true);
    return root;
  }

  function isOpen() {
    return !!(root && !root.hidden);
  }

  function getStoryProgress() {
    if (window.TDStory && typeof window.TDStory.getProgress === 'function') {
      return window.TDStory.getProgress();
    }
    return { completed: [], seenScenes: [], unlockAll: false };
  }

  function jumpToCharacter(charId) {
    activeTab = 'characters';
    charFilter = 'all';
    highlightCharId = charId;
    render();
    requestAnimationFrame(() => {
      if (!root) return;
      const target = root.querySelector('[data-char-id="' + charId + '"]');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    setTimeout(() => {
      if (highlightCharId === charId) {
        highlightCharId = null;
        if (root) {
          const t = root.querySelector('[data-char-id="' + charId + '"]');
          if (t) t.classList.remove('is-highlight');
        }
      }
    }, 2200);
  }

  // ---- Tab 1: Lore Synopsis ----
  function renderLoreTab() {
    const data = getData();
    const wrap = el('div', { class: 'tdg-lore-wrap' });

    const introBanner = el('section', { class: 'tdg-banner' },
      el('span', { class: 'tdg-eyebrow' }, 'World Synopsis'),
      el('h3', { class: 'tdg-banner-title' }, data.title || 'The Sundered Crown'),
      el('p', { class: 'tdg-banner-lead' },
        'The Crown of Dawn is cracking, and the dark beneath the world is stirring. Valkyrie guardians and Deva angels clash across the frontier while unaffiliated blades and neighboring orders watch the rift widen.'
      )
    );
    wrap.append(introBanner);

    const loreGrid = el('div', { class: 'tdg-lore-grid' });
    for (const sec of data.loreSections) {
      loreGrid.append(
        el('article', { class: 'tdg-lore-card' },
          el('span', { class: 'tdg-eyebrow' }, sec.eyebrow),
          el('h4', null, sec.title),
          sec.body.map((p) => el('p', null, p))
        )
      );
    }
    wrap.append(loreGrid);

    // Playable Factions
    const allFactions = Object.values(data.factions);
    const playable = allFactions.filter((f) => f.status === 'playable');
    const upcoming = allFactions.filter((f) => f.status === 'upcoming');

    if (playable.length) {
      wrap.append(el('h3', { class: 'tdg-section-head' }, 'Active Factions'));
      const pGrid = el('div', { class: 'tdg-faction-grid' });
      for (const f of playable) {
        const accent = (f.colors && f.colors[0]) || '#4a5580';
        pGrid.append(
          el('article', { class: 'tdg-faction-card', style: { '--tdg-accent': accent } },
            el('div', { class: 'tdg-faction-head' },
              el('span', { class: 'tdg-crest', style: { background: accent } }, f.crest || f.name.charAt(0)),
              el('div', null,
                el('h4', null, f.name),
                el('span', { class: 'tdg-pill' }, f.badge || 'Playable')
              )
            ),
            el('p', { class: 'tdg-faction-tag' }, f.tagline),
            el('p', null, f.summary),
            f.ideology ? el('p', { class: 'tdg-ideology' }, el('strong', null, 'Creed: '), f.ideology) : null
          )
        );
      }
      wrap.append(pGrid);
    }

    // Upcoming Neighboring Factions
    if (upcoming.length) {
      wrap.append(
        el('div', { class: 'tdg-section-row' },
          el('h3', { class: 'tdg-section-head' }, 'Neighboring Factions on the Horizon'),
          el('span', { class: 'tdg-pill tdg-pill-muted' }, 'Upcoming · Art Pending')
        )
      );
      const uGrid = el('div', { class: 'tdg-faction-grid is-upcoming' });
      for (const f of upcoming) {
        const accent = (f.colors && f.colors[0]) || '#4a5580';
        const rosterList = Array.isArray(f.rosterTeaser) && f.rosterTeaser.length
          ? el('ul', { class: 'tdg-teaser-roster' },
              f.rosterTeaser.map((u) =>
                el('li', null,
                  el('strong', null, u.name),
                  ' — ' + u.role + ' · ',
                  el('em', null, u.ability)
                )
              )
            )
          : null;
        uGrid.append(
          el('article', { class: 'tdg-faction-card is-upcoming', style: { '--tdg-accent': accent } },
            el('div', { class: 'tdg-faction-head' },
              el('span', { class: 'tdg-crest', style: { background: accent } }, f.crest || f.name.charAt(0)),
              el('div', null,
                el('h4', null, f.name),
                el('span', { class: 'tdg-pill tdg-pill-muted' }, f.badge || 'Upcoming')
              )
            ),
            el('p', { class: 'tdg-faction-tag' }, f.tagline),
            el('p', null, f.summary),
            rosterList
          )
        );
      }
      wrap.append(uGrid);
    }

    return wrap;
  }

  // ---- Tab 2: Characters ----
  function renderCharactersTab() {
    const data = getData();
    const wrap = el('div', { class: 'tdg-chars-wrap' });

    const filters = [
      { id: 'all',      label: 'All (' + data.characters.length + ')' },
      { id: 'valkyrie', label: 'Valkyries (' + data.characters.filter((c) => c.faction === 'valkyrie').length + ')' },
      { id: 'deva',     label: 'Deva (' + data.characters.filter((c) => c.faction === 'deva').length + ')' },
      { id: 'neutral',  label: 'Unaffiliated (' + data.characters.filter((c) => c.faction === 'neutral').length + ')' },
    ];

    const filterBar = el('div', { class: 'tdg-filter-bar', role: 'group', 'aria-label': 'Filter characters by faction' },
      filters.map((f) =>
        el('button', {
          type: 'button',
          class: 'tdg-filter-btn' + (charFilter === f.id ? ' is-active' : ''),
          'aria-pressed': charFilter === f.id ? 'true' : 'false',
          on: {
            click: () => {
              charFilter = f.id;
              render();
            },
          },
        }, f.label)
      )
    );
    wrap.append(filterBar);

    const list = data.characters.filter((c) => charFilter === 'all' || c.faction === charFilter);
    const grid = el('div', { class: 'tdg-char-grid' });

    for (const c of list) {
      const accent = factionAccent(c.faction);
      const isSSR = c.rarity === 'SSR';

      const bondsEl = Array.isArray(c.bonds) && c.bonds.length
        ? el('div', { class: 'tdg-bonds' },
            el('span', { class: 'tdg-field-label' }, 'Key Bonds & Rivals'),
            el('div', { class: 'tdg-bond-chips' },
              c.bonds.map((b) => {
                const target = data.characterMap[b.targetId];
                const tName = target ? target.name : b.targetId;
                return el('button', {
                  type: 'button',
                  class: 'tdg-bond-chip',
                  title: b.note || '',
                  on: { click: () => jumpToCharacter(b.targetId) },
                },
                  el('strong', null, tName),
                  el('span', null, ' · ' + b.label)
                );
              })
            ),
            el('ul', { class: 'tdg-bond-notes' },
              c.bonds.map((b) => {
                const target = data.characterMap[b.targetId];
                return el('li', null,
                  el('strong', null, (target ? target.name : b.targetId) + ' (' + b.label + '): '),
                  b.note || ''
                );
              })
            )
          )
        : null;

      const card = el('article', {
        class: 'tdg-char-card' + (isSSR ? ' is-ssr' : '') + (highlightCharId === c.id ? ' is-highlight' : ''),
        'data-char-id': c.id,
        style: { '--tdg-accent': accent },
      },
        el('div', { class: 'tdg-char-head' },
          el('div', { class: 'tdg-portrait-wrap' },
            el('img', { src: c.portrait, class: 'tdg-portrait', alt: c.name, draggable: 'false' })
          ),
          el('div', { class: 'tdg-char-meta' },
            el('div', { class: 'tdg-badge-row' },
              el('span', { class: 'tdg-rarity ' + (isSSR ? 'is-ssr' : 'is-sr') }, c.rarity),
              el('span', { class: 'tdg-pill' }, c.role),
              el('span', { class: 'tdg-pill tdg-pill-faction', style: { '--tdg-accent': accent } }, factionName(c.faction))
            ),
            el('h3', { class: 'tdg-char-name' }, c.name),
            el('p', { class: 'tdg-char-title' }, c.title),
            el('p', { class: 'tdg-char-rank' }, c.rank),
            c.ability
              ? el('p', { class: 'tdg-ability' },
                  el('strong', null, 'Ability — ' + c.ability.name + ': '),
                  c.ability.summary
                )
              : null
          )
        ),
        c.flavor ? el('blockquote', { class: 'tdg-flavor' }, '“' + c.flavor + '”') : null,
        el('div', { class: 'tdg-char-body' },
          el('div', { class: 'tdg-field' },
            el('span', { class: 'tdg-field-label' }, 'Who They Are & Origin'),
            el('p', null, c.origin)
          ),
          el('div', { class: 'tdg-field' },
            el('span', { class: 'tdg-field-label' }, 'Personality'),
            el('p', null, c.personality)
          ),
          el('div', { class: 'tdg-field' },
            el('span', { class: 'tdg-field-label' }, 'Motive'),
            el('p', null, c.motive)
          )
        ),
        bondsEl
      );
      grid.append(card);
    }

    wrap.append(grid);
    return wrap;
  }

  // ---- Tab 3: Chronicle / Scenes ----
  function replayScene(chapterId, phase) {
    if (!window.TDStory || typeof window.TDStory.openScene !== 'function') return;
    const prevOnClose = onCloseCallback;
    if (root) root.hidden = true;
    window.TDStory.openScene(chapterId, phase, {
      replayOnly: true,
      onDone: () => {
        window.TDStory.close({ keepMenuHidden: true });
        if (root) {
          root.hidden = false;
          onCloseCallback = prevOnClose;
          render();
        }
      },
    });
  }

  function renderChronicleTab() {
    const data = getData();
    const prog = getStoryProgress();
    const wrap = el('div', { class: 'tdg-chronicle-wrap' });

    wrap.append(
      el('p', { class: 'tdg-chronicle-note' },
        'Replay pre-battle and post-battle story scenes as you unlock them in Story Mode—or preview any draft scene right away.'
      )
    );

    const list = el('div', { class: 'tdg-chronicle-list' });
    const canReplay = !!(window.TDStory && typeof window.TDStory.openScene === 'function');

    for (const ch of data.chapters) {
      const accent = factionAccent(ch.side);
      const cleared = prog.completed.includes(ch.id);
      const introUnlocked = cleared || prog.seenScenes.includes(ch.id + ':intro') || prog.unlockAll;
      const outroUnlocked = cleared || prog.seenScenes.includes(ch.id + ':outro') || prog.unlockAll;

      const sceneRow = (phase, label, unlocked, lineCount) =>
        el('div', { class: 'tdg-scene-row' + (unlocked ? ' is-unlocked' : ' is-locked') },
          el('div', { class: 'tdg-scene-info' },
            el('strong', null, label),
            el('span', { class: 'tdg-pill ' + (unlocked ? 'tdg-pill-ok' : 'tdg-pill-muted') },
              unlocked ? 'Unlocked' : 'Locked'
            ),
            el('span', { class: 'tdg-scene-meta' }, lineCount + ' lines')
          ),
          canReplay
            ? el('button', {
                type: 'button',
                class: 'tdg-btn ' + (unlocked ? 'tdg-btn-primary' : 'tdg-btn-ghost'),
                on: { click: () => replayScene(ch.id, phase) },
              }, unlocked ? 'Replay' : 'Preview')
            : el('span', { class: 'tdg-scene-meta' }, 'Requires story.js')
        );

      list.append(
        el('article', { class: 'tdg-chronicle-card', style: { '--tdg-accent': accent } },
          el('div', { class: 'tdg-chronicle-head' },
            el('span', { class: 'tdg-ch-num' }, 'Chapter ' + ch.number),
            el('h4', null, ch.title),
            el('span', { class: 'tdg-pill' }, ch.mode === 'siege' ? 'Siege' : 'Standard'),
            el('span', { class: 'tdg-pill tdg-pill-faction', style: { '--tdg-accent': accent } }, factionName(ch.side))
          ),
          el('p', { class: 'tdg-chronicle-sub' }, ch.rivalryBeat),
          sceneRow('intro', 'Pre-Battle Dialogue', introUnlocked, (ch.intro || []).length),
          sceneRow('outro', 'Post-Battle Dialogue', outroUnlocked, (ch.outro || []).length)
        )
      );
    }

    wrap.append(list);
    return wrap;
  }

  // ---- Main Render ----
  function render() {
    if (!root) return;
    const tabs = [
      { id: 'lore',       label: 'Lore Synopsis' },
      { id: 'characters', label: 'Characters' },
      { id: 'chronicle',  label: 'Chronicle' },
    ];

    const header = el('header', { class: 'tdg-header' },
      el('div', { class: 'tdg-title-group' },
        el('span', { class: 'tdg-eyebrow' }, 'Archive · The Sundered Crown'),
        el('h2', { class: 'tdg-title' }, 'Gallery')
      ),
      el('nav', { class: 'tdg-tabs', role: 'tablist', 'aria-label': 'Gallery sections' },
        tabs.map((t) =>
          el('button', {
            type: 'button',
            role: 'tab',
            class: 'tdg-tab' + (activeTab === t.id ? ' is-active' : ''),
            'aria-selected': activeTab === t.id ? 'true' : 'false',
            on: {
              click: () => {
                activeTab = t.id;
                render();
              },
            },
          }, t.label)
        )
      ),
      el('button', {
        type: 'button',
        class: 'tdg-btn tdg-btn-close',
        'aria-label': 'Close Gallery',
        on: { click: () => close() },
      }, 'Back')
    );

    let bodyContent;
    if (activeTab === 'characters') bodyContent = renderCharactersTab();
    else if (activeTab === 'chronicle') bodyContent = renderChronicleTab();
    else bodyContent = renderLoreTab();

    const shell = el('div', { class: 'tdg-shell' },
      header,
      el('div', { class: 'tdg-scroll', tabindex: '0' }, bodyContent)
    );

    root.replaceChildren(shell);
  }

  function onKeyDown(e) {
    if (!isOpen()) return;
    e.stopPropagation();
    e.stopImmediatePropagation(); // keep this Escape from also reaching the other overlay / menu listeners
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    }
  }

  function open(opts) {
    opts = opts || {};
    ensureRoot();
    onCloseCallback = typeof opts.onClose === 'function' ? opts.onClose : null;
    if (opts.tab === 'lore' || opts.tab === 'characters' || opts.tab === 'chronicle') {
      activeTab = opts.tab;
    }
    if (opts.characterId) {
      activeTab = 'characters';
      charFilter = 'all';
      highlightCharId = opts.characterId;
    }
    root.hidden = false;
    document.documentElement.classList.add('tdg-open');
    render();
    if (opts.characterId) jumpToCharacter(opts.characterId);
  }

  function close() {
    if (root) root.hidden = true;
    document.documentElement.classList.remove('tdg-open');
    const cb = onCloseCallback;
    onCloseCallback = null;
    if (typeof cb === 'function') cb();
  }

  window.TDGallery = {
    open,
    close,
    isOpen,
    jumpToCharacter,
  };
})();
