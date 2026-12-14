#!/bin/sh
# Copies the generated study content into the Vite app.
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/../_notes"
DEST="$ROOT/src/content"

mkdir -p "$DEST/topics" "$DEST/readings"

rm -f "$DEST"/topics/*.json
cp "$SRC"/studybase/topics/*.json "$DEST/topics/"

if [ -f "$SRC/studybase/quiz.json" ]; then
  cp "$SRC/studybase/quiz.json" "$DEST/quiz.json"
fi

rm -f "$DEST"/readings/*.md
cp "$SRC"/readings/*.md "$DEST/readings/"

echo "synced: $(ls "$DEST"/topics | wc -l | tr -d ' ') topics, $(ls "$DEST"/readings | wc -l | tr -d ' ') readings"
