export const bimoModules = [
  {
    id: 'w11',
    week: '11',
    title: 'Aerodynamic Design Optimization',
    summary: 'Analyze a wing-design dataset, compare predictions on unseen cases, and decide whether the recommended design is worth pursuing.',
    mainIdea: 'Turn a small set of design evaluations into a decision you can explain and verify. The wing is the case study for four types of analytics.',
    whyItMatters: 'A model can predict the available data very accurately and still lead to a weak engineering decision if the expected gain is smaller than the uncertainty.',
    workflow: [
      { title: 'Describe the data', description: 'Summarize the 25 sampled wings and identify the observed trend and best sampled design.' },
      { title: 'Diagnose the drivers', description: 'Use physical reasoning and Sobol indices to explain variation in induced drag.' },
      { title: 'Predict unseen designs', description: 'Fit a surrogate, then compare prediction errors on 15 off-grid designs.' },
      { title: 'Prescribe and verify', description: 'Find a feasible candidate, rerun it through the direct evaluator, and judge whether the gain matters.' },
    ],
    icon: 'plane',
    pdf: 'W11 - Bp Bimo/ANDALAN - Week 11 - Aerodynamic Design Optimization.pdf',
    sections: [
      {
        title: 'Design the dataset around the decision',
        body: [
          'The decision is which feasible wing minimizes induced drag. Each row contains an aspect ratio (AR), a taper ratio (λ), and an induced-drag response from the same direct evaluator. The study holds wing area and lift fixed and requires span to stay at or below 15 m.',
          'A full factorial design crosses each of five AR levels with each of five taper levels. These 25 model-generated runs train the surrogates. Another 15 off-grid designs provide validation data. Record infeasible geometry separately from solver failures and investigate surprising converged values.',
        ],
        example: 'Compare two rows with the same taper to isolate how AR changes the evaluator’s output. Repeat across taper levels to see how that trend holds across the grid.',
        pages: '4, 8, 13–14',
      },
      {
        title: 'Descriptive analytics: read the observed trend',
        body: [
          'Start with what the 25 runs show. Induced drag ranges from 0.00463023 to 0.00897719 and falls as AR increases. The best sampled row is AR = 11.25 and λ = 0.3000.',
          'A sampled minimum establishes the best evaluated outcome in the grid. To assess a design between sampled levels, estimate its response and verify it with the evaluator.',
        ],
        example: 'λ = 0.3000 won among the sampled tapers. Values between λ = 0.3000 and the next grid level, 0.4750, remain candidates for improvement.',
        pages: '13, 15–16, 24, 26',
      },
      {
        title: 'Diagnostic analytics: explain what drives variation',
        body: [
          'Physical reasoning explains the direction of the trend. At fixed lift, the evaluator has an additive 1/AR term and a taper term f(λ). The first term gets smaller as AR grows.',
          'A first-order Sobol index measures how much output variance comes from an input alone. The total-order index also includes interactions. With independent uniform inputs over the lecture’s ranges, AR explains about 98.85% of the variation and taper about 1.15%. First-order and total-order values agree, as expected from the additive model.',
        ],
        example: 'If the span cap fixes AR at 11.25, taper still distinguishes the remaining designs. The Sobol percentages describe variation over the original input ranges.',
        pages: '11, 16, 22–23',
      },
      {
        title: 'Predictive analytics: validate the surrogate on unseen wings',
        body: [
          'A surrogate is a fitted approximation that predicts drag at new designs. Least squares chooses coefficients to minimize the sum of squared errors on the 25 training cases. The cubic has ten coefficients to the quadratic’s six. Use unseen designs to check whether that flexibility improves predictions.',
          'Root mean squared error (RMSE) summarizes prediction errors on the drag scale and gives large errors more weight. On the 15 off-grid cases, the cubic’s RMSE is 9.543 × 10⁻⁶ versus 4.141 × 10⁻⁵ for the quadratic. This favors the cubic for interpolation over these cases. Inspect residuals (evaluator output minus prediction) near the proposed optimum too. Claims about real wing performance need separate evidence.',
        ],
        example: 'If the largest residuals cluster near AR = 11.25, investigate that region before trusting a candidate there, even with a small average validation error.',
        pages: '17–21',
      },
      {
        title: 'Prescriptive analytics: choose, verify, and qualify the result',
        body: [
          'Optimize within the allowed AR, taper, and span bounds, then use the direct evaluator to compare the recommended design with the sampled baseline. At AR = 11.25, the cubic recommends λ = 0.3349 and the direct correlation selects λ = 0.3566. This difference shows how a close-fitting surface can move the location of the minimum.',
          'The direct optimum’s drag of 0.00462210 is about 0.176% lower than the sampled baseline of 0.00463023. Judge the practical value of that gain in light of surrogate and evaluator error, and the omission of profile drag, structure, aeroelasticity, and other flight conditions.',
        ],
        example: 'Relative reduction = 100 × (0.00463023 − 0.00462210) / 0.00463023 ≈ 0.176%. Give the baseline and explain how much confidence the design evidence supports.',
        pages: '12, 24–30',
      },
      {
        title: 'Supporting calculations: feasibility and the drag response',
        body: [
          'To check feasibility, use AR = b²/S. At area 20 m² with a 15 m span cap, AR ≤ 15²/20 = 11.25. At AR = 11.25 and λ = 0.50, span is 15 m, root chord is 2S/[b(1 + λ)] ≈ 1.78 m, and tip chord is λ × 1.78 ≈ 0.89 m.',
          'To calculate the response, use Cᴅᵢ = Cʟ²/(π AR e). The span efficiency model e = 1/[1 + AR f(λ)] gives the additive form Cᴅᵢ = (Cʟ²/π)[1/AR + f(λ)]. Required angle of attack is a reported output of the evaluator.',
        ],
        example: 'If AR = 10, e = 0.90, and Cʟ = 0.40, then Cᴅᵢ = 0.16/(π × 10 × 0.90) ≈ 0.00566. With the lecture optimum’s AR = 11.25 and τ = 0.05518, αreq = (Cʟ/2π)[1 + 2(1 + τ)/AR] ≈ 0.07560 rad or 4.33°.',
        pages: '4–6, 9–11, 25, 27',
      },
    ],
    cards: [
      { front: 'What are the four analytics questions in the wing study?', back: 'Describe the sampled outcomes, diagnose what drives variation, predict unseen designs, and prescribe a feasible choice you can verify.' },
      { front: 'What can you infer from the 25-run factorial grid?', back: 'You can compare both factors across sampled combinations and identify the observed minimum. A design between sampled levels can still perform better.' },
      { front: 'What does a lower off-grid RMSE support?', back: 'Better interpolation to the evaluator on those held-out designs. Real-world performance also depends on how accurately the evaluator represents the wing.' },
      { front: 'What does AR’s 98.85% Sobol contribution describe?', back: 'The share of output variance attributable to AR across the specified input ranges and distributions. Taper can still matter near the selected AR.' },
      { front: 'How do you check whether the optimizer recommends a feasible wing?', back: 'Check the bounds and constraints before direct evaluation. Here AR ≤ bmax²/S = 15²/20 = 11.25. Then check that the evaluator confirms the predicted improvement.' },
      { front: 'What evidence helps decide whether a 0.176% improvement matters?', back: 'Compare it with model uncertainty and omitted physical effects. Establish which baseline was used and verify the amount of improvement with the direct evaluator.' },
    ],
  },
  {
    id: 'w12',
    week: '12',
    title: 'Flight Operations and Safety Analytics',
    summary: 'Prepare flight-recorder sequences, assess how labels shape the data, and evaluate a model for rare unstable approaches.',
    mainIdea: 'A safety model can only learn from the events you label. Choose labels you can explain, keep whole flights independent, and measure the errors that matter for safety.',
    whyItMatters: 'With only 53 energy-labeled unstable approaches out of 2,072 flights, overall accuracy can hide missed events. Evaluation should show what the model catches and how many alerts it creates.',
    workflow: [
      { title: 'Prepare flight sequences', description: 'Align multi-rate recorder channels and retain comparable approach segments.' },
      { title: 'Label and explore', description: 'Create energy-based labels, compare them with procedural rules, and inspect potential predictors.' },
      { title: 'Train on whole flights', description: 'Learn sequence patterns and address the rare positive class within the training split.' },
      { title: 'Evaluate for safety', description: 'Measure missed events and false alerts on held-out flights and check performance at the intended airport.' },
    ],
    icon: 'shield',
    pdf: 'W12 - Bp Bimo/ANDALAN - Week 12 - Flight Operations and Safety Analytics.pdf',
    sections: [
      {
        title: 'Define the observational unit and prepare the inputs',
        body: [
          'One observation is a flight’s final-approach sequence. Quick Access Recorder (QAR) channels use different sampling rates. Align timestamps or flight phases, handle missing measurements, and resample to a common time basis. Fit scaling statistics on training flights.',
          'The initial study filters to a target runway. For each flight, identify touchdown, trace backwards along the path, and retain the preceding 10 nautical miles. Keep whole flights together during the train and validation split so neighboring measurements cannot cross the boundary.',
        ],
        example: 'Radio altitude is recorded at 8 Hz and glide-slope deviation at 1 Hz. Align the measurements by time and resample them before joining the histories into a feature sequence.',
        pages: '9–13, 27',
      },
      {
        title: 'Define what counts as an unstable approach',
        body: [
          'Standard operating procedure (SOP) rules flag exceedances such as speed, flight path, configuration, or descent-rate limits. The Energy Management (EM) method combines height and speed, compares them to a reference envelope, and uses the magnitude and duration of deviations to label flights.',
          'Energy height Hᴇ = h + V²/(2g) is total mechanical energy divided by aircraft weight. The ideal reference uses glide-path height and a speed schedule. The study sets an empirical event threshold of 3 after aggregating departures from the envelope. These labels define the classifier’s target and require operational validation.',
        ],
        example: 'At h = 100 m, V = 60 m/s and g = 9.81 m/s², Hᴇ is about 283.5 m. The same geometric height with a higher speed raises energy height.',
        pages: '5–8, 14–20',
      },
      {
        title: 'Describe detections and screen possible predictors',
        body: [
          'Of 2,072 flights, SOP flags 433 and EM flags 53. The 53 EM cases are all in the SOP set, leaving 380 SOP-only detections. A separate operational ground truth is needed to establish whether those cases are false alarms.',
          'The study uses engineering judgment to narrow 182 recorded variables to 15 candidates and correlation screening to select eight. Ground speed shows the strongest reported Pearson correlation with energy-area response. A weak one-variable correlation can hide a useful nonlinear or joint pattern.',
        ],
        example: 'A strong positive correlation makes a variable a candidate predictor. Establishing whether it causes the deviation takes additional evidence.',
        pages: '21–23',
      },
      {
        title: 'Train an imbalance-aware sequence model',
        body: [
          'The LSTM learns temporal patterns in QAR sequences and predicts the physics-based EM label. Order matters because an approach that recovers and an approach that deteriorates can have similar averages.',
          'Only 53 of 2,072 flights are EM-labeled unstable approaches (UA), or 2.56%. Oversample only after splitting by flight and only within training. Class weighting changes learning and threshold tuning changes which scores produce alerts.',
        ],
        example: 'Class weighting can increase the loss for missing UA flights. Keep the evaluation flights at their observed distribution so the measured alert performance reflects the data.',
        pages: '24–29',
      },
      {
        title: 'Evaluate performance on the rare positive class',
        body: [
          'An always-stable classifier gets about 97.44% accuracy and misses every UA in these data. With UA as positive, recall = TP/(TP + FN), precision = TP/(TP + FP), and specificity = TN/(TN + FP). F1 balances precision and recall. PR-AUC summarizes precision and recall across thresholds.',
          'The displayed 616-flight matrix has TP = 12, FN = 3, FP = 1, and TN = 600. This gives 80% recall and 99.35% accuracy. The lecture separately mentions 622 validation flights, so state which set of counts supports your calculation.',
        ],
        example: 'Three missed UA cases out of 15 means a 20% miss rate, even when overall accuracy exceeds 99%.',
        pages: '26, 30–32',
      },
      {
        title: 'Choose a threshold and validate at the intended airport',
        body: [
          'Lowering the model’s decision threshold can catch more UA cases and add false alerts. Use held-out flights to see whether that trade-off meets the safety objective and review capacity.',
          'Runway geometry, approach procedures, and trajectories can change the energy reference and the input distribution. Evaluate the pipeline on independent flights from the target operation before relying on the model’s alerts.',
        ],
        example: 'If reviewers can handle more alerts, compare a lower threshold with the current one. Report the number of additional detections and false alerts on the same held-out flights.',
        pages: '33–36',
      },
    ],
    cards: [
      { front: 'Why can SOP and EM give different UA counts for the same flights?', back: 'SOP combines procedural gates and limits. EM applies an energy envelope and an aggregate exceedance threshold.' },
      { front: 'What is the data unit in the approach classifier?', back: 'Each flight contributes a final-approach sequence. Keeping whole flights together in the split avoids leakage from related timestamps.' },
      { front: 'What is the correct order when oversampling rare flight sequences?', back: 'Split by whole flight first. Oversample the training portion only and evaluate on untouched flights.' },
      { front: 'Why does an LSTM help with QAR data?', back: 'It can learn the order and evolution of signals across the final approach. Its target in this study is the energy-based event label.' },
      { front: 'Why is 97.44% accuracy a poor baseline for operational detection?', back: 'An always-stable model earns that accuracy at the observed prevalence and detects zero of the UA cases.' },
      { front: 'What evidence do you need before using the model at a new airport?', back: 'External validation on representative local flights, including the label reference, event detection performance, and threshold trade-offs.' },
    ],
  },
];

export const bimoQuestions = [
  {
    id: 'w11-sampled-minimum', module: 'w11', type: 'mcq',
    prompt: 'The lowest drag among the 25 evaluated wings is at AR = 11.25 and λ = 0.3000. Which statement is justified at the descriptive stage?',
    options: ['The result establishes a global optimum across all feasible wings.', 'This is the lowest-drag wing in the sample. A design between sampled taper levels could improve on it.', 'A taper of 0.3000 minimizes drag for every allowed aspect ratio.', 'Any wing outside the grid has higher drag because the design was full factorial.'],
    answer: 1,
    explanation: 'Descriptive analytics summarizes the evaluator outputs you have. The factorial grid covers the chosen levels. It leaves gaps between those levels, so the sampled baseline still needs comparison with candidates off the grid.',
  },
  {
    id: 'w11-factorial', module: 'w11', type: 'mcq',
    prompt: 'You have 25 factorial designs and 15 off-grid cases. Which workflow best estimates interpolation error for the quadratic and cubic surrogates?',
    options: ['Fit each model on all 40 cases and measure its fit on the 25 grid cases.', 'Fit both models on the 25 factorial cases and compare both against the 15 held-out off-grid evaluator results.', 'Fit the quadratic on the factorial cases and the cubic on the off-grid cases, then compare their training RMSE.', 'Fit both models on the factorial cases and estimate interpolation error using training R² alone.'],
    answer: 1,
    explanation: 'Holding out the same 15 unseen geometries gives a fair comparison of interpolation against the evaluator. Training error measures fit on data the models already saw.',
  },
  {
    id: 'w11-validation-rmse', module: 'w11', type: 'mcq',
    prompt: 'On the same 15 unseen designs, the quadratic has RMSE 4.141 × 10⁻⁵ and the cubic has RMSE 9.543 × 10⁻⁶. What does this support?',
    options: ['The cubic is closer to the evaluator on average in squared-error terms. Check the residuals near the proposed optimum before using it for the design decision.', 'The cubic has a smaller error for every individual design.', 'The quadratic is better because any simpler polynomial must generalize better.', 'The cubic reproduces physical wing performance within 9.543 × 10⁻⁶.'],
    answer: 0,
    explanation: 'Together, the held-out design and lower RMSE support choosing the cubic for interpolation in this case. RMSE summarizes errors across the set and can hide a large local error. The validation target is evaluator output.',
  },
  {
    id: 'w11-sobol', module: 'w11', type: 'mcq',
    prompt: 'Aspect ratio has a Sobol first-order index of 0.98845 and an identical total-order index. What is the best interpretation?',
    options: ['Aspect ratio must be fixed at 0.98845 during optimization.', 'The study attributes 98.845% of individual drag predictions to AR regardless of the input range.', 'AR explains about 98.85% of output variance under the specified input distributions, with negligible interaction contribution.', 'The index proves taper can be chosen arbitrarily in the final design.'],
    answer: 2,
    explanation: 'The first-order index describes variance explained by AR alone. Equality with the total-order index indicates no extra variance contribution from AR interactions under the study assumptions.',
  },
  {
    id: 'w11-improvement', module: 'w11', type: 'numeric',
    prompt: 'The best sampled Cᴅᵢ is 0.00463023 and the direct optimum is 0.00462210. Calculate the percentage reduction relative to the sampled case. Enter the number without the percent sign.',
    answer: 0.176, tolerance: 0.005,
    explanation: 'The reduction is 100 × (0.00463023 − 0.00462210)/0.00463023 ≈ 0.1756%. The sampled case is the baseline in the denominator.',
  },
  {
    id: 'w11-credibility', module: 'w11', type: 'mcq',
    prompt: 'The cubic surrogate has lower off-grid RMSE than the quadratic. What evidence is needed before claiming the selected wing improves real aircraft performance?',
    options: ['Repeat the same surrogate fit until training RMSE is smaller.', 'Use a denser grid on the cubic and choose the minimum without further evaluation.', 'Compare taper values to the nearest sampled grid point.', 'Verify the candidate with the direct evaluator and assess model uncertainty and omitted effects using higher-fidelity analysis or measurements.'],
    answer: 3,
    explanation: 'Off-grid validation establishes interpolation accuracy relative to an approximate evaluator. Real-world value also depends on evaluator error, omitted drag and structure, and other flight conditions.',
  },
  {
    id: 'w11-span-cap', module: 'w11', type: 'numeric',
    prompt: 'A surrogate search is constrained by wing area 20 m² and maximum span 15 m. What is the largest feasible aspect ratio? Give a dimensionless value.',
    answer: 11.25, tolerance: 0.01,
    explanation: 'AR = b²/S. The span limit gives AR ≤ 15²/20 = 11.25. An optimizer’s recommendation has to respect this limit even if its predicted drag improves beyond it.',
  },
  {
    id: 'w12-event-sets', module: 'w12', type: 'mcq',
    prompt: 'SOP flags 433 UA events and Energy Management flags 53, all within the SOP set. Which conclusion is supported by the data?',
    options: ['SOP has exactly 380 false alarms.', 'EM has perfect recall for independently confirmed unstable flights.', 'Energy Management’s threshold should be changed until both methods flag 433 flights.', 'There are 380 SOP-only detections. Their operational validity needs independent evidence.'],
    answer: 3,
    explanation: 'Subtracting the nested sets gives 380 SOP-only detections. A disagreement between definitions alone cannot establish which cases were operationally unstable.',
  },
  {
    id: 'w12-leakage', module: 'w12', type: 'mcq',
    prompt: 'You want to oversample unstable approaches and standardize QAR signals. Which pipeline gives a valid evaluation?',
    options: ['Split by whole flight, estimate scaling from the training flights, and rebalance training only.', 'Oversample complete flights before assigning flights to training and validation.', 'Randomly split individual timestamps, then fit scaling to all timestamps.', 'Fit a separate scaler on validation flights and rebalance the validation set until classes are equal.'],
    answer: 0,
    explanation: 'Keeping each flight in one split prevents near-duplicate sequences from crossing the boundary. Learn preprocessing and perform oversampling using training data, then evaluate on untouched validation flights.',
  },
  {
    id: 'w12-baseline', module: 'w12', type: 'mcq',
    prompt: 'Only 53 of 2,072 flights are EM-labeled UA. What would a classifier that always predicts stable achieve?',
    options: ['About 2.56% accuracy and 97.44% UA recall.', 'About 50% accuracy and 50% recall.', 'About 97.44% accuracy and 0% UA recall.', 'About 97.44% accuracy and 97.44% UA recall.'],
    answer: 2,
    explanation: 'It predicts all 2,019 stable flights correctly, giving 2,019/2,072 ≈ 97.44% accuracy. It misses all 53 positives, so UA recall is zero.',
  },
  {
    id: 'w12-confusion-matrix', module: 'w12', type: 'numeric',
    prompt: 'For UA as positive, the displayed matrix has 12 true positives, 3 false negatives, 1 false positive, and 600 true negatives. What is UA recall as a percentage? Enter the number without the percent sign.',
    answer: 80, tolerance: 0.1,
    explanation: 'Recall measures detections among actual UA events. It is 100 × TP/(TP + FN) = 100 × 12/15 = 80%.',
  },
  {
    id: 'w12-threshold', module: 'w12', type: 'mcq',
    prompt: 'Missing a UA is costly and the safety team can review additional alerts. What threshold experiment should you run on held-out flights?',
    options: ['Raise the UA threshold and expect recall to increase.', 'Lower the UA threshold and measure the increase in detections and false alerts.', 'Keep the UA threshold fixed and remove false-negative flights from validation.', 'Pick the threshold that maximizes accuracy, regardless of the error counts.'],
    answer: 1,
    explanation: 'A lower threshold flags a larger set of flights as UA. On the same flights, true and false positive counts can increase or stay unchanged. Use held-out data to quantify the operational cost of that choice.',
  },
  {
    id: 'w12-generalization', module: 'w12', type: 'mcq',
    prompt: 'A classifier was validated on one runway. A new airport uses different approach procedures. What is the best next step before operational use?',
    options: ['Reuse its threshold because energy height excludes aircraft mass.', 'Validate on local approach timestamps mixed with training flights.', 'Assume the reported 99.35% accuracy transfers if the QAR channels have the same names.', 'Evaluate on independent flights at the target airport, checking segmentation, the energy reference, and alert performance.'],
    answer: 3,
    explanation: 'Runway geometry and approach procedures can shift both the labels and the input distribution. Independent flights from the intended setting are needed to evaluate generalization and choose an operating threshold.',
  },
  {
    id: 'w12-energy-height', module: 'w12', type: 'numeric',
    prompt: 'While preparing energy-based labels, you observe a flight 120 m above the runway reference at 60 m/s. Use g = 9.81 m/s² and calculate the energy height in metres to one decimal place.',
    answer: 303.5, tolerance: 0.1,
    explanation: 'Hᴇ = h + V²/(2g) = 120 + 3,600/19.62 ≈ 303.5 m. The pipeline compares this value with the reference envelope before aggregating deviations across the flight.',
  },
];
