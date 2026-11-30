import { execFileSync } from "node:child_process";
const git = (args) => execFileSync("git", args, { maxBuffer: 30_000_000 });
const paths = git([
  "diff",
  "--cached",
  "--name-only",
  "--diff-filter=ACMR",
  "-z",
])
  .toString()
  .split("\0")
  .filter(Boolean);
const patterns = [
  /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/,
  /\bsbp_[a-f0-9]{32,}\b/,
  /\bsb_secret_[A-Za-z0-9_-]{20,}\b/,
  /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b/,
  /\bgithub_pat_[A-Za-z0-9_]{30,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}\b/,
  /(?:postgres(?:ql)?):\/\/[^\s:]+:[^\s@]+@[^\s]+/,
];
const findings = [];
let textFiles = 0,
  binaryFiles = 0;
for (const path of paths) {
  if (/(^|\/)\.env(?:\.|$)/.test(path) && path !== ".env.example")
    findings.push({ path, reason: "Environment file staged" });
  if (
    /(?:^|\/)(?:node_modules|\.next|\.auth|test-results(?:-[^/]*)?)\//.test(
      path,
    ) ||
    /\.(?:pem|key|p12|pfx|jks|har|trace|dump)$/i.test(path)
  )
    findings.push({ path, reason: "Sensitive/runtime artifact staged" });
  const buffer = git(["show", ":" + path]);
  if (buffer.includes(0)) {
    binaryFiles++;
    continue;
  }
  textFiles++;
  const lines = buffer.toString("utf8").split(/\r?\n/);
  for (let i = 0; i < lines.length; i++)
    if (patterns.some((p) => p.test(lines[i])))
      findings.push({
        path,
        line: i + 1,
        reason: "Potential credential pattern (value suppressed)",
      });
}
console.log(
  JSON.stringify(
    { stagedFiles: paths.length, textFiles, binaryFiles, findings },
    null,
    2,
  ),
);
if (findings.length) process.exitCode = 1;
