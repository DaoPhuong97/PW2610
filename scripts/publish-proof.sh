#!/usr/bin/env bash
set -Eeuo pipefail

RESULTS_FILE="${1:?Usage: scripts/publish-proof.sh <playwright-results.json>}"

for name in GH_TOKEN REPO PR_NUMBER HEAD_SHA RUN_URL; do
  if [[ -z "${!name:-}" ]]; then
    printf 'Missing required environment variable: %s\n' "$name" >&2
    exit 1
  fi
done

if [[ ! "$PR_NUMBER" =~ ^[0-9]+$ || ! "$HEAD_SHA" =~ ^[0-9a-f]{40}$ || ! "$REPO" =~ ^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$ ]]; then
  printf 'Invalid repository, PR number, or commit SHA\n' >&2
  exit 1
fi

for tool in ffmpeg gh git jq node; do
  if ! command -v "$tool" >/dev/null 2>&1; then
    printf 'Required tool is not installed: %s\n' "$tool" >&2
    exit 1
  fi
done

WORKSPACE="${GITHUB_WORKSPACE:-$PWD}"
cd "$WORKSPACE"

if [[ ! -s "$RESULTS_FILE" ]]; then
  printf 'Playwright results file is missing or empty: %s\n' "$RESULTS_FILE" >&2
  exit 1
fi

RESULTS_FILE="$(realpath "$RESULTS_FILE")"
ARTIFACT_ROOT="$(realpath -m "$(dirname "$RESULTS_FILE")/artifacts")"
TEMP_ROOT="$(mktemp -d)"
trap 'rm -rf "$TEMP_ROOT"' EXIT
ASSET_ROOT="$TEMP_ROOT/proof/pr-${PR_NUMBER}/${HEAD_SHA}"
BODY_FILE="$TEMP_ROOT/comment.md"
MANIFEST_FILE="$TEMP_ROOT/attachments.json"
mkdir -p "$ASSET_ROOT"

node - "$RESULTS_FILE" "$MANIFEST_FILE" <<'NODE'
const fs = require('node:fs');

const results = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const manifestPath = process.argv[3];
const attachments = [];

function visit(suites, parentTitles = []) {
    for (const suite of suites || []) {
        const titles = suite.title ? [...parentTitles, suite.title] : parentTitles;

        for (const spec of suite.specs || []) {
            const title = [...titles, spec.title].filter(Boolean).join(' › ');

            for (const test of spec.tests || []) {
                for (const result of test.results || []) {
                    const files = result.attachments || [];
                    const video = files.find(file => file.name === 'video' && file.path);
                    const trace = files.find(file => file.name === 'trace' && file.path);

                    if (video || trace) {
                        attachments.push({
                            title,
                            project: test.projectName || '',
                            status: result.status || 'unknown',
                            video: video?.path || null,
                            trace: trace?.path || null
                        });
                    }
                }
            }
        }

        visit(suite.suites, titles);
    }
}

visit(results.suites);
fs.writeFileSync(manifestPath, JSON.stringify(attachments));
NODE

resolve_artifact() {
  local artifact="$1"
  local resolved

  if [[ "$artifact" != /* ]]; then
    artifact="$WORKSPACE/$artifact"
  fi

  resolved="$(realpath "$artifact")"
  case "$resolved" in
    "$ARTIFACT_ROOT"/*)
      if [[ ! -f "$resolved" ]]; then
        printf 'Playwright attachment is missing: %s\n' "$resolved" >&2
        return 1
      fi
      printf '%s\n' "$resolved"
      ;;
    *)
      printf 'Playwright attachment is outside the artifact directory: %s\n' "$resolved" >&2
      return 1
      ;;
  esac
}

sanitize_name() {
  printf '%s' "$1" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-|-$//g'
}

{
  printf '<!-- agent-proof -->\n'
  printf '## Playwright proof\n\n'
  printf 'Commit: `%s` · [Workflow run](%s)\n\n' "${HEAD_SHA:0:7}" "$RUN_URL"
} > "$BODY_FILE"

RECORD_COUNT=0
INDEX=0
while IFS= read -r record; do
  title="$(jq -r '.title' <<< "$record")"
  project="$(jq -r '.project' <<< "$record")"
  status="$(jq -r '.status' <<< "$record")"
  video="$(jq -r '.video // empty' <<< "$record")"
  trace="$(jq -r '.trace // empty' <<< "$record")"
  slug="$(sanitize_name "$title-$project")"
  if [[ -z "$slug" ]]; then
    slug="test"
  fi
  INDEX=$((INDEX + 1))
  slug="${slug}-${INDEX}"

  {
    printf '### %s' "$title"
    if [[ -n "$project" ]]; then
      printf ' (%s)' "$project"
    fi
    printf ' — %s\n\n' "$status"
  } >> "$BODY_FILE"

  if [[ -n "$video" ]]; then
    VIDEO_FILE="$(resolve_artifact "$video")"
    MP4_PATH="$ASSET_ROOT/${slug}.mp4"
    GIF_PATH="$ASSET_ROOT/${slug}.gif"
    ffmpeg -hide_banner -loglevel error -y -i "$VIDEO_FILE" \
      -t 20 -c:v libx264 -preset veryfast -crf 28 -pix_fmt yuv420p -movflags +faststart "$MP4_PATH"
    ffmpeg -hide_banner -loglevel error -y -i "$VIDEO_FILE" \
      -t 20 -vf 'fps=8,scale=640:-1:flags=lanczos' -loop 0 "$GIF_PATH"

    relative_mp4="proof/pr-${PR_NUMBER}/${HEAD_SHA}/${slug}.mp4"
    relative_gif="proof/pr-${PR_NUMBER}/${HEAD_SHA}/${slug}.gif"
    raw_gif="https://raw.githubusercontent.com/${REPO}/pr-proof/${relative_gif}"
    raw_mp4="https://raw.githubusercontent.com/${REPO}/pr-proof/${relative_mp4}"
    printf '![%s](%s)\n\n[Video (MP4)](%s)\n\n' "$title" "$raw_gif" "$raw_mp4" >> "$BODY_FILE"
    RECORD_COUNT=$((RECORD_COUNT + 1))
  fi

  if [[ -n "$trace" ]]; then
    TRACE_FILE="$(resolve_artifact "$trace")"
    cp "$TRACE_FILE" "$ASSET_ROOT/${slug}-trace.zip"
    relative_trace="proof/pr-${PR_NUMBER}/${HEAD_SHA}/${slug}-trace.zip"
    raw_trace="https://raw.githubusercontent.com/${REPO}/pr-proof/${relative_trace}"
    encoded_trace="$(jq -rn --arg url "$raw_trace" '$url | @uri')"
    printf '[Trace Viewer](https://trace.playwright.dev/?trace=%s)\n\n' "$encoded_trace" >> "$BODY_FILE"
    RECORD_COUNT=$((RECORD_COUNT + 1))
  fi
done < <(jq -c '.[]' "$MANIFEST_FILE")

if [[ "$RECORD_COUNT" -eq 0 ]]; then
  printf 'No video or trace attachments were found in the Playwright results. See the [workflow run](%s) for details.\n' "$RUN_URL" >> "$BODY_FILE"
  echo '::warning::No video or trace attachments were produced.'
else
  PUBLISH_REPO="$TEMP_ROOT/repository"
  git init "$PUBLISH_REPO" >/dev/null
  git -C "$PUBLISH_REPO" config user.name 'github-actions[bot]'
  git -C "$PUBLISH_REPO" config user.email '41898282+github-actions[bot]@users.noreply.github.com'
  git -C "$PUBLISH_REPO" remote add origin "https://x-access-token:${GH_TOKEN}@github.com/${REPO}.git"

  remote_ref="$(git -C "$PUBLISH_REPO" ls-remote --heads origin refs/heads/pr-proof)"
  if [[ -n "$remote_ref" ]]; then
    git -C "$PUBLISH_REPO" fetch --depth=1 origin refs/heads/pr-proof
    git -C "$PUBLISH_REPO" checkout -b pr-proof FETCH_HEAD
    git -C "$PUBLISH_REPO" rm -r --ignore-unmatch "proof/pr-${PR_NUMBER}" >/dev/null
  else
    git -C "$PUBLISH_REPO" checkout --orphan pr-proof
  fi

  mkdir -p "$PUBLISH_REPO/proof/pr-${PR_NUMBER}"
  cp -R "$ASSET_ROOT" "$PUBLISH_REPO/proof/pr-${PR_NUMBER}/${HEAD_SHA}"
  git -C "$PUBLISH_REPO" add "proof/pr-${PR_NUMBER}"
  if ! git -C "$PUBLISH_REPO" diff --cached --quiet; then
    git -C "$PUBLISH_REPO" commit -m "Add proof for PR #${PR_NUMBER} (${HEAD_SHA:0:7})"
    git -C "$PUBLISH_REPO" push origin HEAD:refs/heads/pr-proof
  fi
fi

COMMENT_ID="$(gh api --paginate "repos/${REPO}/issues/${PR_NUMBER}/comments" \
  --jq '.[] | select((.body // "") | startswith("<!-- agent-proof -->")) | .id' | tail -n 1)"
if [[ -n "$COMMENT_ID" ]]; then
  gh api --method PATCH "repos/${REPO}/issues/comments/${COMMENT_ID}" \
    --raw-field "body=$(cat "$BODY_FILE")" >/dev/null
else
  gh api --method POST "repos/${REPO}/issues/${PR_NUMBER}/comments" \
    --raw-field "body=$(cat "$BODY_FILE")" >/dev/null
fi
