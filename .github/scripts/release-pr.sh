#!/usr/bin/env bash
# Opens, or refreshes, the release PR for a pushed branch:
#   develop -> stage, stage -> main.
# Run by .github/workflows/release-pr.yml. It never merges anything.
#
# Env: HEAD_BRANCH (the pushed branch), GH_REPO (owner/name), GH_TOKEN.
# DRY_RUN=1 prints what it would do instead of opening or editing a PR,
# e.g. locally: DRY_RUN=1 HEAD_BRANCH=develop GH_REPO=owner/name bash .github/scripts/release-pr.sh
set -euo pipefail

HEAD="${HEAD_BRANCH:?HEAD_BRANCH is required}"
REPO="${GH_REPO:?GH_REPO is required}"
case "$HEAD" in
  develop) BASE=stage ;;
  stage) BASE=main ;;
  *) echo "No release target for $HEAD."; exit 0 ;;
esac

compare=$(gh api "repos/$REPO/compare/$BASE...$HEAD")
ahead=$(jq -r '.ahead_by' <<<"$compare")
if [ "$ahead" = "0" ]; then
  echo "$HEAD has nothing that $BASE lacks: no release PR needed."
  exit 0
fi

# Commits in the release, oldest first (the compare API lists up to 250).
commits=$(jq -c '[.commits[] | {sha, subject: (.commit.message | split("\n")[0]), merge: ((.parents | length) > 1)}]' <<<"$compare")

# Merged PRs, from merge commit subjects ("Merge pull request #12 from
# owner/branch") and squash subjects ("Title (#12)"). Earlier release PRs
# (from develop or stage) are skipped: their feature PRs are listed instead.
prs=$(jq -r '
  .[] | .subject as $s
  | if ($s | test("^Merge pull request #[0-9]+ from [^/]+/"))
    then ($s | capture("^Merge pull request #(?<n>[0-9]+) from [^/]+/(?<b>.+)$"))
         | select(.b != "develop" and .b != "stage") | .n
    elif ($s | test("\\(#[0-9]+\\)$"))
    then ($s | capture("\\(#(?<n>[0-9]+)\\)$")).n
    else empty end' <<<"$commits" | awk '!seen[$0]++')

# Commits pushed straight to a branch, without a PR: not merges, not squash
# merges, and not part of any merged feature PR. Release PRs (from develop or
# stage) don't count: every commit ends up in one of those.
direct=""
while IFS=$'\t' read -r sha subject; do
  [ -z "$sha" ] && continue
  merged=$(gh api "repos/$REPO/commits/$sha/pulls" --jq '[.[] | select(.merged_at != null and .head.ref != "develop" and .head.ref != "stage")] | length')
  if [ "$merged" = "0" ]; then
    direct+="- ${sha:0:7} $subject"$'\n'
  fi
done < <(jq -r '.[] | select(.merge | not) | select(.subject | test("\\(#[0-9]+\\)$") | not) | [.sha, .subject] | @tsv' <<<"$commits")

body=$(mktemp)
{
  if [ "$ahead" = "1" ]; then count="1 commit"; else count="$ahead commits"; fi
  echo "Brings \`$BASE\` up to date with \`$HEAD\` ($count)."
  echo
  echo "## Included pull requests"
  echo
  if [ -n "$prs" ]; then
    while read -r n; do
      title=$(gh pr view "$n" --json title --jq '.title' 2>/dev/null || echo "")
      echo "- #$n${title:+ $title}"
    done <<<"$prs"
  else
    echo "None."
  fi
  if [ -n "$direct" ]; then
    echo
    echo "## Commits pushed without a pull request"
    echo
    printf '%s' "$direct"
  fi
  echo
  echo "Full diff: https://github.com/$REPO/compare/$BASE...$HEAD"
  echo
  echo "_Opened automatically by the Release PR workflow; the description is refreshed on every push to \`$HEAD\`. Review and merge by hand._"
} >"$body"

existing=$(gh pr list --base "$BASE" --head "$HEAD" --state open --json number --jq '.[0].number // empty')

if [ "${DRY_RUN:-}" = "1" ]; then
  if [ -n "$existing" ]; then
    echo "DRY RUN: would refresh the description of #$existing ($HEAD -> $BASE)."
  else
    echo "DRY RUN: would open \"Release: $HEAD → $BASE\"."
  fi
  echo "---- description ----"
  cat "$body"
  exit 0
fi

if [ -n "$existing" ]; then
  # The title is left alone, in case someone edited it.
  gh pr edit "$existing" --body-file "$body"
  echo "Refreshed #$existing ($HEAD -> $BASE)."
else
  gh pr create --base "$BASE" --head "$HEAD" --title "Release: $HEAD → $BASE" --body-file "$body"
fi
