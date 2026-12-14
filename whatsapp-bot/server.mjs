// ThinethLms Self-Hosted WhatsApp Bot Bridge (QR Scan + Auto Vercel Queue Poller)
// Run: `npm start` and scan the QR code once with WhatsApp -> Linked Devices!
import http from "node:http";
import qrcode from "qrcode-terminal";

const PORT = Number(process.env.PORT || 4000);
const LMS_URL = (
  process.env.LMS_URL || "https://thineth-lms-prisma.vercel.app"
).replace(/\/$/, "");
const BOT_TOKEN =
  process.env.WHATSAPP_BOT_TOKEN || "thinethlms-bot-secret-2026";

async function start() {
  const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } =
    await import("@whiskeysockets/baileys");

  const { state, saveCreds } = await useMultiFileAuthState("./wa_session");
  let sock;
  let isOpen = false;

  function connect() {
    sock = makeWASocket({
      auth: state,
    });
    sock.ev.on("creds.update", saveCreds);
    sock.ev.on("connection.update", ({ connection, lastDisconnect, qr }) => {
      if (qr) {
        console.log("\n=== Scan this QR code in WhatsApp -> Linked Devices ===");
        qrcode.generate(qr, { small: true });
      }
      if (connection === "close") {
        isOpen = false;
        const shouldReconnect =
          lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
        if (shouldReconnect) connect();
      } else if (connection === "open") {
        isOpen = true;
        console.log("ThinethLms WhatsApp Bot connected! Polling Vercel queue...");
      }
    });
  }

  connect();

  // Poll Vercel /api/whatsapp-bot?pending=1 every 3 seconds
  setInterval(async () => {
    if (!isOpen || !sock) return;
    try {
      const res = await fetch(`${LMS_URL}/api/whatsapp-bot?pending=1`, {
        headers: { Authorization: `Bearer ${BOT_TOKEN}` },
      });
      if (!res.ok) return;
      const { pending } = await res.json();
      if (!Array.isArray(pending) || pending.length === 0) return;

      for (const item of pending) {
        const jid = `${String(item.phone).replace(/\D/g, "")}@s.whatsapp.net`;
        await sock.sendMessage(jid, { text: item.message });
        await fetch(`${LMS_URL}/api/whatsapp-bot`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${BOT_TOKEN}`,
          },
          body: JSON.stringify({ action: "mark_sent", id: item.id }),
        });
        console.log(`Sent WhatsApp OTP to +${item.phone}`);
      }
    } catch {
      // ignore transient network errors
    }
  }, 3000);

  const server = http.createServer(async (req, res) => {
    if (req.method === "POST" && req.url === "/send-otp") {
      if (BOT_TOKEN && req.headers.authorization !== `Bearer ${BOT_TOKEN}`) {
        res.writeHead(401, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Unauthorized" }));
        return;
      }
      let raw = "";
      req.on("data", (c) => (raw += c));
      req.on("end", async () => {
        try {
          const { phone, message } = JSON.parse(raw);
          const jid = `${String(phone).replace(/\D/g, "")}@s.whatsapp.net`;
          await sock.sendMessage(jid, { text: message });
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ sent: true }));
        } catch (err) {
          res.writeHead(500, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: String(err) }));
        }
      });
      return;
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        bot: "ThinethLms WhatsApp Bot",
        connected: isOpen,
        polling: LMS_URL,
      })
    );
  });

  server.listen(PORT, () => {
    console.log(`ThinethLms WhatsApp Bot bridge listening on port ${PORT}`);
  });
}

start().catch(console.error);
