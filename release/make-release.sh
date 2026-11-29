#!/usr/bin/env bash
# Builds the zip that buyers download from Gumroad: the core app only, ready to drag onto a free host.
#   release/make-release.sh [version]          ->  dist/hometide-<version>.zip
# Optional: SUPPORT_EMAIL=you@example.com puts your support address behind More › Feedback.
#
# Left out on purpose: tests, screenshots, the GitHub workflows and everything in sync/ (summary
# email, PG&E, admin stats), which need a developer setup; Phu and Nhi's own avatars; any Firebase
# config. The buyer pastes their own Firebase config into sync-config.js (see SETUP.md).
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION="${1:-$(date +%Y.%m.%d)}"
OUT="dist/hometide"
rm -rf "$OUT" "dist/hometide-$VERSION.zip"
mkdir -p "$OUT"

# The same files the site deploys (.github/workflows/pages.yml), minus the personal ones.
cp -r index.html styles.css app.js icons.js people.js schedule.js alerts.js firebase.js account.js \
  admin.js social.js receipt.js receipt-words.js sync.js photos.js archive.js health.js sw.js \
  manifest.webmanifest icons fonts firestore.rules "$OUT/"
mkdir -p "$OUT/avatars"   # stays empty: a new household's people show their initial

# Settings a buyer's copy starts with: no sync until they paste a config, no extras.
cat > "$OUT/sync-config.js" <<'JS'
// Paste your Firebase web config between the braces to share one household across your fridge
// screen and phones (SETUP.md, step 2). Firebase console › Project settings › Your apps › Config.
// Left as null, the app still works fully, but keeps everything on this one device.
export default null;
// Example of what it looks like when filled in:
// export default {
//   apiKey: "AIza...", authDomain: "your-project.firebaseapp.com", projectId: "your-project",
//   storageBucket: "your-project.appspot.com", messagingSenderId: "123", appId: "1:123:web:abc"
// };
JS
echo 'export default null;' > "$OUT/health-config.js"
python3 -c "import json, os; print('export default ' + json.dumps(os.environ.get('SUPPORT_EMAIL', '').strip() or None) + ';')" > "$OUT/feedback-config.js"
echo 'export default { energy: false, email: false };' > "$OUT/extras-config.js"
echo "$VERSION" > "$OUT/version.txt"

# The offline cache must not list files that are left out, or the app won't install offline.
sed -i "s#, 'avatars/phu.svg', 'avatars/nhi.svg'##" "$OUT/sw.js"
sed -i "s#const CACHE = '[^']*'#const CACHE = 'hometide-$VERSION'#" "$OUT/sw.js"
grep -q "avatars/phu" "$OUT/sw.js" && { echo "sw.js still lists personal avatars"; exit 1; }

cp release/SETUP.md release/LICENSE.txt "$OUT/"
cp fonts/OFL-Archivo.txt "$OUT/fonts/"

# Last check: nothing personal or secret went in.
if grep -rIlE "AIza[0-9A-Za-z_-]{20,}|BEGIN PRIVATE KEY|phuvu0107|truongphu" "$OUT"; then
  echo "Found something personal or secret in the files above; not packing."; exit 1
fi
(cd dist && zip -qr "hometide-$VERSION.zip" hometide)
echo "Built dist/hometide-$VERSION.zip ($(du -h "dist/hometide-$VERSION.zip" | cut -f1))"
