/**
 * Bayesian comparison: polylaminin pilot cohort conversion rate vs. published
 * natural-history base rates for AIS A -> C/D conversion, stratified by
 * injury level (cervical vs thoracic) where data allows.
 *
 * Method: Beta-Binomial conjugate model.
 *   Prior: Beta(a0, b0) derived from each natural-history comparator cohort
 *          (treating its reported rate + N as pseudo-observations).
 *   Likelihood: observed conversions in the polylaminin cohort.
 *   Posterior: Beta(a0 + k, b0 + n - k).
 *
 * We also run a simple one-sided exact binomial test (treating the
 * comparator rate as a fixed null rate) as a complementary, assumption-light
 * check, since n=8 is too small for asymptotic methods.
 *
 * This is NOT a claim of efficacy. It quantifies: "given only 8 patients,
 * how surprising is a 6/8 (or 6/6 survivor) conversion rate if the true
 * rate equals a plausible natural-history baseline?" That is a precise,
 * falsifiable, and honest question -- unlike a bare headline.
 *
 * Run: node scripts/bayesian_conversion_analysis.js
 */

const fs = require('fs');
const path = require('path');

// ---- Beta function helpers (no external deps) ----
function logGamma(x) {
  // Lanczos approximation
  const g = 7;
  const c = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028,
    771.32342877765313, -176.61502916214059, 12.507343278686905,
    -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7
  ];
  if (x < 0.5) {
    return Math.log(Math.PI / Math.sin(Math.PI * x)) - logGamma(1 - x);
  }
  x -= 1;
  let a = c[0];
  const t = x + g + 0.5;
  for (let i = 1; i < g + 2; i++) a += c[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}
function logBeta(a, b) {
  return logGamma(a) + logGamma(b) - logGamma(a + b);
}
function betaPdf(x, a, b) {
  if (x <= 0 || x >= 1) return 0;
  return Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) - logBeta(a, b));
}
function betaMean(a, b) { return a / (a + b); }
// Incomplete beta via continued fraction (Numerical Recipes) for CDF / CI
function betacf(x, a, b) {
  const MAXIT = 200, EPS = 3e-12, FPMIN = 1e-300;
  let qab = a + b, qap = a + 1, qam = a - 1;
  let c = 1, d = 1 - qab * x / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d; h *= d * c;
    aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1 / d;
    const del = d * c; h *= del;
    if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}
function betaInc(x, a, b) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const bt = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) +
    a * Math.log(x) + b * Math.log(1 - x));
  if (x < (a + 1) / (a + b + 2)) return bt * betacf(x, a, b) / a;
  return 1 - bt * betacf(1 - x, b, a) / b;
}
// invert betaInc via bisection to get quantiles (CI bounds)
function betaQuantile(p, a, b) {
  let lo = 0, hi = 1;
  for (let i = 0; i < 100; i++) {
    const mid = (lo + hi) / 2;
    if (betaInc(mid, a, b) < p) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}
function betaPosteriorSummary(a, b) {
  return {
    mean: betaMean(a, b),
    ci95_lo: betaQuantile(0.025, a, b),
    ci95_hi: betaQuantile(0.975, a, b),
  };
}
// exact one-sided binomial P(X >= k | n, p0)
function logChoose(n, k) {
  return logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1);
}
function binomPGE(k, n, p0) {
  let s = 0;
  for (let i = k; i <= n; i++) {
    s += Math.exp(logChoose(n, i) + i * Math.log(p0) + (n - i) * Math.log(1 - p0));
  }
  return s;
}

// ---- Data ----
// Pseudo-observations for each comparator, used to build an informative prior.
// weight caps effective prior sample size at the comparator's actual N
// (so the prior can be overwhelmed by the tiny trial data appropriately,
// reflecting Bayesian humility about an 8-patient trial).
const comparators = [
  {
    name: 'NACTN+EMSCI+SCIMS pooled (thoracic T2-T12, AIS A only)',
    rate: 0.211, n: 170,
  },
  {
    name: 'van Middendorp pooled analysis (1162 patients, all levels)',
    rate: 0.30, n: 1162,
  },
  {
    name: 'Cervical AIS A tetraplegia registry (1-year)',
    rate: 0.145, n: undefined, // N not reported in source abstract; use moderate pseudo-N
  },
];

const DEFAULT_PSEUDO_N = 150; // used when source N unavailable/unspecified

function buildPrior(rate, n) {
  const effN = n || DEFAULT_PSEUDO_N;
  const a0 = rate * effN;
  const b0 = (1 - rate) * effN;
  return { a0: Math.max(a0, 0.5), b0: Math.max(b0, 0.5), effN };
}

// Polylaminin trial observed outcomes (from Table 3 / Results, digitized from
// data/participants_table3_digitized.csv — see that file for per-patient detail)
const trialScenarios = [
  {
    label: 'All enrolled (intention-to-treat), n=8',
    k: 6, n: 8,
  },
  {
    label: '12-month survivors only, n=6',
    k: 6, n: 6,
  },
];

console.log('='.repeat(78));
console.log('POLYLAMININ PILOT — BAYESIAN COMPARISON AGAINST PUBLISHED NATURAL HISTORY');
console.log('='.repeat(78));
console.log('Method: Beta-Binomial posterior using each comparator rate as an');
console.log('informative prior, updated with trial outcomes. Also reports an exact');
console.log('one-sided binomial P(X>=k | n, p0) treating comparator rate as fixed null.');
console.log('NOT a claim of efficacy — a transparent estimate of how surprising the');
console.log('observed 6/8 (or 6/6) conversion rate is under each natural-history prior.\n');

const results = [];

for (const comp of comparators) {
  const prior = buildPrior(comp.rate, comp.n);
  for (const scen of trialScenarios) {
    const aPost = prior.a0 + scen.k;
    const bPost = prior.b0 + (scen.n - scen.k);
    const post = betaPosteriorSummary(aPost, bPost);
    const pExact = binomPGE(scen.k, scen.n, comp.rate);

    const row = {
      comparator: comp.name,
      comparator_rate: comp.rate,
      comparator_effective_n: prior.effN,
      scenario: scen.label,
      observed_k: scen.k,
      observed_n: scen.n,
      observed_rate: +(scen.k / scen.n).toFixed(3),
      posterior_mean: +post.mean.toFixed(3),
      posterior_ci95: [+post.ci95_lo.toFixed(3), +post.ci95_hi.toFixed(3)],
      exact_binomial_p_one_sided: +pExact.toExponential(3),
    };
    results.push(row);

    console.log(`Comparator: ${comp.name}`);
    console.log(`  baseline rate = ${(comp.rate*100).toFixed(1)}%  (prior effective N = ${prior.effN})`);
    console.log(`  Trial scenario: ${scen.label} -> observed ${scen.k}/${scen.n} = ${(scen.k/scen.n*100).toFixed(1)}%`);
    console.log(`  Posterior conversion-rate estimate: ${(post.mean*100).toFixed(1)}%  (95% CI ${(post.ci95_lo*100).toFixed(1)}-${(post.ci95_hi*100).toFixed(1)}%)`);
    console.log(`  Exact one-sided binomial P(X>=${scen.k} | n=${scen.n}, p0=${comp.rate}) = ${pExact.toExponential(3)}`);
    console.log('');
  }
}

fs.writeFileSync(
  path.join(__dirname, '..', 'data', 'bayesian_results.json'),
  JSON.stringify(results, null, 2)
);
console.log('Results written to data/bayesian_results.json');
console.log('\nCaveats (read before citing any number above):');
console.log('- n=8 (or n=6) is far too small for these intervals to be decisive;');
console.log('  wide CIs are the honest answer, not a bug.');
console.log('- Comparator cohorts differ in injury level mix, era, and inclusion');
console.log('  criteria from the polylaminin cohort (which mixed 4 cervical + 4');
console.log('  thoracic patients) — this is a sanity-check against literature context,');
console.log('  not a matched control comparison.');
console.log('- Open-label, single-arm, no blinding, no placebo arm, no pre-registered');
console.log("  efficacy hypothesis (confirmed in the paper's own Methods).");
console.log('- Early AIS reassessment (<72h) can inflate apparent conversion due to');
console.log('  spinal-shock-related misclassification; the paper explicitly flags that');
console.log('  all 6 converters had confirmed-complete status beyond the acute phase,');
console.log('  which is a genuine methodological strength worth crediting.');
