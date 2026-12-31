#!/usr/bin/env bash
# Builds the files of a release into OUT: the server for Linux, the extension and their checksums.
#
#   tools/release.sh OUT EXTENSION.apk NOTES.md
#
# Needs Blood 0.0.28, clang and lld. Build and sign the extension first, with the release key.
set -euo pipefail
cd "$(dirname "$0")/.."
out="${1:?Give an output folder}" apk="${2:?Give the signed extension}" notes="${3:?Give the release notes}"
version="$(cat VERSION)"
python3 -I tools/embed.py --check
stage="$(mktemp -d)"
trap 'rm -rf "${stage:?}"' EXIT
app="$stage/mangastash"
mkdir -p "$app/install" "$app/licenses" "$out"

# Any 64-bit CPU. Blood's own default needs AVX2, which many home servers don't have
(cd server && BLOOD_CPU=generic blood build mangastash_app.main -o "$app/mangastash")
chmod 0755 "$app/mangastash"
install -m 0644 VERSION LICENSE README.md "$app/"
install -m 0644 server/console/fonts/OFL-*.txt "$app/licenses/"
blood_home="$(dirname "$(readlink -f "$(command -v blood)")")"
for f in LICENSE THIRD-PARTY-NOTICES.md UNICODE-LICENSE.txt; do install -m 0644 "$blood_home/$f" "$app/licenses/blood-$f"; done
aws="$(find "${XDG_CACHE_HOME:-$HOME/.cache}/blood" -path '*/licenses/*aws-lc')"
[[ -n $aws ]] || { echo "AWS-LC's licence is not in Blood's cache" >&2; exit 1; }
while read -r f; do install -m 0644 "$f" "$app/licenses/${f##*/}"; done <<<"$aws"
install -m 0755 install/deploy.sh install/mangastash-setup install/mangastash-update install/mangastash-control "$app/install/"
install -m 0644 install/*.service install/*.socket install/*.timer "$app/install/"

tar -C "$stage" --owner=0 --group=0 --numeric-owner --sort=name -czf "$out/mangastash-$version-linux-x86_64.tar.gz" mangastash
install -m 0644 "$apk" "$out/mangastash-extension.apk"
# The console shows these before an update
install -m 0644 "$notes" "$out/NOTES.md"
(cd "$out" && sha256sum "mangastash-$version-linux-x86_64.tar.gz" mangastash-extension.apk >SHA256SUMS && cat SHA256SUMS)
