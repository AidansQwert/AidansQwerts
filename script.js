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
  const collator = new Intl.Collator('en', { sensitivity: 'base', numeric: true });

  function toast(message) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }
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

  function populateLanguages() {
    const languages = [...new Set(allProjects.map(repo => repo.language).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    languageFilter.innerHTML = '<option value="">All languages</option>' + languages.map(language => `<option value="${safeText(language)}">${safeText(language)}</option>`).join('');
  }
  function renderProjects() {
    const query = searchInput.value.trim().toLowerCase();
    const language = languageFilter.value;
    const sort = sortSelect.value;
    const filtered = allProjects.filter(repo => (!language || repo.language === language) && `${repo.name} ${repo.description || ''} ${repo.language || ''}`.toLowerCase().includes(query));
    if (sort === 'stars') filtered.sort((a, b) => b.stargazers_count - a.stargazers_count || new Date(b.pushed_at) - new Date(a.pushed_at));
    if (sort === 'name') filtered.sort((a, b) => collator.compare(a.name, b.name));
    const shown = filtered.slice(0, visibleLimit);
    resultsLabel.textContent = filtered.length ? `Showing ${shown.length} of ${filtered.length}` : 'No matches';
    loadMoreButton.hidden = shown.length >= filtered.length;
    if (!shown.length) {
      repos.innerHTML = '<p class="empty-state">No projects match that search. <button class="retry-button" type="button" id="clear-project-filters">Clear filters</button></p>';
      $('#clear-project-filters')?.addEventListener('click', () => { searchInput.value = ''; languageFilter.value = ''; sortSelect.value = 'recent'; visibleLimit = PAGE_SIZE; renderProjects(); searchInput.focus(); });
      return;
    }
    repos.innerHTML = shown.map((repo, index) => {
      const language = repo.language || 'Experiment';
      return `<a class="project-card" style="--card-index:${index};--lang-color:${languageColors[language] || 'var(--accent)'}" href="${safeText(repo.html_url)}" target="_blank" rel="noreferrer"><div class="project-top"><span class="project-number">PROJECT / ${String(index + 1).padStart(2, '0')}</span><span class="project-arrow" aria-hidden="true">↗</span></div><h3>${safeText(repo.name)}</h3><p>${safeText(repo.description || 'A small experiment, built in the open.')}</p><div class="project-footer"><span class="project-language">${safeText(language)}</span>${repo.stargazers_count ? `<span class="project-language">★ ${repo.stargazers_count}</span>` : ''}<span class="project-updated">Updated ${safeText(timeAgo(repo.pushed_at))}</span></div></a>`;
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
      $('#stat-stars').textContent = allProjects.reduce((sum, repo) => sum + repo.stargazers_count, 0);
      $('#stat-repos').textContent = allProjects.length;
      populateLanguages();
      visibleLimit = PAGE_SIZE;
      renderProjects();
    } catch (_) {
      repoCount.textContent = 'GitHub is taking a breather';
      repos.innerHTML = `<p class="empty-state">Projects couldn’t load right now. <button class="retry-button" type="button" id="retry-repos">Try again</button>, or <a href="https://github.com/${USER}?tab=repositories" target="_blank" rel="noreferrer">browse GitHub ↗</a>.</p>`;
      $('#retry-repos')?.addEventListener('click', loadRepos);
    } finally { repos.setAttribute('aria-busy', 'false'); }
  }
  async function loadProfileStats() {
    try {
      const response = await fetch(`https://api.github.com/users/${USER}`, { headers: { Accept: 'application/vnd.github+json' } });
      if (!response.ok) return;
      const profile = await response.json();
      $('#stat-followers').textContent = profile.followers ?? '—';
      $('#stat-repos').textContent = profile.public_repos ?? '—';
    } catch (_) { /* profile numbers are optional */ }
  }
  async function copyEmail() {
    try { await navigator.clipboard.writeText(EMAIL); $('#copy-hint').textContent = 'Email copied to clipboard.'; toast('Email copied'); }
    catch (_) { $('#copy-hint').textContent = `Copy it manually: ${EMAIL}`; }
  }
  async function shareSite() {
    const data = { title: document.title, text: 'A little corner of the internet by Kays.', url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); toast('Site link copied'); }
    } catch (error) {
      if (error.name !== 'AbortError') toast('Could not share right now');
    }
  }

  searchInput.addEventListener('input', () => { visibleLimit = PAGE_SIZE; renderProjects(); });
  languageFilter.addEventListener('change', () => { visibleLimit = PAGE_SIZE; renderProjects(); });
  sortSelect.addEventListener('change', () => { visibleLimit = PAGE_SIZE; renderProjects(); });
  loadMoreButton.addEventListener('click', () => { visibleLimit += PAGE_SIZE; renderProjects(); });
  $('#copy-email')?.addEventListener('click', copyEmail);
  $('#share-site')?.addEventListener('click', shareSite);

  const palette = $('#command-palette');
  const paletteSearch = $('#palette-search');
  const paletteItems = $('#palette-items');
  const actions = [
    ...themeButtons.map(button => ({ label: `Switch theme: ${button.title}`, run: () => setTheme(button.dataset.themeChoice) })),
    { label: 'Go to projects', run: () => location.hash = 'work' },
    { label: 'Go to about', run: () => location.hash = 'about' },
    { label: 'Go to activity', run: () => location.hash = 'activity' },
    { label: 'Go to contact', run: () => location.hash = 'contact' },
    { label: 'Copy email address', run: copyEmail },
    { label: 'Share this site', run: shareSite },
    { label: 'Open GitHub profile', run: () => window.open(`https://github.com/${USER}`, '_blank', 'noopener,noreferrer') }
  ];
  let paletteMatches = actions;
  let paletteIndex = 0;
  function renderPalette() {
    const search = paletteSearch.value.trim().toLowerCase();
    paletteMatches = actions.filter(action => action.label.toLowerCase().includes(search));
    paletteIndex = Math.min(paletteIndex, Math.max(0, paletteMatches.length - 1));
    paletteItems.innerHTML = paletteMatches.length ? paletteMatches.map((action, index) => `<li role="option" id="palette-option-${index}" aria-selected="${index === paletteIndex}" data-index="${index}">${safeText(action.label)}<span>↵</span></li>`).join('') : '<li class="palette-empty">No matching actions.</li>';
  }
  function openPalette() { paletteSearch.value = ''; paletteIndex = 0; renderPalette(); palette.showModal(); paletteSearch.focus(); }
  function runPaletteAction(index) { const action = paletteMatches[index]; if (action) { palette.close(); action.run(); } }
  $('#open-palette')?.addEventListener('click', openPalette);
  paletteSearch.addEventListener('input', () => { paletteIndex = 0; renderPalette(); });
  paletteSearch.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); paletteIndex = (paletteIndex + (event.key === 'ArrowDown' ? 1 : -1) + paletteMatches.length) % paletteMatches.length; renderPalette(); }
    if (event.key === 'Enter') { event.preventDefault(); runPaletteAction(paletteIndex); }
  });
  paletteItems.addEventListener('click', event => { const item = event.target.closest('[data-index]'); if (item) runPaletteAction(Number(item.dataset.index)); });
  palette.addEventListener('click', event => { if (event.target === palette) palette.close(); });

  document.addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); palette.open ? palette.close() : openPalette(); return; }
    if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { event.preventDefault(); searchInput.focus(); }
  });
  function updateLocalTime() {
    const time = $('#local-time');
    if (time) time.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
  }
  updateLocalTime(); setInterval(updateLocalTime, 60000);
  loadRepos(); loadProfileStats();
  const year = $('#year'); if (year) year.textContent = new Date().getFullYear();

  async function loadActivity() {
    const feed = $('#activity-feed');
    if (!feed) return;
    try {
      const response = await fetch(`https://api.github.com/users/${USER}/events/public?per_page=8`, { headers: { Accept: 'application/vnd.github+json' } });
      if (!response.ok) throw new Error('Activity unavailable');
      const events = (await response.json()).filter(event => ['PushEvent', 'CreateEvent', 'PullRequestEvent', 'IssuesEvent', 'ReleaseEvent', 'WatchEvent'].includes(event.type)).slice(0, 5);
      if (!events.length) { feed.innerHTML = `<p class="activity-empty">Nothing public to show right now. <a href="https://github.com/${USER}" target="_blank" rel="noreferrer">Visit GitHub ↗</a></p>`; return; }
      const descriptions = {
        PushEvent: event => `Pushed ${event.payload.commits?.length || 1} update${(event.payload.commits?.length || 1) === 1 ? '' : 's'}`,
        CreateEvent: event => `Created ${event.payload.ref_type || 'something new'}`,
        PullRequestEvent: event => `${event.payload.action || 'Updated'} a pull request`,
        IssuesEvent: event => `${event.payload.action || 'Updated'} an issue`,
        ReleaseEvent: () => 'Published a release',
        WatchEvent: () => 'Starred a repository'
      };
      feed.innerHTML = events.map(event => {
        const repoUrl = `https://github.com/${event.repo.name}`;
        const detail = descriptions[event.type]?.(event) || 'Worked on a project';
        const commit = event.type === 'PushEvent' ? event.payload.commits?.at(-1)?.message : '';
        return `<a class="activity-item" href="${safeText(repoUrl)}" target="_blank" rel="noreferrer"><span class="activity-mark" aria-hidden="true">${event.type === 'PushEvent' ? '↗' : event.type === 'WatchEvent' ? '☆' : '✳'}</span><span class="activity-copy"><b>${safeText(detail)}</b><span>${safeText(event.repo.name)}${commit ? ` · ${safeText(commit.split('\\n')[0])}` : ''}</span></span><time datetime="${safeText(event.created_at)}">${safeText(timeAgo(event.created_at))}</time></a>`;
      }).join('');
    } catch (_) { feed.innerHTML = `<p class="activity-empty">Live activity is taking a break. <a href="https://github.com/${USER}?tab=activity" target="_blank" rel="noreferrer">See GitHub activity ↗</a></p>`; }
  }
  loadActivity();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: 0.14 });
    revealItems.forEach(item => observer.observe(item));
  } else revealItems.forEach(item => item.classList.add('visible'));

  const progress = $('#scroll-progress');
  if (progress) {
    let scheduled = false;
    const updateProgress = () => { const max = document.documentElement.scrollHeight - window.innerHeight; progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`; scheduled = false; };
    window.addEventListener('scroll', () => { if (!scheduled) { window.requestAnimationFrame(updateProgress); scheduled = true; } }, { passive: true });
    updateProgress();
  }
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    repos.addEventListener('pointermove', event => { const card = event.target.closest('.project-card'); if (!card) return; const rect = card.getBoundingClientRect(); card.style.setProperty('--pointer-x', `${event.clientX - rect.left}px`); card.style.setProperty('--pointer-y', `${event.clientY - rect.top}px`); });
  }
})();
