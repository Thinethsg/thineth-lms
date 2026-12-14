# ThinethLms WhatsApp Bot

This folder provides a lightweight WhatsApp Bot HTTP bridge (`server.mjs`) using `@whiskeysockets/baileys` if you want to connect your own WhatsApp number via QR code instead of Meta WhatsApp Cloud API.

## Option A: Meta WhatsApp Cloud API (Recommended for Vercel — No Extra Server)
1. Create a WhatsApp app at https://developers.facebook.com/
2. Set the Webhook URL in Meta to:
   `https://thineth-lms-prisma.vercel.app/api/whatsapp-bot`
3. Set the Verify Token to `thinethlms-whatsapp-verify-2026` (or your `WHATSAPP_VERIFY_TOKEN`).
4. Add `WHATSAPP_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID` to Vercel Environment Variables and redeploy.

## Option B: Self-Hosted QR Bot Bridge (`server.mjs`)
1. Run on your PC or VPS:
   ```bash
   npm init -y
   npm install @whiskeysockets/baileys
   node server.mjs
   ```
2. Scan the QR code in the terminal with WhatsApp (**Linked Devices**).
3. Expose port `4000` (e.g., via VPS IP or ngrok/Cloudflare Tunnel) and set `WHATSAPP_BOT_WEBHOOK_URL` in Vercel to `https://<your-bot-host>/send-otp`.
