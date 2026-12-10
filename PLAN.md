# PLAN.md — Polylaminin Reproducibility Project

## Goal
Turn a viral social post about a promising spinal-cord-injury pilot study into (1) a rigorous, public, reproducible bioinformatics/biostatistics sanity-check, and (2) a genuine, low-friction offer of collaboration to the study's lead investigator, Dr. Tatiana Coelho-Sampaio.

## Scope — what we ARE doing
- Digitizing the trial's own published per-patient outcome table (Table 3, *Spinal Cord* 2026 paper) into open CSV data.
- Sourcing 3 independent, peer-reviewed natural-history AIS-A-conversion baseline rates with full citations.
- Running a transparent, assumption-documented statistical comparison (Beta-Binomial posterior + exact binomial test) in a small, dependency-free Node.js script anyone can audit and re-run.
- Publishing all of this as a public static dashboard (GitHub Pages) with every caveat stated plainly, not just the headline number.
- Drafting (not yet sending without explicit confirmation of recipient contact info) an outreach email to Dr. Coelho-Sampaio offering free, no-strings statistical/bioinformatics collaboration support for the now-approved formal controlled trial.

## Scope — what we are NOT doing
- No wet-lab biology, no claims about laminin mechanism beyond what's in the cited papers.
- No efficacy claims. Every surfaced statistic is paired with the explicit caveat that n=6-8, open-label, no control arm, means this cannot establish efficacy.
- No re-analysis of raw patient-level clinical data we don't have access to (MRI images, EMG traces, etc.) — only the aggregate/summary numbers the paper itself published.
- No unsolicited mass outreach — one considered, honest email to the corresponding/senior author only, after the dashboard exists so there's something concrete to share.

## Status
- [x] Private repo created: `menonpg/polylaminin-reproducibility`
- [x] Digitized Table 3 → `data/participants_table3_digitized.csv`
- [x] Sourced 3 comparator cohorts → `data/comparator_conversion_rates.csv`
- [x] Built Beta-Binomial + exact binomial analysis script → `scripts/bayesian_conversion_analysis.js`
- [x] Ran analysis, captured output → `data/bayesian_results.json`
- [x] Built public dashboard → `docs/index.html`
- [ ] Enable GitHub Pages on this repo (needs repo to be public, OR GitHub Pages on private repo requires paid plan — confirm with user which path)
- [ ] Draft outreach email to Dr. Coelho-Sampaio (need to locate a real, published contact — UFRJ faculty page or corresponding-author email from the paper)
- [ ] User sign-off before sending any outreach email

## Key numbers (see docs/index.html and data/bayesian_results.json for full detail)
- Trial: 6/8 enrolled (75%), 6/6 twelve-month survivors (100%) converted AIS A → C/D.
- Natural history baselines: 14.5% (cervical registry), 21.1% (pooled thoracic NACTN/EMSCI/SCIMS), 30% (van Middendorp pooled meta-analysis).
- Exact one-sided binomial P(X≥6 | n=8) ranges from 2.0e-4 to 1.1e-2 depending on which baseline is used as the null.
- Posterior (Beta-Binomial, literature-informed prior) estimates land close to the baseline priors themselves (17.6–30.4%) because the trial's n is tiny relative to the registries' — this is the honest Bayesian answer: 8 patients cannot overturn a 170-1162-patient prior on its own, even though the raw rate looks dramatic.

## Outreach draft (not yet sent)
Short email: introduce self and the dashboard, explain it is independent/non-affiliated commentary, link to the live page + repo, offer free collaboration on biostats/bioinformatics for the regulator-approved controlled trial, invite correction of any digitization error, no ask attached beyond "happy to help if useful."
