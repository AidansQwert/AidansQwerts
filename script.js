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
    root.dataset.theme = theme;
    themeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.themeChoice === theme)));
    try { localStorage.setItem('kays-theme', theme); } catch (_) { /* storage may be disabled */ }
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

  const dateFormat = new Intl.RelativeTimeFormat('id', { numeric: 'auto' });
  function timeAgo(date) {
    const seconds = (new Date(date).getTime() - Date.now()) / 1000;
    for (const [unit, size] of [['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60]]) {
      if (Math.abs(seconds) >= size) return dateFormat.format(Math.round(seconds / size), unit);
    }
    return 'baru saja';
  }
  function safeText(value) { return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]); }

  const repos = $('#repos');
  const repoCount = $('#repo-count');
  async function loadRepos() {
    repos.setAttribute('aria-busy', 'true');
    repos.innerHTML = '<div class="project-skeleton"></div><div class="project-skeleton"></div><div class="project-skeleton"></div>';
    try {
      const response = await fetch(`https://api.github.com/users/${USER}/repos?sort=pushed&per_page=100`, { headers: { Accept: 'application/vnd.github+json' } });
      if (!response.ok) throw new Error('GitHub API tidak merespons');
      const data = await response.json();
      const projects = data.filter(repo => !repo.fork && !repo.archived).sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at)).slice(0, 6);
      repoCount.textContent = `${projects.length} proyek pilihan · diperbarui otomatis dari GitHub`;
      if (!projects.length) {
        repos.innerHTML = '<p class="empty-state">Belum ada repositori publik untuk ditampilkan. <a href="https://github.com/AidansQwert?tab=repositories" target="_blank" rel="noreferrer">Lihat profil GitHub ↗</a></p>';
        return;
      }
      repos.innerHTML = projects.map((repo, index) => {
        const language = repo.language || 'Eksperimen';
        const color = languageColors[language] || 'var(--accent)';
        return `<a class="project-card" style="--card-index:${index};--lang-color:${color}" href="${safeText(repo.html_url)}" target="_blank" rel="noreferrer">
          <div class="project-top"><span class="project-number">PROJECT / ${String(index + 1).padStart(2, '0')}</span><span class="project-arrow" aria-hidden="true">↗</span></div>
          <h3>${safeText(repo.name)}</h3><p>${safeText(repo.description || 'Eksperimen kecil yang dibuat terbuka di GitHub.')}</p>
          <div class="project-footer"><span class="project-language">${safeText(language)}</span>${repo.stargazers_count ? `<span class="project-language">★ ${repo.stargazers_count}</span>` : ''}<span class="project-updated">Update ${safeText(timeAgo(repo.pushed_at))}</span></div>
        </a>`;
      }).join('');
    } catch (error) {
      repoCount.textContent = 'Koneksi GitHub sedang tidak tersedia';
      repos.innerHTML = `<p class="empty-state">Proyeknya belum bisa dimuat sekarang. <button class="retry-button" type="button" id="retry-repos">Coba lagi</button> atau <a href="https://github.com/${USER}?tab=repositories" target="_blank" rel="noreferrer">buka GitHub ↗</a>.</p>`;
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
  } else {
    revealItems.forEach(item => item.classList.add('visible'));
  }
})();
