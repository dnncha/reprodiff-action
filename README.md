# ReproDiff

**Which differential expression findings changed after a pipeline update?** Run a release check on two full result tables. Get a job summary, MultiQC table and JUnit results. Inspect individual changes in the [local viewer](https://reprodiff.pages.dev/). No account, upload or runtime package installation required.

[Setup guide](https://reprodiff.pages.dev/pipelines) · [Example workflow](.github/workflows/example.yml) · [Nextflow process](main.nf) · [Snakemake rule](Snakefile)

## GitHub Actions

Add this step to an existing job after checkout and analysis. Both files must be present on the same runner. The action includes the CLI and uses the runner’s Node 24 runtime.

```yaml
- uses: dnncha/reprodiff-action@v2.2.1
  id: findings
  with:
    baseline: reference/results.tsv
    candidate: results/current.tsv
```

The step posts a summary and emits a warning when a finding changes. Add `enforce: 'true'` under `with` to fail on review. Invalid input fails in either mode. Use `steps.findings.outputs.decision` for `pass` or `review` and `steps.findings.outputs.reports` for the temporary directory on this runner. Use `if: always()` when collecting outputs after a strict failure and check the directory was produced. Pin the action to the full release commit for a fixed dependency.

## Try it locally

Use Node.js 22 or newer. Copy these commands into a fresh directory.

```sh
git clone --depth 1 --branch v2.2.1 https://github.com/dnncha/reprodiff-action.git
cd reprodiff-action
node reprodiff.mjs example/baseline.tsv example/candidate.tsv --ci checks --advisory
cat checks/summary.md
```

The synthetic example has one loss, one reversal, one gain and one retained finding. Repeat with the baseline as both inputs and a fresh output directory to see a pass. In a real release, use an approved baseline stored independently of the candidate. Keep the samples, contrast direction, effect scale and identifier namespace consistent.

## Nextflow and Snakemake

Choose one command in the cloned directory. Node must be available on the execution host. Use a separate working directory for each run.

```sh
nextflow run main.nf --baseline example/baseline.tsv --candidate example/candidate.tsv
```

```sh
snakemake --cores 1 --config baseline=example/baseline.tsv candidate=example/candidate.tsv
```

Both examples write advisory reports to `reprodiff-results/`. Run `multiqc reprodiff-results` to include the table. Use one comparison series per MultiQC report. Nextflow exposes `REPRODIFF.out.summary`, `REPRODIFF.out.junit` and `REPRODIFF.out.multiqc` for downstream steps. Use the process outputs for dependencies. The published copies can arrive asynchronously.

## Adopt a release check

1. Compare one complete CSV or TSV per contrast, with one row per feature. Common headers include gene_id, log2FoldChange and padj, or id, logFC and FDR. In [nf-core/differentialabundance](https://nf-co.re/differentialabundance/latest/docs/output), choose a compatible full `.results.tsv` table. Avoid filtered lists. Confirm the detected columns and interpretation in the viewer.
2. Start in advisory mode. Default calls require adjusted p ≤ 0.05 and a nonzero effect. Review is requested for lost, gained or reversed calls, unmatched IDs, changed assessability or no comparable rows. A review does not establish a scientific error.
3. Protect specific findings by saving a release policy in the viewer. Pass that JSON path as the action’s `policy` input or use `--policy policy.json` in the CLI. Keep the approved baseline and policy outside the control of the proposed change. Policies bind exact baseline bytes.
4. To block releases with the CLI, omit `--advisory`. Exit 0 passes, 1 needs review and 2 means invalid input or output failure. With `--advisory --ci NEW_DIR`, review returns 0 while the reports retain the decision. JUnit consumers may still fail the job on review.

## Privacy and scope

The action publishes aggregate counts and thresholds to the job summary. The CLI writes aggregates to `summary.md`, `junit.xml` and `reprodiff_mqc.json`. These omit filenames and feature IDs. Review whether counts may be shared. Use trusted runners and never commit sensitive study data to public repositories.

For local investigation add `--html review.html`. This file includes every input column. Keep it private, along with policies and detailed JSON. Open only trusted HTML. This release bundle includes the standalone executable and embedded offline viewer. See the [viewer](https://reprodiff.pages.dev/) for methods and validation. Research use only.

## Licence

ReproDiff and the bundled CLI are available under the [MIT licence](LICENSE). The embedded fonts retain the SIL Open Font License 1.1. See [Public Sans](LICENSE-PublicSans.txt) and [Source Serif 4](LICENSE-SourceSerif4.txt).
