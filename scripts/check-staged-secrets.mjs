#!/usr/bin/env node
// Looks for things shaped like a password or key in a commit being made. A help, not a guarantee.
//
//   node scripts/check-staged-secrets.mjs                        the staged lines that are new since HEAD
//   node scripts/check-staged-secrets.mjs --message-file <path>  a commit message file, all of it
//
// Exit 0: nothing found. Exit 1: something found, or it could not check.
// A made-up example that trips it: end that line with `pragma: allowlist secret`.
// Some of what it does not see: a key of a shape not listed below, split over two lines or encoded; any commit made
// without the hooks (`--no-verify`, `git am`, a clone where they are not on).
// `git commit -v` puts the diff in the message file. If that stops a commit that removes a key, use `--no-verbose`.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const SHAPES = [
  ["private key", /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP |ENCRYPTED )?PRIVATE KEY(?: BLOCK)?-----/],
  ["AWS key", /\bAKIA[0-9A-Z]{16}\b/],
  ["Stripe key", /\b[sr]k_live_[0-9a-zA-Z]{16,256}/],
  ["Stripe webhook secret", /\bwhsec_[0-9a-zA-Z+/=]{24,256}/],
  ["GitHub token", /\b(?:gh[pousr]_[0-9A-Za-z]{36,255}|github_pat_[0-9A-Za-z_]{40,255})/],
  ["Google key", /\bAIza[0-9A-Za-z_-]{35}(?![0-9A-Za-z_-])/],
  ["Slack token", /\bxox[baprs]-[0-9A-Za-z-]{10,256}/],
  ["Slack webhook", /\bhttps:\/\/hooks\.slack\.com\/services\/[A-Za-z0-9]{1,64}\/[A-Za-z0-9]{1,64}\/[A-Za-z0-9]{16,64}/],
  ["Anthropic key", /(?<![A-Za-z0-9_-])sk-ant-[a-z]{2,10}\d{2}-[A-Za-z0-9_-]{40,300}/],
  ["OpenAI key", /(?<![A-Za-z0-9_-])sk-(?:(?:proj|svcacct|admin|None)-[A-Za-z0-9_-]{40,300}|[A-Za-z0-9]{40,300}(?![A-Za-z0-9]))/],
  ["Render key", /\brnd_[A-Za-z0-9]{24,128}/],
  ["Doppler token", /\bdp\.(?:st|ct|pt|sa|scim|audit)\.[A-Za-z0-9._-]{20,256}/],
  ["SendGrid key", /\bSG\.[A-Za-z0-9_-]{16,64}\.[A-Za-z0-9_-]{30,128}/],
  ["Supabase key", /\b(?:sbp_[A-Za-z0-9]{32,128}|sb_secret_[A-Za-z0-9_-]{20,256})/],
  ["PostHog key", /\bphx_[A-Za-z0-9]{30,128}/],
  ["Sentry token", /\bsntry[su]_[A-Za-z0-9+/=_-]{30,512}/],
  ["npm token", /\bnpm_[A-Za-z0-9]{36}/],
  ["Cloudflare token", /\bcf(?:ut|at|k)_[A-Za-z0-9_-]{40,128}/],
];
const DATABASE_URL =
  /\b(?:mongodb(?:\+srv)?|postgres(?:ql)?|mysql|rediss?|amqps?):\/\/[^\s:/@"'`]{0,256}:([^\s/@"'`]{1,512})@([^\s:/"'`]{0,256})/g;
const EXAMPLE_PASSWORD = /^(?:password|pass|changeme|<[^>]*>|\*+)$/i;
const EXAMPLE_HOST = /^(?:localhost|127\.0\.0\.1|(?:[^@]*\.)?example\.com)$/i;
const ALLOW = /pragma:\s*allowlist secret\s*(?:\*\/|-->)?\s*$/i;

function kindOf(line) {
  if (ALLOW.test(line)) return null;
  for (const [kind, shape] of SHAPES) if (shape.test(line)) return kind;
  for (const [, password, host] of line.matchAll(DATABASE_URL))
    if (!EXAMPLE_PASSWORD.test(password) && !EXAMPLE_HOST.test(host)) return "database address with a password";
  return null;
}

function refuse(message) {
  console.error(`\nCommit refused: ${message}\n`);
  process.exit(1);
}

const args = process.argv.slice(2);
const found = [];

if (args[0] === "--message-file" && args.length === 2) {
  let message;
  try {
    message = readFileSync(args[1], "utf8");
  } catch {
    refuse("the commit message could not be read, so it was not checked.");
  }
  message.split("\n").forEach((line, i) => {
    const kind = kindOf(line);
    if (kind) found.push(`${kind}, commit message line ${i + 1}`);
  });
} else if (args.length === 0) {
  let diff;
  try {
    // Renamed files, files marked binary and custom diff tools are all read as plain added lines.
    diff = execFileSync(
      "git",
      ["--no-replace-objects", "-c", "core.quotePath=false", "diff", "--cached", "--unified=0", "--inter-hunk-context=0", "--no-color", "--no-renames", "--text",
        "--no-textconv", "--no-ext-diff", "--src-prefix=a/", "--dst-prefix=b/",
        "--output-indicator-new=+", "--output-indicator-old=-"],
      { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] },
    );
  } catch {
    refuse("the staged change could not be read, so it was not checked.");
  }
  let file = "?";
  let line = 0;
  let inHunk = false;
  for (const text of diff.split("\n")) {
    if (text.startsWith("diff --git ")) inHunk = false;
    else if (text.startsWith("@@")) {
      inHunk = true;
      line = Number(/\+(\d+)/.exec(text)?.[1] ?? 0);
    } else if (!inHunk && text.startsWith("+++ ")) file = text.slice(4).replace(/^"?b\//, "").replace(/"$/, "");
    else if (inHunk && text.startsWith("+")) {
      const kind = kindOf(text.slice(1));
      if (kind) found.push(`${kind}, ${kindOf(file) ? "a file whose name also looks like a key" : file} line ${line}`);
      line++;
    }
  }
} else {
  refuse("the check was called with arguments it does not know.");
}

if (found.length > 0) {
  refuse(
    `this looks like a secret.\n${found.map((f) => `  ${f}`).join("\n")}\n` +
      "Take it out and commit again. If it was ever pushed or shared, replace the key too.\n" +
      "A made-up example? End that line with: pragma: allowlist secret",
  );
}
