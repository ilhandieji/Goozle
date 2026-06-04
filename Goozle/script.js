/* =========================================================
   Goozle — script.js
   Handles: theme toggle, clock/greeting, search suggestions,
   recent searches, source tabs, voice search, keyboard shortcuts
   ========================================================= */

(function () {
    'use strict';

    // ───── DOM refs ─────
    const $ = (s) => document.querySelector(s);
    const $$ = (s) => document.querySelectorAll(s);

    const themeToggle = $('#themeToggle');
    const clock = $('#clock');
    const greeting = $('#greeting');
    const searchForm = $('#searchForm');
    const searchInput = $('#searchInput');
    const searchBox = $('#searchBox');
    const clearBtn = $('#clearBtn');
    const voiceBtn = $('#voiceBtn');
    const suggestionsEl = $('#suggestions');
    const sourceTabs = $('#sourceTabs');
    const recentSection = $('#recent');
    const recentChips = $('#recentChips');
    const recentClear = $('#recentClear');
    const luckyBtn = $('#luckyBtn');

    // ───── State ─────
    let currentSource = 'search';
    let activeIdx = -1;

    const STORAGE_KEY = 'goozle_recents';
    const THEME_KEY = 'goozle_theme';
    const MAX_RECENTS = 10;

    const DEFAULT_SUGGESTIONS = [
        'weather today',
        'translate hello',
        'how to learn JavaScript',
        'best movies 2025',
        'pizza recipe',
        'what is AI',
        'latest news',
        'stock market today',
    ];

    // ───── Theme ─────
    function initTheme() {
        const saved = localStorage.getItem(THEME_KEY);
        if (saved) {
            document.documentElement.setAttribute('data-theme', saved);
        } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
            document.documentElement.setAttribute('data-theme', 'dark');
        }
    }
    initTheme();

    themeToggle.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const next = isDark ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem(THEME_KEY, next);
    });

    // ───── Clock & Greeting ─────
    function updateClock() {
        const now = new Date();
        const h = now.getHours();
        const m = String(now.getMinutes()).padStart(2, '0');
        const period = h >= 12 ? 'PM' : 'AM';
        const h12 = h % 12 || 12;
        clock.textContent = `${h12}:${m} ${period}`;

        let greet = 'Good evening';
        if (h < 12) greet = 'Good morning';
        else if (h < 18) greet = 'Good afternoon';
        greeting.textContent = greet;
    }
    updateClock();
    setInterval(updateClock, 30000);

    // ───── Source tabs ─────
    sourceTabs.addEventListener('click', (e) => {
        const tab = e.target.closest('.source-tab');
        if (!tab) return;
        $$('.source-tab').forEach((t) => t.classList.remove('is-active'));
        tab.classList.add('is-active');
        currentSource = tab.dataset.source;
    });

    // ───── Search ─────
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        performSearch(searchInput.value.trim());
    });

    function performSearch(query) {
        if (!query) return;
        saveRecent(query);
        const url = buildSearchUrl(query);
        window.open(url, '_blank');
    }

    function buildSearchUrl(query) {
        const base = 'https://www.google.com/search';
        const params = new URLSearchParams({ q: query });
        if (currentSource !== 'search') params.set('tbm', currentSource);
        return `${base}?${params}`;
    }

    // Lucky button -> easter egg
    luckyBtn.addEventListener('click', () => {
        window.location.href = 'iran.html';
    });

    // ───── Clear button ─────
    searchInput.addEventListener('input', () => {
        clearBtn.hidden = !searchInput.value;
        showSuggestions(searchInput.value);
    });
    clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        clearBtn.hidden = true;
        hideSuggestions();
        searchInput.focus();
    });

    // ───── Suggestions ─────
    function showSuggestions(query) {
        if (!query) { hideSuggestions(); return; }
        const q = query.toLowerCase();
        const recents = getRecents();
        const matches = [
            ...recents.filter((r) => r.toLowerCase().includes(q)),
            ...DEFAULT_SUGGESTIONS.filter((s) => s.toLowerCase().includes(q) && !recents.includes(s)),
        ].slice(0, 6);

        if (!matches.length) { hideSuggestions(); return; }

        suggestionsEl.innerHTML = matches.map((m, i) => `
            <li class="suggestion${i === activeIdx ? ' is-active' : ''}" role="option" data-idx="${i}" data-value="${escapeAttr(m)}">
                <span class="suggestion-icon">🔍</span> ${escapeHtml(m)}
            </li>`).join('');
        suggestionsEl.hidden = false;
        searchInput.setAttribute('aria-expanded', 'true');
    }
    function hideSuggestions() {
        suggestionsEl.hidden = true;
        searchInput.setAttribute('aria-expanded', 'false');
        activeIdx = -1;
    }

    suggestionsEl.addEventListener('click', (e) => {
        const li = e.target.closest('.suggestion');
        if (!li) return;
        searchInput.value = li.dataset.value;
        hideSuggestions();
        performSearch(searchInput.value);
    });

    // Keyboard nav in suggestions
    searchInput.addEventListener('keydown', (e) => {
        const items = suggestionsEl.querySelectorAll('.suggestion');
        if (!items.length || suggestionsEl.hidden) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            activeIdx = (activeIdx + 1) % items.length;
            updateActive(items);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            activeIdx = (activeIdx - 1 + items.length) % items.length;
            updateActive(items);
        } else if (e.key === 'Enter' && activeIdx >= 0) {
            e.preventDefault();
            searchInput.value = items[activeIdx].dataset.value;
            hideSuggestions();
            performSearch(searchInput.value);
        } else if (e.key === 'Escape') {
            hideSuggestions();
        }
    });

    function updateActive(items) {
        items.forEach((item, i) => item.classList.toggle('is-active', i === activeIdx));
    }

    // Close suggestions on outside click
    document.addEventListener('click', (e) => {
        if (!searchBox.contains(e.target) && !suggestionsEl.contains(e.target)) {
            hideSuggestions();
        }
    });

    // ───── Recent Searches ─────
    function getRecents() {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
        catch { return []; }
    }
    function saveRecent(query) {
        let recents = getRecents().filter((r) => r !== query);
        recents.unshift(query);
        recents = recents.slice(0, MAX_RECENTS);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(recents));
        renderRecents();
    }
    function renderRecents() {
        const recents = getRecents();
        if (!recents.length) { recentSection.hidden = true; return; }
        recentSection.hidden = false;
        recentChips.innerHTML = recents.map((r) => `
            <span class="chip" data-query="${escapeAttr(r)}">
                ${escapeHtml(r)} <span class="chip-x" data-remove="${escapeAttr(r)}">&times;</span>
            </span>`).join('');
    }
    renderRecents();

    recentChips.addEventListener('click', (e) => {
        const remove = e.target.dataset.remove;
        if (remove) {
            e.stopPropagation();
            let recents = getRecents().filter((r) => r !== remove);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(recents));
            renderRecents();
            return;
        }
        const chip = e.target.closest('.chip');
        if (chip) {
            searchInput.value = chip.dataset.query;
            searchInput.focus();
            showSuggestions(chip.dataset.query);
        }
    });

    recentClear.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_KEY);
        renderRecents();
    });

    // ───── Voice Search ─────
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        voiceBtn.addEventListener('click', () => {
            if (voiceBtn.classList.contains('is-listening')) {
                recognition.stop();
                return;
            }
            voiceBtn.classList.add('is-listening');
            recognition.start();
        });

        recognition.addEventListener('result', (e) => {
            const transcript = e.results[0][0].transcript;
            searchInput.value = transcript;
            clearBtn.hidden = false;
            performSearch(transcript);
        });
        recognition.addEventListener('end', () => voiceBtn.classList.remove('is-listening'));
        recognition.addEventListener('error', () => voiceBtn.classList.remove('is-listening'));
    } else {
        voiceBtn.hidden = true;
    }

    // ───── Keyboard shortcuts ─────
    document.addEventListener('keydown', (e) => {
        // "/" or Ctrl+K to focus search
        if ((e.key === '/' || (e.ctrlKey && e.key === 'k')) && document.activeElement !== searchInput) {
            e.preventDefault();
            searchInput.focus();
        }
        // Esc to blur
        if (e.key === 'Escape' && document.activeElement === searchInput) {
            searchInput.blur();
            hideSuggestions();
        }
    });

    // ───── Helpers ─────
    function escapeHtml(s) { return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }
    function escapeAttr(s) { return s.replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
})();
