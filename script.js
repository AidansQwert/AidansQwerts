(() => {
  'use strict';
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const root = document.documentElement;
  const USER = 'AidansQwert';
  const themeButtons = [...document.querySelectorAll('[data-theme-choice]')];
  const themes = ['studio', 'ocean', 'citrus'];
  const languageColors = { JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5', HTML: '#e34c26', CSS: '#563d7c', Shell: '#89e051', 'C++': '#f34b7d', Go: '#00ADD8', Rust: '#dea584', Java: '#b07219' };
  let toastTimer;

  function setTheme(theme) {
    if (!themes.includes(theme)) theme = 'studio';
    const apply = () => {
      root.dataset.theme = theme;
      themeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.themeChoice === theme)));
      try { localStorage.setItem('kays-theme', theme); } catch (_) { /* storage may be disabled */ }
    };
    if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.startViewTransition(apply);
    } else apply();
  }
  setTheme(root.dataset.theme || 'studio');
  themeButtons.forEach(button => button.addEventListener('click', () => setTheme(button.dataset.themeChoice)));

  function toast(message) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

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
  async function loadRepos() {
    repos.setAttribute('aria-busy', 'true');
    repos.innerHTML = '<div class="project-skeleton"></div><div class="project-skeleton"></div><div class="project-skeleton"></div>';
    try {
      const response = await fetch(`https://api.github.com/users/${USER}/repos?sort=pushed&per_page=100`, { headers: { Accept: 'application/vnd.github+json' } });
      if (!response.ok) throw new Error('GitHub API did not respond');
      const data = await response.json();
      const projects = data.filter(repo => !repo.fork && !repo.archived).sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at)).slice(0, 6);
      repoCount.textContent = `${projects.length} selected projects · live from GitHub`;
      if (!projects.length) {
        repos.innerHTML = '<p class="empty-state">No public repositories to show just yet. <a href="https://github.com/AidansQwert?tab=repositories" target="_blank" rel="noreferrer">Visit my GitHub profile ↗</a></p>';
        return;
      }
      repos.innerHTML = projects.map((repo, index) => {
        const language = repo.language || 'Experiment';
        const color = languageColors[language] || 'var(--accent)';
        return `<a class="project-card" style="--card-index:${index};--lang-color:${color}" href="${safeText(repo.html_url)}" target="_blank" rel="noreferrer">
          <div class="project-top"><span class="project-number">PROJECT / ${String(index + 1).padStart(2, '0')}</span><span class="project-arrow" aria-hidden="true">↗</span></div>
          <h3>${safeText(repo.name)}</h3><p>${safeText(repo.description || 'A small experiment, built in the open.')}</p>
          <div class="project-footer"><span class="project-language">${safeText(language)}</span>${repo.stargazers_count ? `<span class="project-language">★ ${repo.stargazers_count}</span>` : ''}<span class="project-updated">Updated ${safeText(timeAgo(repo.pushed_at))}</span></div>
        </a>`;
      }).join('');
    } catch (error) {
      repoCount.textContent = 'GitHub is taking a breather';
      repos.innerHTML = `<p class="empty-state">Projects couldn’t load right now. <button class="retry-button" type="button" id="retry-repos">Try again</button>, or <a href="https://github.com/${USER}?tab=repositories" target="_blank" rel="noreferrer">browse GitHub ↗</a>.</p>`;
      $('#retry-repos')?.addEventListener('click', loadRepos);
    } finally {
      repos.setAttribute('aria-busy', 'false');
    }
  }
  loadRepos();

  $('#year').textContent = new Date().getFullYear();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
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
