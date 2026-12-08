#!/bin/sh
# Run once on a fresh Ubuntu 22.04/24.04 server, as root, AFTER the DNS record ru.intellectfirst.com → this server's IP works.
#   sh setup.sh you@example.com
set -e
EMAIL="${1:?give an e-mail for the certificate notices}"
apt-get update -y && apt-get install -y nginx certbot python3-certbot-nginx curl
curl -fsSL https://raw.githubusercontent.com/abdatasci/intellectfirst-site/main/tools/relay/nginx-ru.conf -o /etc/nginx/sites-available/ru-intellectfirst
ln -sf /etc/nginx/sites-available/ru-intellectfirst /etc/nginx/sites-enabled/ru-intellectfirst
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx
certbot --nginx -d ru.intellectfirst.com --redirect --agree-tos -m "$EMAIL" -n   # free HTTPS, renews itself
curl -sI https://ru.intellectfirst.com/ | head -1
echo "Done: open https://ru.intellectfirst.com from Russia without a VPN."
