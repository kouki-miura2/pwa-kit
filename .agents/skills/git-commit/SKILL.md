---
name: git-commit
description: Commits changes to Git after checking that they contain no secrets. Use whenever the user asks to commit, including as part of a larger request such as commit and push.
---

# Git commit

Before anything else, write this line in the chat, so that the user can see that this skill is in use: `Using .agents/skills/git-commit/SKILL.md`

Never commit secrets. If there is one, or you cannot tell, do not commit: report it instead.

## 1. Stage the changes

1. Run `git status --short` and `git diff HEAD`, and read the untracked files.
2. Stage the files that the user asked to commit, by name. If they did not say which, stage the files that belong to the task, and leave out unrelated changes.

Before staging, leave out files that usually hold secrets, such as `.env`, `.dev.vars`, private keys, and credential files, and treat them as a finding in step 2. Templates such as `.env.example` are fine if they hold no real values.

## 2. Check for secrets

Check exactly what will be committed, including lines staged before you started:

1. List the staged files: `git diff --cached --name-status`
2. List the files with lines that look like secrets. This prints only file names, so that the values stay out of the output:

   ```bash
   git diff --cached --name-only -G'-----BEGIN [A-Z ]*PRIVATE KEY|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|gh[pousr]_[0-9A-Za-z]{36}|github_pat_|glpat-|xox[abeprs]-|sk-[0-9A-Za-z_-]{20}|[rs]k_live_|eyJ[0-9A-Za-z_-]+\.eyJ|://[^/ :@]+:[^/ @]+@|([Ss][Ee][Cc][Rr][Ee][Tt]|[Pp][Aa][Ss][Ss][Ww][Oo][Rr][Dd]|[Tt][Oo][Kk][Ee][Nn]|[Aa][Pp][Ii]_?[Kk][Ee][Yy])[A-Za-z_]*["'\'']?[[:space:]]*[:=]'
   ```

3. Read all of `git diff --cached`. The command above misses secrets in other formats, and also lists harmless lines, so its result alone does not decide.

Secrets include API keys, access tokens, passwords, private keys, connection strings with credentials, webhook URLs, and session cookies. Look in tests, comments, docs, and logs too.

Not secrets: placeholders, obviously fake test values, variable names without a value, and values meant to be public, such as the Google Analytics measurement ID.

## 3. If there is a secret, stop and report

- Do not commit anything, not even the other files. Do not push.
- Unstage what you staged with `git restore --staged <file>`. Do not change or delete the files.
- Report the file, the line number, and the kind of secret. Never repeat the value.
- Suggest a fix, such as moving the value to an ignored `.env` file. If the value is already in the Git history, say that it has to be revoked, because removing it from the files is not enough.
- Commit only after the user has fixed it or confirmed that it is not a secret. After a fix, start again from step 1.

## 4. Commit

- Write the message in English, as in the history: `<type>: <summary>`, with a type such as `feat`, `fix`, `docs`, `style`, or `chore`, and a lowercase imperative summary. For larger changes, add a body with a bullet list.
- The pre-commit hook formats, lints, and type-checks. If it fails, fix the cause, and repeat step 2 before trying again. Never skip it with `--no-verify`.
- Push only if the user asked for it.
- Report the commit hash and message, and that the check found no secrets.
