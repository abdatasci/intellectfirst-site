#!/bin/sh
# Relay for students in Russia. Runs once on a fresh Ubuntu 22.04/24.04 server, as root.
# Can be pasted as the server's "startup script / cloud-init user data" when the server is created: it then waits until
# the DNS record ru.intellectfirst.com points at this server, and finishes by itself (free HTTPS, renews automatically).
#   sh setup.sh [e-mail for certificate notices]
EMAIL="${1:-ab.manneh86@gmail.com}"
export DEBIAN_FRONTEND=noninteractive
apt-get update -y && apt-get install -y nginx certbot python3-certbot-nginx curl dnsutils
curl -fsSL https://raw.githubusercontent.com/abdatasci/intellectfirst-site/main/tools/relay/nginx-ru.conf -o /etc/nginx/sites-available/ru-intellectfirst
ln -sf /etc/nginx/sites-available/ru-intellectfirst /etc/nginx/sites-enabled/ru-intellectfirst
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx
MYIP=$(curl -fsS https://api.ipify.org || hostname -I | awk '{print $1}')
echo "This server's IP: $MYIP — waiting for ru.intellectfirst.com to point here…"
i=0; while [ "$(dig +short ru.intellectfirst.com @8.8.8.8 | tail -1)" != "$MYIP" ] && [ $i -lt 288 ]; do sleep 300; i=$((i+1)); done   # up to 24 h
certbot --nginx -d ru.intellectfirst.com --redirect --agree-tos -m "$EMAIL" -n
curl -sI https://ru.intellectfirst.com/ | head -1
echo "Done: https://ru.intellectfirst.com" | tee /root/relay-done.txt
