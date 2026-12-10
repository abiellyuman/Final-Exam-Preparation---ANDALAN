const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const numberPattern = /^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[+-]?\d+)?$/i;

function escapeHtml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value ?? '').replace(/[&<>"']/g, character => entities[character]);
}

function parseNumber(value) {
  const text = String(value ?? '').trim();
  if (!numberPattern.test(text)) return null;
  const number = Number(text.replace(',', '.'));
  return Number.isFinite(number) ? number : null;
}

function isAnswered(question, value) {
  if (question.type === 'numeric') return parseNumber(value) !== null;
  return Number.isInteger(value) && value >= 0 && value < question.options.length;
}

function isCorrect(question, value) {
  if (!isAnswered(question, value)) return false;
  if (question.type === 'numeric') {
    return Math.abs(parseNumber(value) - question.answer) <= (question.tolerance ?? 1e-8);
  }
  return value === question.answer;
}

function timeLabel(milliseconds) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function mockLabel(page) {
  return page === 'quiz' ? 'Mock quiz' : 'Mock exam';
}

function moduleLabel(modules, id) {
  const module = modules.find(item => item.id === id);
  return module ? `Week ${module.week} · ${module.title}` : '';
}

function button(label, action, variant = '', attributes = '') {
  return `<button type="button" class="p-btn ${variant}" data-p-action="${action}" ${attributes}>${label}</button>`;
}

function startPanel({ page, questions, progress }) {
  const label = mockLabel(page);
  const stats = progress?.[page];
  return `
    <section class="p-panel p-stack p-intro" aria-labelledby="mock-title">
      <header>
        <p class="p-label">Exam simulation</p>
        <h2 id="mock-title">${label}</h2>
        <p class="p-muted">Apply the course concepts to scenarios and calculations. After you submit, review the reasoning for every question.</p>
      </header>
      <dl class="p-stats">
        <div><dt>Questions</dt><dd>${questions.length}</dd></div>
        <div><dt>Time limit</dt><dd>${questions.length} min</dd></div>
        ${stats?.attempts ? `<div><dt>Best score</dt><dd>${escapeHtml(stats.best)}%</dd></div>` : ''}
      </dl>
      <ul class="p-steps">
        <li>Move between questions and change your answers at any time before submitting.</li>
        <li>Enter a number for calculations. The question tells you the expected units.</li>
        <li>The timer starts when you begin and submits the attempt when time runs out.</li>
      </ul>
      <div class="p-actions">
        ${button(`Start ${label.toLowerCase()} <span aria-hidden="true">→</span>`, 'start', 'p-btn-primary', questions.length ? '' : 'disabled')}
      </div>
    </section>`;
}

function optionField(question, selected) {
  if (question.type === 'numeric') {
    const value = escapeHtml(selected);
    const invalid = Boolean(value.trim()) && parseNumber(selected) === null;
    return `
      <div class="p-stack p-numeric">
        <label for="practice-number">Your answer</label>
        <input class="p-input" id="practice-number" type="text" inputmode="decimal"
          autocomplete="off" maxlength="50" value="${value}" data-p-number
          aria-describedby="practice-number-hint" aria-invalid="${invalid}">
        <small id="practice-number-hint" class="p-muted" aria-live="polite">${invalid ? 'Enter a number without units.' : 'Numbers only. A dot or comma works as the decimal separator.'}</small>
      </div>`;
  }
  return `
    <div class="p-options" role="radiogroup" aria-labelledby="practice-question">
      ${question.options.map((option, index) => `
        <label class="p-option">
          <input type="radio" name="practice-answer" value="${index}" ${selected === index ? 'checked' : ''}>
          <span class="p-option-letter" aria-hidden="true">${letters[index]}</span>
          <span>${escapeHtml(option)}</span>
        </label>
      `).join('')}
    </div>`;
}

function attemptPanel(context, attempt) {
  const { index, questions, answers, deadline, confirm, review } = attempt;
  const question = questions[index];
  const answered = questions.filter(item => isAnswered(item, answers[item.id])).length;
  const remaining = questions.length - answered;
  return `
    <div class="p-layout">
      <section class="p-panel p-stack p-question">
        <header class="p-toolbar">
          <div class="p-meta"><span class="p-label">${review ? 'Mistake practice' : mockLabel(context.page)}</span>
            <span class="p-muted">Question ${index + 1} of ${questions.length}</span></div>
          <span class="p-timer" role="timer" aria-label="Time remaining" data-p-clock>${timeLabel(deadline - Date.now())}</span>
        </header>
        <progress class="p-meter" aria-label="Questions answered" max="${questions.length}" value="${answered}" data-p-meter></progress>
        <div>
          <p class="p-label">${escapeHtml(moduleLabel(context.modules, question.module))}</p>
          <h2 id="practice-question" tabindex="-1">${escapeHtml(question.prompt)}</h2>
        </div>
        <form class="p-stack" data-p-form>
          ${optionField(question, answers[question.id])}
          <div class="p-actions">
            ${button('<span aria-hidden="true">←</span> Previous', 'previous', 'p-btn-soft', index === 0 ? 'disabled' : '')}
            ${index < questions.length - 1 ? button('Next question <span aria-hidden="true">→</span>', 'next', 'p-btn-primary') : button('Submit answers', 'submit', 'p-btn-primary')}
          </div>
        </form>
        <section class="p-feedback p-confirm" data-p-confirm ${confirm ? '' : 'hidden'} aria-labelledby="practice-confirm-title">
          <h3 id="practice-confirm-title" tabindex="-1">Submit with unanswered questions?</h3>
          <p data-p-unanswered>${remaining} ${remaining === 1 ? 'question is' : 'questions are'} unanswered.</p>
          <div class="p-actions">
            ${button('Back to questions', 'cancel-submit')}
            ${button('Submit now', 'confirm-submit', 'p-btn-primary')}
          </div>
        </section>
      </section>
      <aside class="p-panel p-stack p-sidebar" aria-label="Question navigation">
        <div>
          <h3>Questions</h3>
          <p class="p-muted" data-p-count>${answered} of ${questions.length} answered</p>
        </div>
        <div class="p-navigator">
          ${questions.map((item, position) => `
            <button class="p-cell" type="button" data-p-action="jump" data-p-index="${position}"
              data-p-cell="${position}" data-answered="${isAnswered(item, answers[item.id])}"
              aria-label="Question ${position + 1}, ${isAnswered(item, answers[item.id]) ? 'answered' : 'unanswered'}"
              ${position === index ? 'aria-current="step"' : ''}>${position + 1}</button>
          `).join('')}
        </div>
        ${index < questions.length - 1 ? button('Submit answers', 'submit', 'p-btn-soft') : ''}
      </aside>
    </div>`;
}

function displayedAnswer(question, value) {
  if (!isAnswered(question, value)) return 'Unanswered';
  return question.type === 'numeric' ? String(value).trim() : question.options[value];
}

function reviewPanel(context, attempt) {
  const { questions, answers, score, correct, mistakes, review, expired } = attempt;
  return `
    <div class="p-stack p-review">
      <section class="p-panel p-stack">
        <div class="p-toolbar">
          <div>
            <p class="p-label">${review ? 'Mistake practice' : mockLabel(context.page)}</p>
            <h2 tabindex="-1" id="practice-results">Your results</h2>
            <p class="p-muted">${correct} of ${questions.length} correct${expired ? ' · Time is up' : ''}</p>
          </div>
          <strong class="p-score" aria-label="Score: ${score} percent">${score}%</strong>
        </div>
        <div class="p-actions">
          ${mistakes.length ? button('Retry missed questions', 'mistakes', 'p-btn-primary') : ''}
          ${button(`New ${mockLabel(context.page).toLowerCase()}`, 'new', mistakes.length ? 'p-btn-soft' : 'p-btn-primary')}
        </div>
      </section>
      <section class="p-panel p-stack" aria-labelledby="practice-review-title">
        <h3 id="practice-review-title">Answer review</h3>
        ${questions.map((question, index) => {
          const value = answers[question.id];
          const correctAnswer = isCorrect(question, value);
          const status = correctAnswer ? 'Correct' : isAnswered(question, value) ? 'Incorrect' : 'Unanswered';
          return `
            <details class="p-feedback" data-correct="${correctAnswer}" ${correctAnswer ? '' : 'open'}>
              <summary>
                <span>Question ${index + 1}</span>
                <strong>${status}</strong>
              </summary>
              <div class="p-stack p-review-answer">
                <p><strong>${escapeHtml(question.prompt)}</strong></p>
                <dl>
                  <div><dt>Your answer</dt><dd>${escapeHtml(displayedAnswer(question, value))}</dd></div>
                  <div><dt>Correct answer</dt><dd>${escapeHtml(displayedAnswer(question, question.answer))}</dd></div>
                </dl>
                <p>${escapeHtml(question.explanation)}</p>
              </div>
            </details>`;
        }).join('')}
      </section>
    </div>`;
}

function availableCards(modules, { topic, marks }) {
  return modules.flatMap(module => (module.cards ?? []).map((card, index) => ({
    ...card,
    module: module.id,
    key: `${module.id}-${index}`,
  }))).filter(card => {
    if (topic === 'review') return marks[card.key] === 'review';
    return topic === 'all' || card.module === topic;
  });
}

function flashcardPanel({ modules }, state) {
  const cards = availableCards(modules, state);
  const card = cards[state.index];
  const known = cards.filter(item => state.marks[item.key] === 'known').length;
  return `
    <section class="p-panel p-stack p-flashcards" aria-labelledby="flashcards-title">
      <div class="p-toolbar">
        <div>
          <h2 id="flashcards-title">Flashcards</h2>
          <p class="p-muted">Recall the answer, then flip the card to check your understanding.</p>
        </div>
        <div class="p-topic-select">
          <label for="practice-topic">Topic</label>
          <select class="p-input" id="practice-topic" data-p-topic>
            <option value="all" ${state.topic === 'all' ? 'selected' : ''}>All topics</option>
            ${modules.map(module => `<option value="${escapeHtml(module.id)}" ${state.topic === module.id ? 'selected' : ''}>${escapeHtml(moduleLabel(modules, module.id))}</option>`).join('')}
            <option value="review" ${state.topic === 'review' ? 'selected' : ''}>Needs review</option>
          </select>
        </div>
      </div>
      ${card ? `
        <div class="p-toolbar">
          <span class="p-muted">Card ${state.index + 1} of ${cards.length}</span>
          <span class="p-muted">${known} recalled</span>
        </div>
        <progress class="p-meter" aria-label="Cards recalled" max="${cards.length}" value="${known}"></progress>
        <button type="button" class="p-card" data-p-action="flip" id="practice-card">
          <span class="p-label">${escapeHtml(moduleLabel(modules, card.module))}</span>
          <strong class="p-card-text">${escapeHtml(state.flipped ? card.back : card.front)}</strong>
          <span class="p-muted">${state.flipped ? 'Flip to see question' : 'Flip to see answer'} <span aria-hidden="true">↻</span></span>
        </button>
        <div class="p-toolbar">
          <div class="p-actions">
            ${button('<span aria-hidden="true">←</span> Previous', 'card-previous', 'p-btn-soft', state.index ? '' : 'disabled')}
            ${button('Next card <span aria-hidden="true">→</span>', 'card-next', 'p-btn-soft', state.index < cards.length - 1 ? '' : 'disabled')}
          </div>
          ${state.flipped ? `
            <div class="p-actions">
              ${button('Needs review', 'mark-review', 'p-btn-soft')}
              ${button('I knew it', 'mark-known', 'p-btn-primary')}
            </div>` : ''}
        </div>
        ${state.marks[card.key] ? `<p class="p-muted" role="status">Marked as ${state.marks[card.key] === 'known' ? 'recalled' : 'needs review'}.</p>` : ''}
      ` : `
        <p class="p-muted" role="status">${state.topic === 'review' ? 'No cards to review yet. Mark any card “Needs review” to add it here.' : 'There are no flashcards for this topic.'}</p>
      `}
    </section>`;
}

/**
 * Practice keeps each page's active attempt and flashcard state for the session.
 * The host owns durable score summaries and renders the outer navigation.
 */
export function createPractice({ getContext, onChange }) {
  const attempts = {};
  const flashcards = {};
  let stopAttaching;
  let focusTarget;

  function refresh(focus) {
    focusTarget = focus;
    onChange();
  }

  function flashcardState(page) {
    flashcards[page] ??= { topic: 'all', index: 0, flipped: false, marks: {} };
    return flashcards[page];
  }

  function finish(context, attempt, expired = false) {
    if (attempt.finished) return;
    clearTimeout(attempt.timeout);
    attempt.finished = true;
    attempt.expired = expired;
    attempt.mistakes = attempt.questions.filter(question => !isCorrect(question, attempt.answers[question.id]));
    attempt.correct = attempt.questions.length - attempt.mistakes.length;
    attempt.score = Math.round(100 * attempt.correct / attempt.questions.length);

    if (!attempt.review) {
      const reviewModules = [...new Set(attempt.mistakes.map(question => question.module))];
      context.saveResult(attempt.score, reviewModules);
    }
    const visible = getContext();
    if (visible.page === context.page && visible.mode === 'mock') refresh('#practice-results');
  }

  function start(context, questions, review = false) {
    if (!questions.length) return;
    const duration = questions.length * 60_000;
    const attempt = {
      questions,
      answers: Object.create(null),
      index: 0,
      deadline: Date.now() + duration,
      review,
    };
    attempts[context.page] = attempt;
    attempt.timeout = setTimeout(() => finish(context, attempt, true), duration);
    refresh('#practice-question');
  }

  function updateAnswerUi(root, attempt) {
    const { questions, answers } = attempt;
    const answered = questions.filter(question => isAnswered(question, answers[question.id])).length;
    root.querySelector('[data-p-meter]').value = answered;
    root.querySelector('[data-p-count]').textContent = `${answered} of ${questions.length} answered`;
    const current = attempt.questions[attempt.index];
    const complete = isAnswered(current, answers[current.id]);
    const cell = root.querySelector(`[data-p-cell="${attempt.index}"]`);
    cell.dataset.answered = complete;
    cell.setAttribute('aria-label', `Question ${attempt.index + 1}, ${complete ? 'answered' : 'unanswered'}`);
    const remaining = questions.length - answered;
    root.querySelector('[data-p-unanswered]').textContent = `${remaining} ${remaining === 1 ? 'question is' : 'questions are'} unanswered.`;
  }

  function move(attempt, index) {
    attempt.index = index;
    attempt.confirm = false;
    refresh('#practice-question');
  }

  function submit(context, attempt) {
    if (attempt.questions.every(question => isAnswered(question, attempt.answers[question.id]))) {
      finish(context, attempt);
      return;
    }
    attempt.confirm = true;
    refresh('#practice-confirm-title');
  }

  function mockAction(context, action, target) {
    const attempt = attempts[context.page];
    switch (action) {
      case 'start':
      case 'new':
        start(context, context.questions);
        break;
      case 'mistakes':
        start(context, attempt.mistakes, true);
        break;
      case 'previous':
        move(attempt, attempt.index - 1);
        break;
      case 'next':
        move(attempt, attempt.index + 1);
        break;
      case 'jump':
        move(attempt, Number(target.dataset.pIndex));
        break;
      case 'submit':
        submit(context, attempt);
        break;
      case 'cancel-submit': {
        const unanswered = attempt.questions.findIndex(question => !isAnswered(question, attempt.answers[question.id]));
        move(attempt, unanswered < 0 ? attempt.index : unanswered);
        break;
      }
      case 'confirm-submit':
        finish(context, attempt);
        break;
    }
  }

  function flashcardAction(context, action) {
    const state = flashcardState(context.page);
    const cards = availableCards(context.modules, state);
    if (action === 'flip') {
      state.flipped = !state.flipped;
    } else if (action === 'card-previous' || action === 'card-next') {
      state.index += action === 'card-previous' ? -1 : 1;
      state.flipped = false;
    } else if (action === 'mark-review' || action === 'mark-known') {
      state.marks[cards[state.index].key] = action === 'mark-known' ? 'known' : 'review';
      const filtered = availableCards(context.modules, state);
      const removed = cards.length !== filtered.length;
      const nextIndex = removed ? state.index : state.index + 1;
      state.index = Math.max(0, Math.min(nextIndex, filtered.length - 1));
      state.flipped = false;
    }
    refresh('#practice-card, #practice-topic');
  }

  function render() {
    const context = getContext();
    const attempt = attempts[context.page];
    let content;
    if (context.mode === 'flashcards') {
      content = flashcardPanel(context, flashcardState(context.page));
    } else if (!attempt) {
      content = startPanel(context);
    } else {
      content = attempt.finished ? reviewPanel(context, attempt) : attemptPanel(context, attempt);
    }
    return `<div class="p-workspace">${content}</div>`;
  }

  function attach(root) {
    stopAttaching?.();
    const context = getContext();
    if (context.mode !== 'mock' && context.mode !== 'flashcards') return;

    const controller = new AbortController();
    const { signal } = controller;
    stopAttaching = () => controller.abort();

    if (focusTarget) {
      const target = focusTarget.includes(', ')
        ? focusTarget.split(', ').map(selector => root.querySelector(selector)).find(Boolean)
        : root.querySelector(focusTarget);
      target?.focus();
      focusTarget = undefined;
    }

    root.addEventListener('click', event => {
      const target = event.target.closest('[data-p-action]');
      if (!target || target.disabled) return;
      if (context.mode === 'mock') mockAction(context, target.dataset.pAction, target);
      else flashcardAction(context, target.dataset.pAction);
    }, { signal });

    if (context.mode === 'flashcards') {
      root.addEventListener('change', event => {
        if (!event.target.matches('[data-p-topic]')) return;
        const state = flashcardState(context.page);
        state.topic = event.target.value;
        state.index = 0;
        state.flipped = false;
        refresh('#practice-topic');
      }, { signal });
      return;
    }

    const attempt = attempts[context.page];
    if (!attempt || attempt.finished) return;
    const clock = root.querySelector('[data-p-clock]');
    const interval = setInterval(() => {
      const remaining = attempt.deadline - Date.now();
      clock.textContent = timeLabel(remaining);
      clock.dataset.urgent = remaining <= 60_000;
    }, 500);
    signal.addEventListener('abort', () => clearInterval(interval), { once: true });

    root.addEventListener('change', event => {
      if (!event.target.matches('input[name="practice-answer"]')) return;
      attempt.answers[attempt.questions[attempt.index].id] = Number(event.target.value);
      updateAnswerUi(root, attempt);
    }, { signal });

    root.addEventListener('input', event => {
      if (!event.target.matches('[data-p-number]')) return;
      const value = event.target.value;
      attempt.answers[attempt.questions[attempt.index].id] = value;
      const invalid = Boolean(value.trim()) && parseNumber(value) === null;
      event.target.setAttribute('aria-invalid', String(invalid));
      root.querySelector('#practice-number-hint').textContent = invalid
        ? 'Enter a number without units.'
        : 'Numbers only. A dot or comma works as the decimal separator.';
      updateAnswerUi(root, attempt);
    }, { signal });

    root.addEventListener('submit', event => {
      if (!event.target.matches('[data-p-form]')) return;
      event.preventDefault();
      if (attempt.index < attempt.questions.length - 1) move(attempt, attempt.index + 1);
      else submit(context, attempt);
    }, { signal });
  }

  function reset() {
    stopAttaching?.();
    for (const page of Object.keys(attempts)) {
      clearTimeout(attempts[page].timeout);
      delete attempts[page];
    }
    for (const page of Object.keys(flashcards)) delete flashcards[page];
    focusTarget = undefined;
  }

  return { render, attach, reset };
}
