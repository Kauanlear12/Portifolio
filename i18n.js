/*
 * Tradução PT / EN.
 * Os textos em português ficam no próprio index.html (marcados com data-i18n).
 * Aqui ficam as versões em inglês e os textos usados pelos scripts.
 * O idioma escolhido fica salvo; na primeira visita segue o idioma do navegador.
 */

const EN = {
  'meta.title': 'Kauan Leardini Garcia · C# .NET Developer',
  'meta.description': 'Portfolio of Kauan Leardini Garcia, C#, .NET and SQL Server developer.',

  'lang.toggle': 'Switch language to Portuguese',
  'theme.toggle': 'Toggle theme',
  'nav.about': 'About',
  'nav.projects': 'Projects',
  'nav.contact': 'Contact',

  'hero.eyebrow': "Hi, I'm",
  'hero.lead': '<strong>C# .NET</strong> and <strong>SQL Server</strong> developer. I build robust APIs and back-end systems, from the data model to delivery.',
  'hero.tags': 'Main technologies',
  'hero.scroll': 'Scroll down',
  'cta.projects': 'View projects',
  'cta.talk': 'Get in touch',

  'about.title': '<span class="mono num">01.</span> About me',
  'about.p1': "I'm a back-end developer working every day with <strong>C#</strong>, <strong>.NET</strong> and <strong>SQL Server</strong>. I enjoy turning business rules into well-structured systems: REST APIs, well-modeled databases and code that is easy to maintain.",
  'about.p2': 'I build with ASP.NET Core Web API and Entity Framework Core, write T-SQL queries and stored procedures, and care about architecture, performance and best practices. I keep learning to get better with every project.',
  'about.code': 'Code example',
  'code.csTab': 'Developer.cs',
  'code.sqlTab': 'Projects.sql',
  'code.cs': `<span class="k">public class</span> <span class="t">Developer</span>
{
    <span class="k">public string</span> Name =&gt; <span class="s">"Kauan Garcia"</span>;
    <span class="k">public string</span> Role =&gt; <span class="s">".NET Dev"</span>;

    <span class="k">public</span> <span class="t">string</span>[] Stack =&gt;
    [
        <span class="s">"C#"</span>, <span class="s">"ASP.NET Core"</span>, <span class="s">"EF Core"</span>,
        <span class="s">"SQL Server"</span>, <span class="s">"T-SQL"</span>, <span class="s">"Git"</span>
    ];

    <span class="k">public bool</span> Available =&gt; <span class="k">true</span>;
}`,
  'code.sql': `<span class="k">SELECT TOP</span> (<span class="n">5</span>)
    p.Name,
    p.Technology,
    p.UpdatedAt
<span class="k">FROM</span> dbo.Projects <span class="k">AS</span> p
<span class="k">WHERE</span> p.Author = <span class="s">N'Kauan'</span>
  <span class="k">AND</span> p.Technology <span class="k">IN</span> (<span class="s">N'C#'</span>, <span class="s">N'SQL Server'</span>)
<span class="k">ORDER BY</span> p.UpdatedAt <span class="k">DESC</span>;

<span class="c">-- (5 rows affected) ✓</span>`,

  'stack.rest': 'REST APIs',
  'stack.db': 'Databases',
  'stack.modeling': 'Relational modeling',
  'stack.optimization': 'Query optimization',
  'stack.tools': 'Tools',

  'projects.title': '<span class="mono num">03.</span> Projects',
  'projects.sub': 'Loaded straight from my <a href="https://github.com/Kauanlear12" target="_blank" rel="noopener">GitHub</a>: every new public project shows up here automatically.',
  'projects.all': 'See all on GitHub ↗',
  'contact.title': '<span class="mono num">04.</span> Contact',
  'contact.lead': 'Got an interesting project or just want to chat? My inbox is open.',
  'footer.made': 'built with three.js',

  // usados pelos scripts
  'proj.code': 'Code',
  'proj.live': 'Live demo ↗',
  'proj.noDesc': 'Project published on my GitHub.',
  'proj.error': "Couldn't load the projects right now.",
  'proj.seeGithub': 'See on GitHub ↗',
  'proj.open': 'Open project',
  'proj.github': 'View code on GitHub',
  'proj.newTab': 'Open in new tab ↗',
  'proj.close': 'Close',
  'proj.loading': 'Loading…',
  'proj.notLive': "This project doesn't have an online version yet — here's its README.",
  'proj.readmeErr': "No README for this project yet — check the code on GitHub.",
  'buddy.hint': 'click or drag me! ✦',
  'buddy.label': 'Mini Kauan: click to cast magic or drag to fly',
};

// Textos dos scripts em português (os da página vêm do próprio HTML)
const PT = {
  'meta.title': document.title,
  'meta.description': document.querySelector('meta[name="description"]')?.content || '',
  'proj.code': 'Código',
  'proj.live': 'Ver online ↗',
  'proj.noDesc': 'Projeto publicado no meu GitHub.',
  'proj.error': 'Não foi possível carregar os projetos agora.',
  'proj.seeGithub': 'Ver no GitHub ↗',
  'proj.open': 'Abrir projeto',
  'proj.github': 'Ver código no GitHub',
  'proj.newTab': 'Abrir em nova aba ↗',
  'proj.close': 'Fechar',
  'proj.loading': 'Carregando…',
  'proj.notLive': 'Este projeto ainda não tem versão online — aqui está o README dele.',
  'proj.readmeErr': 'Este projeto ainda não tem README — veja o código no GitHub.',
  'buddy.hint': 'clica ou arrasta! ✦',
  'buddy.label': 'Mini Kauan: clique para soltar magia ou arraste para voar',
};

// Guarda os textos originais (português) do HTML
document.querySelectorAll('[data-i18n]').forEach((el) => { PT[el.dataset.i18n] = el.innerHTML; });
document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
  el.dataset.i18nAttr.split(';').forEach((pair) => {
    const [attr, key] = pair.split(':');
    PT[key] = el.getAttribute(attr);
  });
});

const DICT = { pt: PT, en: EN };
const root = document.documentElement;

function detect() {
  try {
    const saved = localStorage.getItem('lang');
    if (saved === 'pt' || saved === 'en') return saved;
  } catch {}
  return (navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

export let lang = detect();
export const t = (key) => DICT[lang][key] ?? PT[key] ?? key;
export const locale = () => (lang === 'en' ? 'en-US' : 'pt-BR');

function apply() {
  root.lang = locale();
  root.dataset.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(';').forEach((pair) => {
      const [attr, key] = pair.split(':');
      el.setAttribute(attr, t(key));
    });
  });
  document.title = t('meta.title');
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'));
}

export function setLang(next) {
  if (next === lang) return;
  lang = next;
  try { localStorage.setItem('lang', lang); } catch {}
  apply();
  window.dispatchEvent(new CustomEvent('lang:change', { detail: { lang } }));
}

if (lang !== 'pt') apply();
else root.dataset.lang = 'pt';

document.getElementById('lang-toggle')?.addEventListener('click', () => setLang(lang === 'pt' ? 'en' : 'pt'));
