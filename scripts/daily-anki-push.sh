#!/bin/bash
# Daily: open Anki desktop, pull latest AnkiDroid reviews via AnkiWeb sync,
# regenerate data/chinese-progress.json, and push ONLY that file to main.
# Run by launchd (scripts/launchd/com.tuan.anki-sync.plist) at 12:00 Taipei time,
# from a dedicated clone (/Users/tranvomanhtuan/my-portfolio-sync) that stays on main.
# It must run from a checkout that is on main; on any other branch (or a detached
# HEAD) it refuses to run (exit 7) before touching Anki.
# Before the AnkiWeb sync it waits for origin to be reachable (40 attempts, 15 s
# apart; exit 4 if never), since launchd may start it in a short DarkWake without network.
# "pushed <sha>" is logged only once origin/main is verified to contain the commit.
# Exit codes: 1 repo not found, 2 AnkiConnect unreachable, 3 sync script failed,
# 4 origin unreachable / pull failed, 5 commit failed, 6 push failed, 7 not on main.
set -uo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
[ -s "$HOME/.nvm/nvm.sh" ] && . "$HOME/.nvm/nvm.sh" >/dev/null 2>&1

REPO="$(cd "$(dirname "$0")/.." && pwd)"
FILE="data/chinese-progress.json"
ANKI="http://localhost:8765"
TODAY="$(date +%F)"   # fixed at start so a mid-run sleep past midnight can't skew it
log() { echo "[$(date '+%F %T')] $*"; }
anki() { curl -s -m 10 "$ANKI" -d "{\"action\":\"$1\",\"version\":6}"; }

cd "$REPO" || { log "repo not found"; exit 1; }

# Only run on main: we commit on the checked-out branch but push main, so on any
# other branch the push would be a no-op and origin/main would never get the data.
branch="$(git symbolic-ref -q --short HEAD || echo 'detached HEAD')"
if [ "$branch" != main ]; then
  log "refusing to run: $REPO is on '$branch', not 'main' (data commit would never reach origin/main)"; exit 7
fi

# 1. Start Anki (in background) and wait up to 2 min for AnkiConnect.
open -ga Anki   # no-op if already running
for i in $(seq 1 24); do anki version | grep -q '"result"' && break; sleep 5; done
anki version | grep -q '"result"' || { log "AnkiConnect not reachable"; exit 2; }

# 1b. Wait for the network (launchd can start us in a short DarkWake with no network).
#     Bounded by attempt count, not wall-clock time: the Mac may sleep mid-loop.
net_ok=0
for attempt in $(seq 1 40); do
  if err="$(git fetch -q origin main 2>&1)"; then net_ok=1; break; fi
  [ "$attempt" = 1 ] && log "origin not reachable ($err); retrying every 15s, up to 40 attempts"
  [ "$attempt" -lt 40 ] && sleep 15
done
[ "$net_ok" = 1 ] || { log "origin still not reachable after 40 attempts; giving up"; exit 4; }
[ "$attempt" -gt 1 ] && log "origin reachable again (attempt $attempt)"

# 2. Sync with AnkiWeb so today's AnkiDroid reviews are included.
log "AnkiWeb sync: $(anki sync)"; sleep 20

# 3. Regenerate the data file.
node scripts/sync-anki-progress.mjs || { log "sync script failed"; exit 3; }

# 4. Commit + push only the data file (other local changes are left untouched).
git pull --rebase --autostash -q origin main || { log "pull failed"; exit 4; }
if git diff --quiet -- "$FILE"; then log "no change in $FILE"; exit 0; fi
git add -- "$FILE"
git commit -q -m "Sync Chinese learning progress data ($TODAY)" -- "$FILE" || { log "commit failed"; exit 5; }

# 5. Push. GitHub can reject with "cannot lock ref" even when the update landed
#    (seen after the Mac wakes from sleep), so verify against origin and retry once.
pushed() { git fetch -q origin main && git merge-base --is-ancestor HEAD origin/main; }
for attempt in 1 2; do
  git push -q origin main && pushed && { log "pushed $(git rev-parse --short HEAD)"; exit 0; }
  pushed && { log "push reported an error but origin already has $(git rev-parse --short HEAD)"; exit 0; }
  [ "$attempt" = 1 ] && { sleep 15; git pull --rebase --autostash -q origin main || break; }
done
log "push failed"; exit 6
