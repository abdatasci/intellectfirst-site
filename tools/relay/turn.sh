#!/bin/sh
# IF Call relay (director, 11 Dec 2026): lets the lesson video call reach students in Russia through this server in Kazakhstan.
# Adds a TURN server (coturn) next to the ru.intellectfirst.com relay. Run once, as root, on the relay server:
#   curl -fsSL https://raw.githubusercontent.com/abdatasci/intellectfirst-site/main/tools/relay/turn.sh -o turn.sh && sh turn.sh
# At the end it prints a TURN_SECRET line: add it in Netlify (Site configuration → Environment variables, scope Functions)
# and redeploy. Running it again keeps the same secret.
set -e
export DEBIAN_FRONTEND=noninteractive
apt-get update -y && apt-get install -y coturn curl
MYIP=$(curl -fsS https://api.ipify.org || hostname -I | awk '{print $1}')
SECRET_FILE=/root/if-turn-secret
[ -s "$SECRET_FILE" ] || (head -c 32 /dev/urandom | base64 | tr -d '/+=' | head -c 40 > "$SECRET_FILE")
chmod 600 "$SECRET_FILE"
SECRET=$(cat "$SECRET_FILE")
cat > /etc/turnserver.conf <<EOF
# IF Academy — TURN for IF Call (written by tools/relay/turn.sh)
listening-port=3478
fingerprint
use-auth-secret
static-auth-secret=$SECRET
realm=ru.intellectfirst.com
external-ip=$MYIP
min-port=49160
max-port=49999
total-quota=60
bps-capacity=0
stale-nonce=600
no-multicast-peers
no-cli
no-tls
no-dtls
denied-peer-ip=10.0.0.0-10.255.255.255
denied-peer-ip=172.16.0.0-172.31.255.255
denied-peer-ip=192.168.0.0-192.168.255.255
denied-peer-ip=127.0.0.0-127.255.255.255
log-file=/var/log/turnserver.log
simple-log
EOF
sed -i 's/^#*TURNSERVER_ENABLED=.*/TURNSERVER_ENABLED=1/' /etc/default/coturn 2>/dev/null || true
systemctl enable coturn
systemctl restart coturn
if command -v ufw >/dev/null 2>&1 && ufw status | grep -q active; then
  ufw allow 3478/udp; ufw allow 3478/tcp; ufw allow 49160:49999/udp
fi
sleep 1
systemctl is-active coturn && echo "TURN server is running on $MYIP:3478"
echo
echo "Add this in Netlify → Site configuration → Environment variables (scope: Functions), then redeploy:"
echo "  TURN_SECRET = $SECRET"
echo "(It is also kept in $SECRET_FILE on this server.)"
