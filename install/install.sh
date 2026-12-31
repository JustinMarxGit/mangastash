#!/usr/bin/env bash
# Installs MangaStash inside a Debian 13 (or newer) container or machine. ct/mangastash.sh on the
# Proxmox host runs this for you. To run it by hand, as root:
#
#   curl -fsSL https://raw.githubusercontent.com/JustinMarxGit/mangastash/main/install/install.sh | bash
#
# Environment: MANGASTASH_PORT (8010), MANGASTASH_REPO (JustinMarxGit/mangastash), TZ (keep current),
#              MANGASTASH_VERBOSE (0), MANGASTASH_DOWNLOAD (where the release files are; for testing)
set -euo pipefail

PORT="${MANGASTASH_PORT:-8010}"
REPO="${MANGASTASH_REPO:-JustinMarxGit/mangastash}"
DOWNLOAD="${MANGASTASH_DOWNLOAD:-https://github.com/$REPO/releases/latest/download}"
VERBOSE="${MANGASTASH_VERBOSE:-0}"
LOG=/var/log/mangastash-install.log

GN=$'\e[32m' RD=$'\e[31m' BL=$'\e[36m' CL=$'\e[0m'
step=""
info() { step="$*"; echo -e " ${BL}…${CL} $*"; }
ok() { echo -e " ${GN}✓${CL} $*"; }
fail() {
    echo -e " ${RD}✗${CL} Failed while: $step. Details: $LOG" >&2
    tail -n 5 "$LOG" >&2 || true
    exit 1
}
trap fail ERR
quiet() { if [[ $VERBOSE == 1 ]]; then "$@"; else "$@" >>"$LOG" 2>&1; fi; }

[[ $EUID -eq 0 ]] || { echo "Run as root." >&2; exit 1; }
[[ -f /etc/debian_version ]] || { echo "The installer supports Debian only." >&2; exit 1; }
[[ "$(dpkg --print-architecture)" == amd64 ]] || { echo "Only 64-bit Intel and AMD machines are supported." >&2; exit 1; }
# shellcheck disable=SC2016
dpkg --compare-versions "$(dpkg-query -W -f '${Version}' libc6)" ge 2.38 || { echo "MangaStash needs Debian 13 or newer." >&2; exit 1; }
[[ $PORT =~ ^[0-9]+$ ]] && ((PORT >= 1024 && PORT < 65536)) || { echo "MANGASTASH_PORT must be a number from 1024 to 65535." >&2; exit 1; }
if [[ -f /opt/mangastash/VERSION && -f /etc/systemd/system/mangastash.service ]]; then
    echo "MangaStash is already installed. Update it with: mangastash-update" >&2
    exit 1
fi
: >"$LOG"

# Debian 13 templates can leave / owned by nobody, and /etc without o+x stops apt from resolving names
[[ "$(stat -c %U /)" == root ]] || chown root:root /
(( 0$(stat -c %a /etc) & 1 )) || chmod o+x /etc

if [[ -n ${TZ:-} && -f /usr/share/zoneinfo/$TZ ]]; then
    ln -sf "/usr/share/zoneinfo/$TZ" /etc/localtime
    echo "$TZ" >/etc/timezone
fi

info "Installing system packages"
export DEBIAN_FRONTEND=noninteractive
quiet apt-get update
quiet apt-get install -y --no-install-recommends ca-certificates curl cifs-utils nfs-common poppler-utils unzip whiptail
ok "System packages"

info "Downloading MangaStash"
tmp="$(mktemp -d /opt/.mangastash-install.XXXXXX)"
trap 'rm -rf "${tmp:?}"' EXIT
quiet curl -fsSL -o "$tmp/SHA256SUMS" "$DOWNLOAD/SHA256SUMS"
file="$(grep -oE 'mangastash-[0-9.]+-linux-x86_64\.tar\.gz$' "$tmp/SHA256SUMS")"
quiet curl -fsSL -o "$tmp/$file" "$DOWNLOAD/$file"
(cd "$tmp" && quiet sha256sum --check --ignore-missing --strict SHA256SUMS)
quiet tar -xzf "$tmp/$file" -C "$tmp" --no-same-owner
# An install that stopped halfway leaves this behind; it holds program files only
[[ ! -e /opt/mangastash ]] || mv /opt/mangastash "$tmp/unfinished"
mv "$tmp/mangastash" /opt/mangastash
ok "MangaStash $(cat /opt/mangastash/VERSION)"

info "Installing the service"
install -d -m 0755 /etc/mangastash
cat >/etc/mangastash/mangastash.env <<SETTINGS
# Change the port here, then run: systemctl restart mangastash
MANGASTASH_PORT=$PORT
MANGASTASH_REPO=$REPO
SETTINGS
quiet bash /opt/mangastash/install/deploy.sh
quiet systemctl restart mangastash.service
for _ in $(seq 1 30); do
    curl -fs "http://127.0.0.1:$PORT/api/health" >/dev/null && break
    sleep 1
done
quiet curl -fsS "http://127.0.0.1:$PORT/api/health"
ok "MangaStash is running"

echo
echo -e " ${GN}MangaStash is installed.${CL} Open ${BL}http://$(hostname -I | awk '{print $1}'):$PORT${CL}"
echo "   Sign in as admin with the password mangastash. You choose your own right after."
echo "   Connect a NAS with: mangastash-setup"
echo "   Update later with:  mangastash-update"
