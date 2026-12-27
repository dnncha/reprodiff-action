params.baseline = null
params.candidate = null
params.outdir = 'reprodiff-results'

process REPRODIFF {
    publishDir params.outdir, mode: 'copy', overwrite: true

    input:
    path 'reprodiff.mjs'
    path 'baseline.tsv'
    path 'candidate.tsv'

    output:
    path 'summary.md', emit: summary
    path 'junit.xml', emit: junit
    path 'reprodiff_mqc.json', emit: multiqc

    script:
    """
    node reprodiff.mjs baseline.tsv candidate.tsv --ci checks --advisory
    mv checks/* .
    """
}

workflow {
    if (!params.baseline || !params.candidate) error 'Supply --baseline and --candidate'
    REPRODIFF(
        file("${projectDir}/reprodiff.mjs", checkIfExists: true),
        file(params.baseline, checkIfExists: true, glob: false),
        file(params.candidate, checkIfExists: true, glob: false)
    )
}
