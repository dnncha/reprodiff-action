const {spawnSync}=require("node:child_process")
const {mkdtempSync,readFileSync,appendFileSync}=require("node:fs")
const {join,resolve}=require("node:path")
const env=process.env

function run() {
  const {INPUT_BASELINE:base,INPUT_CANDIDATE:next,INPUT_POLICY:policy,INPUT_ENFORCE:enforce="false"}=env
  if (!base || !next || !["true","false"].includes(enforce)) throw Error("Set baseline and candidate paths. Use true or false for enforce.")
  const dir=join(mkdtempSync(join(env.RUNNER_TEMP,"reprodiff-")),"reports")
  const args=[join(__dirname,"reprodiff.mjs"),"--ci",dir]
  if (policy) args.push("--policy",resolve(policy))
  const result=spawnSync(process.execPath,[...args,"--",resolve(base),resolve(next)],{encoding:"utf8"})
  if (result.status!==0 && result.status!==1) throw Error("Could not compare tables. Check paths, headers, IDs and policy with the local CLI.")
  const summary=readFileSync(join(dir,"summary.md"),"utf8")
  const review=result.status===1
  if (!summary.startsWith("## ReproDiff · "+(review?"Review required":"Checks passed"))) throw Error("No matching decision in report.")
  appendFileSync(env.GITHUB_STEP_SUMMARY,summary+"\n")
  appendFileSync(env.GITHUB_OUTPUT,"decision="+(review?"review":"pass")+"\nreports="+dir+"\n")
  if (review) {
    const strict=enforce==="true"
    console.log((strict?"::error::":"::warning::")+"ReproDiff flagged changes. See the job summary.")
    if (strict) process.exitCode=1
  } else console.log("ReproDiff checks passed.")
}
try { run() } catch (error) {
  console.error("::error::ReproDiff could not complete the check.")
  if (error.code==null) console.error(error.message)
  process.exitCode=2
}
