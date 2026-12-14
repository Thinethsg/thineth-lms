// ThinethLms Self-Hosted WhatsApp Bot Bridge (QR Scan)
// Run on any Node.js machine/VPS and point Vercel WHATSAPP_BOT_WEBHOOK_URL to http://<host>:4000/send-otp
import http from "node:http";

const PORT = Number(process.env.PORT || 4000);
const BOT_TOKEN = process.env.WHATSAPP_BOT_TOKEN || "";

async function start() {
  const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } =
    await import("@whiskeysockets/baileys");

  const { state, saveCreds } = await useMultiFileAuthState("./wa_session");
  let sock;

  function connect() {
    sock = makeWASocket({
      auth: state,
      printQRInTerminal: true,
    });
    sock.ev.on("creds.update", saveCreds);
    sock.ev.on("connection.update", ({ connection, lastDisconnect }) => {
      if (connection === "close") {
        const shouldReconnect =
          lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
        if (shouldReconnect) connect();
      } else if (connection === "open") {
        console.log("ThinethLms WhatsApp Bot connected!");
      }
    });
  }

  connect();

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
    res.end(JSON.stringify({ bot: "ThinethLms WhatsApp Bot", status: "running" }));
  });

  server.listen(PORT, () => {
    console.log(`ThinethLms WhatsApp Bot HTTP bridge listening on port ${PORT}`);
  });
}

start().catch(console.error);
