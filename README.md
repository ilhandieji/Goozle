# Goozle 🔎

A minimalist Google-inspired search page — built purely for fun and learning.

## Features

- **Dark mode toggle** — sun/moon button with smooth transitions, persists your preference
- **Animated wordmark** — "Goozle" spelled out in Google brand colors with entrance animation
- **Search source tabs** — switch between Web / Images / Videos / News
- **Search suggestions** — keyboard-navigable dropdown from your recent searches
- **Recent searches** — saved locally, shown as chips, individually removable
- **Voice search** — uses the Web Speech API (in supported browsers)
- **Quick-link shortcuts** — YouTube, Gmail, Maps, GitHub, Translate, Drive
- **Live clock & greeting** — "Good morning/afternoon/evening"
- **Keyboard shortcuts** — `/` or `Ctrl+K` to focus, `Esc` to clear
- **Responsive** — works on mobile
- **No build step** — pure HTML / CSS / JS

## Run locally

```bash
cd Goozle
python3 -m http.server 8000
# → open http://localhost:8000
```

## Project structure

```
Goozle/
├── index.html      # Main search page
├── iran.html       # "I'm Feeling Lucky" easter egg
├── privacy.html    # Privacy policy
├── styles.css      # All styles + design tokens + dark theme
├── script.js       # Theme, clock, suggestions, voice, shortcuts
└── Photos/
    ├── google.png
    └── iran.png
```

---

This project is just for fun. Nothing serious. 🙂
