---
name: verify-brainage04-github-io
description: Verify brainage04.github.io profile, project catalogue navigation and category disclosure.
---

# brainage04.github.io verification

## Doctor

Run `nomad-heavy --status` and `test -x .omp/skills/verify-brainage04-github-io/drive && test ! -e verify-proof && test ! -e dist` in a fresh disposable checkout. Require an eligible node with Nix and Node 24. Use a separate checkout for each run. Repeat after errors.

## Launch

```bash
root=~/agent-work/"${TASK:?set TASK to the task name}"/verify/brainage04.github.io
mkdir -p "$root"
proof=$(mktemp -d "$root/profile-projects-discord.XXXXXX")
nomad-heavy --mem 2G --checkout "$PWD" --fetch verify-proof -- nix shell nixpkgs#chromium -c .omp/skills/verify-brainage04-github-io/drive >"$proof/run.log" 2>&1
```

Look for `Loaded` with the site title. The helper installs Playwright Core in scratch and starts sandboxed headless Chromium with a fresh profile.

## Drive

Follow the profile page link to the catalogue and expand the Discord group. Playwright serves the built files at `http://127.0.0.1/` without opening a port. External page requests are blocked. Read `skill://verify-brainage04-github-io/features/README.md` for individual checks.

## Evidence

Require exit zero and `Verified brainage04.github.io` in the log. Compare `profile`, `projects`, `mods` and `discord` snapshots for the owner, closed catalogue, whole mod icons and visible HiBackBot entry.

## Cleanup

The helper closes Chromium and removes its temporary dependencies. Move even partial output with `mv verify-proof "$proof/"`. Run `for id in profile projects mods discord; do test -s "$proof/verify-proof/$id.aria" || exit 1; done` and inspect all four images before discarding the checkout.
