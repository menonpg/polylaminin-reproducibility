# Polylaminin Reproducibility Project

**An independent, data-driven sanity check of the polylaminin acute spinal cord injury (SCI) pilot study — not a replication of the biology, a replication of the *statistics*.**

## Background

Dr. Tatiana Coelho-Sampaio (Federal University of Rio de Janeiro) has spent 25+ years developing **polylaminin**, a lab-stabilized polymeric form of laminin (an extracellular matrix protein involved in axon growth and nerve regeneration). Her team ran a first-in-human pilot study: 8 patients with *functionally complete* (AIS grade A) acute traumatic spinal cord injury received a single intramedullary polylaminin injection within days of trauma.

**Headline result:** 6 of 8 enrolled participants (and all 6 who survived to 12-month follow-up) converted from AIS A (complete injury, no motor/sensory function below the lesion) to AIS C or D (incomplete injury, with measurable voluntary motor recovery). One participant with a C5 (very high cervical) injury regained the ability to walk.

This is published and peer-reviewed as a safety/feasibility pilot study in *Spinal Cord* (Nature Portfolio): Menezes et al., "Intramedullary injection of polymerized laminin in acute traumatic spinal cord injury: a first-in-human pilot study," 2026. DOI: [10.1038/s41393-026-01238-6](https://doi.org/10.1038/s41393-026-01238-6). An earlier preprint describing the same cohort's early (1-month) outcomes is on medRxiv ([10.1101/2024.02.19.24301010](https://doi.org/10.1101/2024.02.19.24301010)).

Spontaneous ("natural history") recovery from a *true* complete SCI is well-documented to be rare — published registry-based estimates range roughly **14.5% to 30%** depending on injury level, era, and cohort definition (see `data/comparator_conversion_rates.csv` for sourced figures). A **75% (6/8) or 100% (6/6 survivors)** conversion rate in a pilot cohort is a striking departure from those baselines — *if* the comparison is apples-to-apples, which it explicitly is not (open-label, n=8, no control arm, mixed injury levels).

## What this repo does

We are **not** claiming polylaminin works, and we are **not** trying to do wet-lab biology we have no ability to run. What we *can* do, with publicly available numbers and open tooling, is:

1. **Digitize the trial's own published outcome table** (Table 3 of the Spinal Cord paper) into a clean, structured, machine-readable dataset — because right now the only way to understand the per-patient trajectory is to read a dense table buried in a PDF.
2. **Source and tabulate the best available natural-history comparator rates** from independent, peer-reviewed registries (NACTN/EMSCI/SCIMS pooled analysis, van Middendorp et al. pooled meta-analysis, cervical-specific registry data) so the "75%" headline has something real to be compared against.
3. **Run a transparent, reproducible statistical comparison** (Bayesian Beta-Binomial posterior + exact one-sided binomial test) quantifying exactly how surprising the observed conversion rate is under each natural-history baseline — with every assumption, prior, and caveat stated in the code, not hidden in a sentence of prose.
4. **Publish all of this as a public, interactive dashboard** so anyone — patients, clinicians, other researchers, journalists — can see the actual per-patient data and the actual statistical reasoning, not just a quote-tweet summary.
5. **Reach out to Dr. Coelho-Sampaio's team** to share this analysis, invite correction of any digitization errors, and offer this as free, no-strings bioinformatics/biostatistics support as her group moves into the formal Brazilian-regulator-approved clinical trial (the actual powered study that can answer the efficacy question this pilot cannot).

## Repository structure

```
data/
  participants_table3_digitized.csv   — per-patient AIS trajectory, digitized from the paper's Table 3
  comparator_conversion_rates.csv     — sourced natural-history baseline rates with citations
  bayesian_results.json               — output of the statistical analysis script
scripts/
  bayesian_conversion_analysis.js     — Beta-Binomial + exact binomial comparison (Node.js, zero dependencies)
docs/
  index.html                          — public GitHub Pages dashboard presenting all of the above
PLAN.md                               — project plan, scope boundaries, and outreach draft
```

## Key caveats (stated once here, repeated in the dashboard)

- n=8 (6 evaluable at 12 months) is a **pilot/feasibility study by explicit design** — the paper's own Methods state no formal hypothesis testing or sample-size calculation was performed, and efficacy was an exploratory secondary endpoint.
- No control/placebo arm. No blinding. Single-arm, open-label, multi-site academic trial.
- The natural-history comparator cohorts differ from this cohort in era, injury-level mix (this trial: 4 cervical + 4 thoracic), and inclusion criteria — this is **contextualization against literature, not a matched-control comparison**.
- Early AIS reassessment within 72h of injury can artificially inflate conversion rates due to resolving spinal shock being misread as recovery — the paper is explicit that all 6 converters had their "complete injury" baseline reconfirmed beyond the acute phase (3 at ≥72h initial exam, 3 at 48h reassessment), which is a genuine methodological strength worth crediting rather than dismissing.
- Three of eight participants died during the study, from causes the Brazilian ethics authority (CONEP) reviewed and determined were not attributable to the intervention (pneumonia, cardiac tamponade likely related to the initial trauma, and sepsis from a pressure ulcer after discharge).

This project exists to make the *statistics* rigorous and reproducible for a result that is already, on its own transparent terms, exploratory. It is not medical advice, not a clinical endorsement, and not a substitute for the formal controlled trial now underway.

## License

Code: MIT. Digitized data is derived from a published, peer-reviewed paper under its own license terms — see citations in `data/*.csv` for provenance; verify against the original tables before any downstream use.
