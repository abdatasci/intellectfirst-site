# Relay for students in Russia: ru.intellectfirst.com

intellectfirst.com is hosted on Netlify, and Russian internet providers block Netlify's addresses: the page loads forever.
This relay is a small server in Kazakhstan that passes the whole site through (pages, sign-in, tests, slides, voice).
Students in Russia use **https://ru.intellectfirst.com**, with no VPN. Nothing is copied: the site is still updated in one place.

## Setup (about 15 minutes, once)
1. **Rent the smallest Linux server in Kazakhstan** (1 CPU, 1 GB RAM, Ubuntu 24.04), e.g. Serverspace, PS.kz or Timeweb Cloud KZ.
   Note its IP address.
2. **Add a DNS record** where intellectfirst.com's DNS is managed: type `A`, name `ru`, value = the server's IP.
3. **On the server**, as root:
   ```
   curl -fsSL https://raw.githubusercontent.com/abdatasci/intellectfirst-site/main/tools/relay/setup.sh -o setup.sh
   sh setup.sh your-email@example.com
   ```
4. Ask a student in Russia to open https://ru.intellectfirst.com with the VPN off.

## Notes
- Signing in on ru.intellectfirst.com is separate from intellectfirst.com (students sign in once there).
- Video calls use another provider (8x8) and may still be blocked in Russia.
- No passwords or keys are stored on this server.
