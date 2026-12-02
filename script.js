(() => {
  'use strict';
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const root = document.documentElement;
  const USER = 'AidansQwert';
  const EMAIL = 'kays@kays.my.id';
  const themeButtons = [...document.querySelectorAll('[data-theme-choice]')];
  const themes = ['studio', 'ocean', 'citrus'];
  const languageColors = { JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5', HTML: '#e34c26', CSS: '#563d7c', Shell: '#89e051', 'C++': '#f34b7d', Go: '#00ADD8', Rust: '#dea584', Java: '#b07219' };
  const PAGE_SIZE = 6;
  let toastTimer;
  let allProjects = [];
  let visibleLimit = PAGE_SIZE;

  function setTheme(theme) {
    if (!themes.includes(theme)) theme = 'studio';
    const apply = () => {
      root.dataset.theme = theme;
      themeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.themeChoice === theme)));
      try { localStorage.setItem('kays-theme', theme); } catch (_) { /* storage may be disabled */ }
    };
    if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(apply);
    else apply();
  }
  setTheme(root.dataset.theme || 'studio');

  function toast(message) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }
  themeButtons.forEach(button => button.addEventListener('click', () => setTheme(button.dataset.themeChoice)));

  const dateFormat = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  function timeAgo(date) {
    const seconds = (new Date(date).getTime() - Date.now()) / 1000;
    for (const [unit, size] of [['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60]]) {
      if (Math.abs(seconds) >= size) return dateFormat.format(Math.round(seconds / size), unit);
    }
    return 'just now';
  }
  function safeText(value) { return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]); }

  const repos = $('#repos');
  const repoCount = $('#repo-count');
  const searchInput = $('#project-search');
  const languageFilter = $('#language-filter');
  const sortSelect = $('#project-sort');
  const resultsLabel = $('#project-results');
  const loadMoreButton = $('#load-more');
  const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });

  function populateLanguages() {
    if (!languageFilter) return;
    const languages = [...new Set(allProjects.map(repo => repo.language).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    languageFilter.innerHTML = '<option value="">All languages</option>' + languages.map(language => `<option value="${safeText(language)}">${safeText(language)}</option>`).join('');
  }

  function renderProjects() {
    const query = (searchInput?.value || '').trim().toLowerCase();
    const language = languageFilter?.value || '';
    const sort = sortSelect?.value || 'recent';
    const filtered = allProjects.filter(repo => {
      const matchesLanguage = !language || repo.language === language;
      const searchable = `${repo.name} ${repo.description || ''} ${repo.language || ''}`.toLowerCase();
      return matchesLanguage && searchable.includes(query);
    });
    if (sort === 'stars') filtered.sort((a, b) => b.stargazers_count - a.stargazers_count || new Date(b.pushed_at) - new Date(a.pushed_at));
    if (sort === 'name') filtered.sort((a, b) => collator.compare(a.name, b.name));
    const shown = filtered.slice(0, visibleLimit);
    resultsLabel.textContent = filtered.length ? `Showing ${shown.length} of ${filtered.length}` : 'No matches';
    loadMoreButton.hidden = shown.length >= filtered.length;
    if (!shown.length) {
      repos.innerHTML = '<p class="empty-state">No projects match that search. <button class="retry-button" type="button" id="clear-project-filters">Clear filters</button></p>';
      $('#clear-project-filters')?.addEventListener('click', () => {
        searchInput.value = '';
        languageFilter.value = '';
        sortSelect.value = 'recent';
        visibleLimit = PAGE_SIZE;
        renderProjects();
        searchInput.focus();
      });
      return;
    }
    repos.innerHTML = shown.map((repo, index) => {
      const languageName = repo.language || 'Experiment';
      const color = languageColors[languageName] || 'var(--accent)';
      return `<a class="project-card" style="--card-index:${index};--lang-color:${color}" href="${safeText(repo.html_url)}" target="_blank" rel="noreferrer">
        <div class="project-top"><span class="project-number">PROJECT / ${String(index + 1).padStart(2, '0')}</span><span class="project-arrow" aria-hidden="true">↗</span></div>
        <h3>${safeText(repo.name)}</h3><p>${safeText(repo.description || 'A small experiment, built in the open.')}</p>
        <div class="project-footer"><span class="project-language">${safeText(languageName)}</span>${repo.stargazers_count ? `<span class="project-language">★ ${repo.stargazers_count}</span>` : ''}<span class="project-updated">Updated ${safeText(timeAgo(repo.pushed_at))}</span></div>
      </a>`;
    }).join('');
  }

  async function loadRepos() {
    repos.setAttribute('aria-busy', 'true');
    repos.innerHTML = '<div class="project-skeleton"></div><div class="project-skeleton"></div><div class="project-skeleton"></div>';
    try {
      const response = await fetch(`https://api.github.com/users/${USER}/repos?sort=pushed&per_page=100`, { headers: { Accept: 'application/vnd.github+json' } });
      if (!response.ok) throw new Error('GitHub API did not respond');
      const data = await response.json();
      allProjects = data.filter(repo => !repo.fork && !repo.archived).sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));
      repoCount.textContent = `${allProjects.length} public projects · live from GitHub`;
      const stars = allProjects.reduce((sum, repo) => sum + repo.stargazers_count, 0);
      $('#stat-repos').textContent = allProjects.length;
      $('#stat-stars').textContent = stars;
      populateLanguages();
      visibleLimit = PAGE_SIZE;
      renderProjects();
    } catch (error) {
      repoCount.textContent = 'GitHub is taking a breather';
      repos.innerHTML = `<p class="empty-state">Projects couldn’t load right now. <button class="retry-button" type="button" id="retry-repos">Try again</button>, or <a href="https://github.com/${USER}?tab=repositories" target="_blank" rel="noreferrer">browse GitHub ↗</a>.</p>`;
      $('#retry-repos')?.addEventListener('click', loadRepos);
    } finally {
      repos.setAttribute('aria-busy', 'false');
    }
  }

  async function loadProfileStats() {
    try {
      const response = await fetch(`https://api.github.com/users/${USER}`, { headers: { Accept: 'application/vnd.github+json' } });
      if (!response.ok) return;
      const profile = await response.json();
      $('#stat-followers').textContent = profile.followers ?? '—';
      $('#stat-repos').textContent = profile.public_repos ?? '—';
    } catch (_) { /* profile numbers are decorative; project listing has its own fallback */ }
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      $('#copy-hint').textContent = 'Email copied to clipboard.';
      toast('Email copied');
    } catch (_) {
      $('#copy-hint').textContent = `Copy it manually: ${EMAIL}`;
    }
  }

  searchInput?.addEventListener('input', () => { visibleLimit = PAGE_SIZE; renderProjects(); });
  languageFilter?.addEventListener('change', () => { visibleLimit = PAGE_SIZE; renderProjects(); });
  sortSelect?.addEventListener('change', () => { visibleLimit = PAGE_SIZE; renderProjects(); });
  loadMoreButton?.addEventListener('click', () => { visibleLimit += PAGE_SIZE; renderProjects(); });
  $('#copy-email')?.addEventListener('click', copyEmail);
  document.addEventListener('keydown', event => {
    if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      event.preventDefault();
      searchInput?.focus();
    }
  });

  function updateLocalTime() {
    const time = $('#local-time');
    if (time) time.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
  }
  updateLocalTime();
  setInterval(updateLocalTime, 60000);
  loadRepos();
  loadProfileStats();
  $('#year').textContent = new Date().getFullYear();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.14 });
    revealItems.forEach(item => observer.observe(item));
  } else revealItems.forEach(item => item.classList.add('visible'));

  const progress = $('#scroll-progress');
  if (progress) {
    let scheduled = false;
    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
      scheduled = false;
    };
    window.addEventListener('scroll', () => {
      if (!scheduled) { window.requestAnimationFrame(updateProgress); scheduled = true; }
    }, { passive: true });
    updateProgress();
  }
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    repos.addEventListener('pointermove', event => {
      const card = event.target.closest('.project-card');
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--pointer-x', `${event.clientX - rect.left}px`);
      card.style.setProperty('--pointer-y', `${event.clientY - rect.top}px`);
    });
  }
})();
