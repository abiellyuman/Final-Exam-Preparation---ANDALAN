import { icon } from './icons.js';
import { pramModules, pramQuestions } from './content/pram.js';
import { bimoModules, bimoQuestions } from './content/bimo.js';
import { createPractice } from './practice.js';
import { renderLab, attachLab } from './labs.js';

const pages = {
  final: {
    name: 'Final exam prep',
    nav: 'Final exam',
    scope: 'SEMESTER REVIEW  /  WEEKS 08–12',
    description: 'Work through the key ideas from Pak Pram and Pak Bimo, then see what sticks with flashcards and a mock exam.',
    modules: [...pramModules, ...bimoModules],
    questions: [...pramQuestions, ...bimoQuestions],
  },
  quiz: {
    name: 'Pak Bimo quiz prep',
    nav: 'Pak Bimo quiz',
    scope: 'TOMORROW’S QUIZ  /  WEEKS 11–12',
    description: 'Learn how simulation data guides design decisions and how flight data helps identify unstable approaches. Then practise both with a dedicated mock quiz.',
    modules: bimoModules,
    questions: bimoQuestions,
  },
};
const storageKey = 'andalan-study-studio-v1';
const app = document.querySelector('#app');
let state = loadState();
let route = readRoute();

const practice = createPractice({
  getContext: () => {
    const { page, mode } = route;
    return {
      page,
      mode,
      modules: pages[page].modules,
      questions: pages[page].questions,
      progress: state.results,
      saveResult: (score, reviewModules = []) => {
        const previous = state.results[page];
        state.results[page] = {
          best: Math.max(previous?.best ?? 0, score),
          attempts: (previous?.attempts ?? 0) + 1,
          reviewModules,
        };
        saveState();
      },
    };
  },
  onChange: refresh,
});

function loadState() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    return {
      reviewed: Array.isArray(stored?.reviewed) ? stored.reviewed : [],
      results: stored?.results ?? {},
    };
  } catch {
    return { reviewed: [], results: {} };
  }
}

function saveState() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* State still works for this visit. */ }
}

function readRoute() {
  const [candidate, subpage, module] = location.hash.slice(1).split('/');
  const page = candidate === 'quiz' ? 'quiz' : 'final';
  if (subpage === 'module' && pages[page].modules.some(item => item.id === module)) {
    return { page, mode: 'module', module };
  }
  const mode = ['flashcards', 'mock', 'sources'].includes(subpage) ? subpage : 'overview';
  return { page, mode };
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

const href = (page, mode, module) => `#${page}${mode && mode !== 'overview' ? '/' + mode : ''}${module ? '/' + module : ''}`;
const pdfHref = (path, page) => `${path.split('/').map(encodeURIComponent).join('/')}${page ? '#page=' + page : ''}`;
const instructor = item => Number(item.week) < 11 ? 'Pak Pram' : 'Pak Bimo';
const mockName = page => page === 'quiz' ? 'Mock quiz' : 'Mock exam';

function navItem({ label, target, glyph, active, extra = '' }) {
  return `<a class="nav-link${active ? ' is-active' : ''}" href="${target}" ${active ? 'aria-current="page"' : ''}>
    ${icon(glyph, 19)}<span>${label}</span>${extra}
  </a>`;
}

function sidebar(page) {
  const total = pages[page].modules.length;
  const count = pages[page].modules.filter(item => state.reviewed.includes(item.id)).length;
  return `<aside id="sidebar" class="sidebar">
    <a class="brand" href="#final">
      <img src="assets/favicon.svg" width="38" height="38" alt="">
      <span><strong>ANDALAN</strong><small>Study Studio</small></span>
    </a>
    <nav class="side-nav" aria-label="Main navigation">
      <div class="nav-group">
        <p class="eyebrow">Study tracks</p>
        ${navItem({ label: 'Final exam', target: '#final', glyph: 'cap', active: page === 'final' })}
        ${navItem({ label: 'Pak Bimo quiz', target: '#quiz', glyph: 'bolt', active: page === 'quiz', extra: '<small class="nav-badge">Tomorrow</small>' })}
      </div>
      <div class="nav-group">
        <p class="eyebrow">Study tools</p>
        ${navItem({ label: 'Flashcards', target: href(page, 'flashcards'), glyph: 'layers', active: route.mode === 'flashcards' })}
        ${navItem({ label: mockName(page), target: href(page, 'mock'), glyph: 'clipboard', active: route.mode === 'mock' })}
        ${navItem({ label: 'Lecture PDFs', target: href(page, 'sources'), glyph: 'book', active: route.mode === 'sources' })}
      </div>
    </nav>
    <div class="side-progress">
      <div class="progress-title">${icon('target', 17)} <strong>Study progress</strong></div>
      <progress value="${count}" max="${total}" aria-label="Modules reviewed"></progress>
      <p><b>${count} of ${total}</b> modules reviewed</p>
    </div>
  </aside>`;
}

function header(page) {
  return `<header class="topbar">
    <div class="topbar-inner">
      <button type="button" class="menu-toggle icon-button" aria-controls="sidebar" aria-expanded="false" aria-label="Open navigation">${icon('menu', 23)}</button>
      <div class="breadcrumb"><span>Study Studio</span>${icon('chevron', 14)}<strong>${pages[page].nav}</strong></div>
      <a class="top-source" href="${href(page, 'sources')}">${icon('book', 16)} <span>Lecture PDFs</span>${icon('external', 14)}</a>
    </div>
  </header>`;
}

function hero(page) {
  const current = pages[page];
  const next = current.modules.find(item => !state.reviewed.includes(item.id));
  const started = next?.id !== current.modules[0].id;
  const action = next ? (started ? 'Continue studying' : 'Start studying') : 'Review modules';
  return `<section class="hero hero-${page}" aria-labelledby="page-heading">
    <div class="hero-content">
      <p class="hero-kicker">${icon(page === 'quiz' ? 'bolt' : 'cap', 16)} ${current.scope}</p>
      <h1 id="page-heading">${current.name}</h1>
      <p class="hero-description">${current.description}</p>
      <div class="hero-actions">
        <a class="button button-primary" href="${href(page, 'module', (next ?? current.modules[0]).id)}">${action} ${icon('arrow', 17)}</a>
        <a class="button button-ghost" href="${href(page, 'mock')}">${icon('clipboard', 17)} ${mockName(page)}</a>
      </div>
    </div>
  </section>`;
}

function tabs(page, mode) {
  const items = [
    ['overview', 'grid', 'Overview'],
    ['flashcards', 'layers', 'Flashcards'],
    ['mock', 'clipboard', mockName(page)],
    ['sources', 'book', 'Sources'],
  ];
  return `<nav class="tabs" aria-label="Study modes">
    ${items.map(([key, glyph, label]) => {
      const current = mode === key || (mode === 'module' && key === 'overview');
      return `<a href="${href(page, key)}" class="tab${current ? ' is-current' : ''}" ${current ? 'aria-current="page"' : ''}>${icon(glyph, 17)}${label}</a>`;
    }).join('')}
  </nav>`;
}

function moduleCard(page, item) {
  const reviewed = state.reviewed.includes(item.id);
  return `<a class="module-card module-${item.id}" href="${href(page, 'module', item.id)}">
    <div class="module-card-top"><span class="module-icon">${icon(item.icon, 22)}</span>
      <span class="week-label">${reviewed ? `${icon('check', 13)} Reviewed` : `Week ${item.week}`}</span></div>
    <h3>${escapeHtml(item.title)}</h3>
    <p>${escapeHtml(item.summary)}</p>
    <div class="module-card-bottom"><span>${instructor(item)} <span class="dot" aria-hidden="true"></span> ${item.cards.length} flashcards</span>
      <span class="open-module" aria-hidden="true">${icon('arrow', 18)}</span></div>
  </a>`;
}

function studyAside(page) {
  const result = state.results[page];
  const missed = pages[page].modules.filter(item => result?.reviewModules?.includes(item.id));
  return `<aside class="study-aside" aria-label="Study guidance">
    ${page === 'final' ? `<section class="quiz-callout">
      <span class="callout-icon">${icon('bolt', 21)}</span>
      <p class="eyebrow">Tomorrow’s priority</p>
      <h2>Pak Bimo quiz</h2>
      <p>Review Weeks 11–12 and take a practice quiz just for Pak Bimo’s material.</p>
      <a href="#quiz">Go to quiz prep ${icon('arrow', 17)}</a>
    </section>` : `<section class="quiz-callout">
      <span class="callout-icon">${icon('clock', 21)}</span>
      <p class="eyebrow">Quiz study plan</p>
      <h2>Focus on Weeks 11–12</h2>
      <p>Work through both modules, then take the ${pages.quiz.questions.length}-question quiz and revisit the explanations.</p>
      <a href="#quiz/mock">Open the mock quiz ${icon('arrow', 17)}</a>
    </section>`}
    <section class="study-plan">
      <h2><span>${icon(result ? 'target' : 'layers', 18)}</span> ${result ? 'Practice progress' : 'Your study routine'}</h2>
      ${result ? `<p class="result-summary"><strong>${Math.round(result.best)}%</strong> best score · ${result.attempts} ${result.attempts === 1 ? 'attempt' : 'attempts'}</p>
        ${missed.length ? `<p>Revisit these topics from your last attempt.</p><ul>${missed.map(item => `<li><a href="${href(page, 'module', item.id)}">${escapeHtml(item.title)}</a></li>`).join('')}</ul>` : '<p>You answered every question correctly on your last attempt.</p>'}`
        : `<ol><li>Read a module and try its example.</li><li>Recall the ideas with flashcards.</li><li>Take the ${mockName(page).toLowerCase()} and review your answers.</li></ol>`}
    </section>
  </aside>`;
}

function overview(page) {
  const current = pages[page];
  return `<div class="overview-layout">
    <section aria-labelledby="module-heading" class="modules-section">
      <div class="section-header">
        <div><h2 id="module-heading">${page === 'quiz' ? 'Pak Bimo’s modules' : 'Course modules'}</h2>
        <p>${page === 'quiz' ? 'The two lectures on your quiz.' : 'Explore the topics covered in Weeks 08–12.'}</p></div>
        <span class="count-pill">${current.modules.length} modules</span>
      </div>
      <div class="module-grid">${current.modules.map(item => moduleCard(page, item)).join('')}</div>
    </section>
    ${studyAside(page)}
  </div>`;
}

function moduleIdea(item) {
  if (!item.mainIdea) return '';
  return `<section class="lesson-idea" aria-labelledby="main-idea-heading">
    <h3 id="main-idea-heading">${icon('target', 22)} Main idea</h3>
    <p class="idea-summary">${escapeHtml(item.mainIdea)}</p>
    <p class="idea-explanation">${escapeHtml(item.whyItMatters)}</p>
    <h4>How the analytics works</h4>
    <ol class="idea-workflow">${item.workflow.map(step => `<li>
      <strong>${escapeHtml(step.title)}</strong>
      <p>${escapeHtml(step.description)}</p>
    </li>`).join('')}</ol>
  </section>`;
}

function moduleView(page, id) {
  const current = pages[page];
  const index = current.modules.findIndex(item => item.id === id);
  const item = current.modules[index];
  const next = current.modules[index + 1];
  const reviewed = state.reviewed.includes(id);
  return `<section class="lesson">
    <a class="back-link" href="${href(page)}">${icon('back', 17)} Back to modules</a>
    <div class="lesson-heading module-${item.id}">
      <span class="module-icon">${icon(item.icon, 27)}</span>
      <div><p class="eyebrow">Week ${item.week} · ${instructor(item)}</p><h2>${escapeHtml(item.title)}</h2><p>${escapeHtml(item.summary)}</p></div>
      <a class="button button-light" href="${pdfHref(item.pdf)}" target="_blank" rel="noopener">${icon('file', 17)} Lecture PDF ${icon('external', 15)}</a>
    </div>
    <div class="lesson-layout">
      <div class="lesson-main">
        ${moduleIdea(item)}
        <h3>Key ideas</h3>
        <div class="lesson-sections">
          ${item.sections.map((section, i) => {
            const firstPage = String(section.pages).match(/\d+/)?.[0];
            return `<details class="lesson-section" ${i === 0 ? 'open' : ''}>
              <summary><span>${escapeHtml(section.title)}</span>${icon('down', 18)}</summary>
              <div class="lesson-copy">
                ${[section.body].flat().map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('')}
                ${section.example ? `<div class="example"><strong>Worked example</strong><p>${escapeHtml(section.example)}</p></div>` : ''}
                ${firstPage ? `<a class="lesson-source" href="${pdfHref(item.pdf, firstPage)}" target="_blank" rel="noopener">${icon('file', 15)} Lecture PDF · ${escapeHtml(section.pages)} ${icon('external', 13)}</a>` : ''}
              </div>
            </details>`;
          }).join('')}
        </div>
        ${renderLab(id)}
        <div class="lesson-next">
          <button type="button" class="button ${reviewed ? 'button-light' : 'button-dark'}" id="mark-reviewed" aria-pressed="${reviewed}">${icon(reviewed ? 'check' : 'circle', 18)} ${reviewed ? 'Reviewed · Undo' : 'Mark as reviewed'}</button>
          <a class="button button-light" href="${next ? href(page, 'module', next.id) : href(page, 'mock')}">${next ? 'Next module' : mockName(page)} ${icon('arrow', 17)}</a>
        </div>
      </div>
      <aside class="lesson-side">
        <section class="study-plan">
          <h2><span>${icon('layers', 18)}</span> Recall the material</h2>
          <p>Use the topic filter to practise the ${item.cards.length} flashcards for Week ${item.week}.</p>
          <a class="text-link" href="${href(page, 'flashcards')}">Open flashcards ${icon('arrow', 16)}</a>
        </section>
      </aside>
    </div>
  </section>`;
}

function sources(page) {
  return `<section class="sources" aria-labelledby="source-heading">
    <div class="section-header"><div><h2 id="source-heading">Lecture PDFs</h2><p>Open the original course slides in a new tab.</p></div></div>
    <div class="source-list">${pages[page].modules.map(item => `<a class="source-row" href="${pdfHref(item.pdf)}" target="_blank" rel="noopener">
      <span class="source-icon">${icon('file', 21)}</span><span><strong>${escapeHtml(item.title)}</strong><small>Week ${item.week} · ${instructor(item)}</small></span>${icon('external', 18)}
    </a>`).join('')}</div>
  </section>`;
}

function renderShell() {
  const { page, mode, module } = route;
  document.title = `${pages[page].name} · ANDALAN Study Studio`;
  const content = mode === 'overview' ? overview(page)
    : mode === 'module' ? moduleView(page, module)
      : mode === 'sources' ? sources(page) : practice.render();
  app.innerHTML = `${sidebar(page)}<button class="nav-scrim" type="button" aria-label="Close navigation" tabindex="-1"></button>
    <div class="page-shell">${header(page)}
      <main id="main" tabindex="-1" class="page-content">
        ${mode === 'overview' ? hero(page) : `<div class="compact-heading"><p class="eyebrow">${pages[page].scope}</p><h1>${pages[page].name}</h1></div>`}
        ${tabs(page, mode)}
        <div id="workspace" class="workspace">${content}</div>
      </main>
    </div>`;

  const menu = app.querySelector('.menu-toggle');
  const setMenu = open => {
    app.classList.toggle('nav-open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    menu.innerHTML = icon(open ? 'close' : 'menu', 23);
  };
  menu.addEventListener('click', () => {
    const open = !app.classList.contains('nav-open');
    setMenu(open);
    if (open) app.querySelector('.brand').focus();
  });
  app.querySelector('.nav-scrim').addEventListener('click', () => { setMenu(false); menu.focus(); });
  app.querySelector('#sidebar').addEventListener('click', event => {
    if (event.target.closest('a')) setMenu(false);
  });
  app.onkeydown = event => {
    if (event.key === 'Escape' && app.classList.contains('nav-open')) {
      setMenu(false);
      menu.focus();
    }
  };

  app.querySelector('#mark-reviewed')?.addEventListener('click', event => {
    const reviewed = state.reviewed.includes(module);
    state.reviewed = reviewed ? state.reviewed.filter(id => id !== module) : [...state.reviewed, module];
    saveState();
    const button = event.currentTarget;
    button.setAttribute('aria-pressed', String(!reviewed));
    button.classList.toggle('button-dark', reviewed);
    button.classList.toggle('button-light', !reviewed);
    button.innerHTML = `${icon(reviewed ? 'circle' : 'check', 18)} ${reviewed ? 'Mark as reviewed' : 'Reviewed · Undo'}`;
    const count = pages[page].modules.filter(item => state.reviewed.includes(item.id)).length;
    const progress = app.querySelector('.side-progress');
    progress.querySelector('progress').value = count;
    progress.querySelector('b').textContent = `${count} of ${pages[page].modules.length}`;
  });
  practice.attach(app.querySelector('#workspace'));
  if (mode === 'module') attachLab(app.querySelector('#workspace'), module);
}

function refresh() {
  const workspace = app.querySelector('#workspace');
  if (!workspace || !['mock', 'flashcards'].includes(route.mode)) return;
  workspace.innerHTML = practice.render();
  practice.attach(workspace);
}

window.addEventListener('hashchange', () => {
  route = readRoute();
  renderShell();
  window.scrollTo({ top: 0, behavior: 'instant' });
  document.querySelector('#main').focus({ preventScroll: true });
});

document.querySelector('.skip-link').addEventListener('click', event => {
  event.preventDefault();
  document.querySelector('#main').focus();
});

renderShell();
