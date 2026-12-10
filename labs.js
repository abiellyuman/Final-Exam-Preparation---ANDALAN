import { icon } from './icons.js';

const observations = [12, 14, 13, 17, 20, 18];
const labs = {
  w08: {
    title: 'Precision vs. recall',
    description: 'Suppose a classifier catches 18 of 24 real events. Change how many non-events it flags and compare the metrics.',
    control: 'False positives', min: 0, max: 36, initial: 6,
    calculate(value) {
      return {
        metrics: [['Precision', (100 * 18 / (18 + value)).toFixed(1) + '%'], ['Recall', '75.0%']],
        explanation: `Precision = 18 ÷ (18 + ${value}). Recall stays at 18 ÷ 24 because the number of real events caught stays fixed.`,
      };
    },
  },
  w09: {
    title: 'Assign a point to a cluster',
    description: 'Two centroids sit at x = 2 and x = 8. Move a point and see the nearest-centroid assignment that K-means makes.',
    control: 'Point position', min: 0, max: 10, initial: 3, step: 0.5,
    calculate(value) {
      const a = Math.abs(value - 2);
      const b = Math.abs(value - 8);
      const choice = a === b ? 'a tie' : a < b ? 'cluster A' : 'cluster B';
      return {
        metrics: [['Distance to A', a], ['Distance to B', b]],
        explanation: `At x = ${value}, the closest-centroid result is ${choice}.${a === b ? ' An implementation needs a rule for resolving ties.' : ''}`,
      };
    },
  },
  w10: {
    title: 'Forecast with a moving average',
    description: 'Your last six daily observations were 12, 14, 13, 17, 20, and 18 in order. Adjust how many observations the forecast uses.',
    control: 'Window size', min: 2, max: 6, initial: 3,
    calculate(value) {
      const used = observations.slice(-value);
      const mean = used.reduce((sum, next) => sum + next, 0) / value;
      return {
        metrics: [['Latest values', used.join(', ')], ['Next-day forecast', mean.toFixed(2)]],
        explanation: `Average the ${value} most recent observations. A longer window generally smooths short-term swings and can respond more slowly to change.`,
      };
    },
  },
  w11: {
    title: 'Explore induced drag',
    description: 'Hold lift coefficient Cₗ = 0.6 and span efficiency e = 0.8 fixed. Adjust aspect ratio to see how the induced-drag coefficient changes.',
    control: 'Aspect ratio', min: 5, max: 15, initial: 8,
    calculate(value) {
      const drag = 0.6 ** 2 / (Math.PI * 0.8 * value);
      return {
        metrics: [['Aspect ratio', value], ['Induced-drag coefficient', drag.toFixed(4)]],
        explanation: `Cᴅ,ᵢ = Cₗ² ÷ (π × e × AR). At AR = ${value}, induced drag follows the inverse aspect-ratio relationship under these assumptions.`,
      };
    },
  },
  w12: {
    title: 'Calculate energy height',
    description: 'At a fixed altitude of 150 m, vary airspeed to see how kinetic energy contributes to total energy height.',
    control: 'Airspeed (m/s)', min: 35, max: 85, initial: 60,
    calculate(value) {
      const kineticHeight = value ** 2 / (2 * 9.81);
      return {
        metrics: [['Kinetic energy height', kineticHeight.toFixed(1) + ' m'], ['Total energy height', (150 + kineticHeight).toFixed(1) + ' m']],
        explanation: `Energy height = 150 + ${value}² ÷ (2 × 9.81). The speed term grows quadratically, which is why small speed changes matter on approach.`,
      };
    },
  },
};

const analyticsLabs = {
  w11: {
    title: 'Choose a wing surrogate',
    description: 'Each model is fitted on the same 25 wings and evaluated on the same 15 off-grid wings. Compare the root mean squared errors (RMSE) to choose a model for screening designs within these bounds. The flexible model is an illustrative comparison.',
    prompt: 'Which model would you use?',
    options: [
      {
        name: 'Quadratic',
        detail: 'Training 4.073 × 10⁻⁵ · Held-out 4.141 × 10⁻⁵',
        explanation: 'The training and held-out errors are close, but its held-out RMSE is about 4.3 times the cubic model’s. The cubic predicts the unseen evaluator runs more accurately.',
      },
      {
        name: 'Cubic',
        detail: 'Training 5.596 × 10⁻⁶ · Held-out 9.543 × 10⁻⁶',
        explanation: 'The cubic has the lowest held-out RMSE. Use it to screen designs, then check the chosen wing’s span and rerun it through the direct evaluator. The holdout assesses agreement with the evaluator. Real-world performance takes higher-fidelity evidence or measurements.',
      },
      {
        name: 'Flexible model',
        detail: 'Training 1.000 × 10⁻⁸ · Held-out 7.000 × 10⁻⁵',
        explanation: 'The flexible model almost perfectly fits its training wings, yet it has the highest error on unseen wings. The gap is a warning sign of overfitting.',
      },
    ],
    outcome(option) {
      return `<p>${option.explanation}</p>`;
    },
  },
  w12: {
    title: 'Choose an alert threshold',
    description: 'A model flags an unstabilized approach when its score meets or exceeds the cutoff. In this illustrative set of 616 held-out flights, 15 were labeled unstabilized. Try to catch at least 12 of those flights with at most two false alerts.',
    prompt: 'Try a model score cutoff',
    options: [
      {
        name: '0.30', caught: 14, falseAlerts: 8,
        explanation: 'This cutoff catches 14 events and exceeds the false-alert budget. Lower cutoffs can catch more events by flagging more flights.',
      },
      {
        name: '0.50', caught: 12, falseAlerts: 1,
        explanation: 'This cutoff meets both constraints on this example set. In practice, confirm the selected cutoff on independent flights representative of the intended operation.',
      },
      {
        name: '0.70', caught: 9, falseAlerts: 0,
        explanation: 'Every alert is correct at this cutoff, but it catches only nine events. High precision can coexist with too many misses.',
      },
    ],
    outcome({ caught, falseAlerts, explanation }) {
      const recall = 100 * caught / 15;
      const precision = 100 * caught / (caught + falseAlerts);
      return renderOutcome({
        metrics: [
          ['Events caught (TP)', caught],
          ['Events missed (FN)', 15 - caught],
          ['False alerts (FP)', falseAlerts],
          ['Stable flights cleared (TN)', 601 - falseAlerts],
          ['Recall', recall.toFixed(1) + '%'],
          ['Precision', precision.toFixed(1) + '%'],
        ],
        explanation,
      });
    },
  },
};

function renderOutcome({ metrics, explanation }) {
  return `<dl class="lab-metrics">${metrics.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
    <p>${explanation}</p>`;
}

function renderAnalyticsLab(lab) {
  return `<section class="lab lab-choice" aria-labelledby="lab-choice-title">
    <p class="eyebrow">${icon('flask', 17)} Analytics activity</p>
    <h3 id="lab-choice-title">${lab.title}</h3>
    <p id="lab-choice-description">${lab.description}</p>
    <fieldset class="lab-choices" aria-describedby="lab-choice-description">
      <legend>${lab.prompt}</legend>
      <div class="lab-choice-options">
        ${lab.options.map(({ name, detail }, index) => `
          <label class="lab-choice-option">
            <input type="radio" name="analytics-choice" value="${index}">
            <span class="lab-choice-copy">
              <strong>${name}</strong>
              ${detail ? `<small>${detail}</small>` : ''}
            </span>
          </label>`).join('')}
      </div>
    </fieldset>
    <div class="lab-choice-result" role="status" aria-live="polite" aria-atomic="true"></div>
  </section>`;
}

export function renderLab(id) {
  const lab = labs[id];
  const analyticsLab = analyticsLabs[id];
  return `${analyticsLab ? renderAnalyticsLab(analyticsLab) : ''}
  <section class="lab" aria-labelledby="lab-title">
    <p class="eyebrow">${icon('flask', 17)} Try it yourself</p>
    <h3 id="lab-title">${lab.title}</h3>
    <p>${lab.description}</p>
    <div class="lab-control">
      <label for="lab-slider">${lab.control}</label><output id="lab-value" for="lab-slider">${lab.initial}</output>
      <input id="lab-slider" type="range" min="${lab.min}" max="${lab.max}" step="${lab.step ?? 1}" value="${lab.initial}">
    </div>
    <div id="lab-outcome">${renderOutcome(lab.calculate(lab.initial))}</div>
  </section>`;
}

export function attachLab(root, id) {
  const slider = root.querySelector('#lab-slider');
  const value = root.querySelector('#lab-value');
  const outcome = root.querySelector('#lab-outcome');
  slider.addEventListener('input', () => {
    value.value = slider.value;
    outcome.innerHTML = renderOutcome(labs[id].calculate(slider.valueAsNumber));
  });

  const analyticsLab = analyticsLabs[id];
  if (analyticsLab) {
    const choices = root.querySelector('.lab-choices');
    const result = root.querySelector('.lab-choice-result');
    choices.addEventListener('change', ({ target }) => {
      result.innerHTML = analyticsLab.outcome(analyticsLab.options[Number(target.value)]);
    });
  }
}
