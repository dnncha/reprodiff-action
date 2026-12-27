import tempfile
import subprocess
import shutil
from pathlib import Path

rule reprodiff:
    input:
        cli=workflow.source_path("reprodiff.mjs"),
        baseline=config["baseline"],
        candidate=config["candidate"]
    output:
        "reprodiff-results/summary.md",
        "reprodiff-results/reprodiff_mqc.json",
        "reprodiff-results/junit.xml"
    run:
        with tempfile.TemporaryDirectory() as work:
            folder = Path(work) / "checks"
            subprocess.run(["node", input.cli, "--ci", folder, "--advisory", "--", input.baseline, input.candidate], check=True)
            for path in output:
                shutil.copyfile(folder / Path(path).name, path)
