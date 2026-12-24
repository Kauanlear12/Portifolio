/*
 * Projetos carregados automaticamente do GitHub.
 * Todo repositório público novo aparece no site sem precisar editar nada.
 *
 * Dicas para cada projeto ficar bonito aqui:
 *  - Descrição: preencha o "About" do repositório no GitHub.
 *  - Prévia: em Settings > General > Social preview, envie um print do projeto.
 *    Sem isso, o GitHub gera uma imagem padrão com o nome do repositório.
 *  - Link "Ver online": preencha o campo "Website" do repositório
 *    (ou ative o GitHub Pages, que é detectado sozinho).
 *  - Tags: adicione "topics" no repositório.
 *  - Para esconder um repositório do site, adicione o topic "hide-portfolio".
 */

import { t, locale } from './i18n.js';

const USER = 'Kauanlear12';
const MAX_PROJECTS = 9;
const CACHE_KEY = 'gh-repos-v1';
const CACHE_TTL = 30 * 60 * 1000; // 30 min: evita o limite de requisições da API

const LANG_COLORS = {
  JavaScript: '#f1e05a', TypeScript: '#3178c6', TSQL: '#e38c00', Python: '#3572A5', 'C#': '#178600',
  Java: '#b07219', HTML: '#e34c26', CSS: '#663399', EJS: '#a91e50', PHP: '#4F5D95',
  Go: '#00ADD8', Rust: '#dea584', 'C++': '#f34b7d', C: '#555555', Vue: '#41b883',
  Dart: '#00B4AB', Kotlin: '#A97BFF', Swift: '#F05138', Shell: '#89e051', Ruby: '#701516',
};

const grid = document.getElementById('projects-grid');

// Linguagens em destaque no portfólio (aparecem primeiro)
const FOCUS_LANGS = ['C#', 'TSQL', 'PLpgSQL'];
const focus = (r) => (FOCUS_LANGS.includes(r.language) ? 1 : 0);

const esc = (str = '') =>
  String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// "Projeto-de-Previs-o-do-Tempo" -> "Projeto de Previs o do Tempo"
const prettyName = (name) => name.replace(/[-_]+/g, ' ').trim();

async function fetchRepos() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
    if (cached && Date.now() - cached.time < CACHE_TTL) return cached.repos;
  } catch { /* cache inválido: ignora */ }

  const res = await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&sort=pushed`, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (!res.ok) throw new Error(`GitHub respondeu ${res.status}`);
  const repos = await res.json();
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), repos })); } catch {}
  return repos;
}

function liveUrl(repo) {
  if (repo.homepage) return repo.homepage.startsWith('http') ? repo.homepage : `https://${repo.homepage}`;
  if (repo.has_pages) return `https://${USER.toLowerCase()}.github.io/${repo.name}/`;
  return null;
}

function card(repo, i) {
  const live = liveUrl(repo);
  const preview = `https://opengraph.githubassets.com/${new Date(repo.pushed_at).getTime()}/${USER}/${repo.name}`;
  const tags = [...(repo.topics || [])].slice(0, 4);
  const updated = new Date(repo.pushed_at).toLocaleDateString(locale(), { month: 'short', year: 'numeric' });
  const lang = repo.language
    ? `<span class="lang"><i style="background:${LANG_COLORS[repo.language] || 'var(--muted)'}"></i>${esc(repo.language)}</span>`
    : '';

  return `
    <article class="card project" style="--i:${i}">
      <a class="preview" href="${live || repo.html_url}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">
        <img src="${preview}" alt="" loading="lazy" onerror="this.parentElement.classList.add('no-img')" />
      </a>
      <div class="card-body">
        <div class="card-top mono">
          ${lang}
          <span>${updated}${repo.stargazers_count ? ` · ★ ${repo.stargazers_count}` : ''}</span>
        </div>
        <h3>${esc(prettyName(repo.name))}</h3>
        <p>${esc(repo.description || t('proj.noDesc'))}</p>
        ${tags.length ? `<ul class="tags mono">${tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        <div class="card-links">
          <a href="${repo.html_url}" target="_blank" rel="noopener" class="link-code">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.2-3.1-.1-.4-.5-1.6.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.6 18.3 5 18.3 5c.6 1.6.2 2.8.1 3.2.8.8 1.2 1.9 1.2 3.1 0 4.7-2.8 5.7-5.5 6 .4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5z"/></svg>
            ${t('proj.code')}
          </a>
          ${live ? `<a href="${esc(live)}" target="_blank" rel="noopener" class="link-live">${t('proj.live')}</a>` : ''}
        </div>
      </div>
    </article>`;
}

function showError() {
  grid.innerHTML = `
    <div class="projects-error">
      <p>${t('proj.error')}</p>
      <a class="btn ghost" href="https://github.com/${USER}?tab=repositories" target="_blank" rel="noopener">${t('proj.seeGithub')}</a>
    </div>`;
}

(async () => {
  try {
    const repos = (await fetchRepos())
      .filter((r) => !r.fork && !r.archived && r.name.toLowerCase() !== USER.toLowerCase())
      .filter((r) => !(r.topics || []).includes('hide-portfolio'))
      // Projetos C#/SQL primeiro; dentro de cada grupo, os mais recentes
      .sort((a, b) => focus(b) - focus(a) || new Date(b.pushed_at) - new Date(a.pushed_at))
      .slice(0, MAX_PROJECTS);

    if (!repos.length) return showError();
    const render = () => { grid.innerHTML = repos.map(card).join(''); };
    render();
    window.addEventListener('lang:change', render); // refaz os cards no novo idioma
  } catch (err) {
    console.warn('[projetos]', err);
    showError();
    window.addEventListener('lang:change', showError);
  }
})();
