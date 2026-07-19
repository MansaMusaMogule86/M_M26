#!/usr/bin/env bash
set -euo pipefail
if [ "$(id -u)" -ne 0 ]; then echo "Run as root" >&2; exit 1; fi
apt-get update
apt-get install -y ca-certificates curl gnupg ufw fail2ban git
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
. /etc/os-release
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu ${UBUNTU_CODENAME:-$VERSION_CODENAME} stable" > /etc/apt/sources.list.d/docker.list
apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
if ! id moguls >/dev/null 2>&1; then useradd -m -s /bin/bash moguls; fi
usermod -aG docker moguls
mkdir -p /opt/moguls-os /var/backups/moguls-os
chown -R moguls:moguls /opt/moguls-os /var/backups/moguls-os
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable
systemctl enable --now docker fail2ban
printf '%s
' 'VPS foundation installed. Copy the repository to /opt/moguls-os, create .env, then run docker compose up -d.'
