#!/usr/bin/env bash
# Puts the release in /opt/mangastash into the system: user, folders, commands and services.
# Run by install.sh, and by mangastash-update after every update. Running it again is harmless.
set -euo pipefail

APP=/opt/mangastash
[[ $EUID -eq 0 ]] || { echo "deploy.sh must run as root" >&2; exit 1; }

# Checked here too, so updates bring packages that a later version starts to need
missing=()
for pkg in ca-certificates curl cifs-utils nfs-common poppler-utils smbclient unzip whiptail; do
    dpkg -s "$pkg" &>/dev/null || missing+=("$pkg")
done
if ((${#missing[@]})); then
    echo "   Adding packages: ${missing[*]}"
    # Errors still show; the list of every unpacked file doesn't
    apt-get update -qq
    DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends "${missing[@]}" >/dev/null
fi

id mangastash &>/dev/null || useradd --system --home-dir /var/lib/mangastash --shell /usr/sbin/nologin mangastash
install -d -m 0750 -o mangastash -g mangastash /var/lib/mangastash
install -d -m 0755 /etc/mangastash /mnt/mangastash
install -d -m 0700 /etc/mangastash/creds
# For people without a NAS: a library folder the server may write to
[[ -e /srv/manga ]] || install -d -m 0755 -o mangastash -g mangastash /srv/manga

install -m 0755 "$APP/install/mangastash-setup" /usr/local/bin/mangastash-setup
install -m 0755 "$APP/install/mangastash-update" /usr/local/bin/mangastash-update
install -m 0755 "$APP/install/mangastash-control" /usr/local/bin/mangastash-control
install -m 0644 "$APP"/install/*.service "$APP"/install/*.socket "$APP"/install/*.timer /etc/systemd/system/
systemctl daemon-reload
systemctl enable --quiet mangastash.service mangastash-shares.timer mangastash-control.socket
systemctl start --quiet mangastash-shares.timer mangastash-control.socket
