const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('☠︎ 𝕾𝖍𝖆𝖉𝖔𝖜𝕱𝖆𝖑𝖑 is ONLINE ☠︎');
});

app.listen(PORT, () => {
  console.log(`ShadowFall web server running on port ${PORT}`);
});

const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const P = require('pino');

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('auth');
  const sock = makeWASocket({
    logger: P({ level: 'silent' }),
    printQRInTerminal: false,
    auth: state,
    browser: ['ShadowFall', 'Chrome', '1.0']
  });    if (!sock.authState.creds.registered) {
        const phone = process.env.PHONE_NUMBER;
        if (phone) {
            const code = await sock.requestPairingCode(phone);
            console.log('PAIRING CODE: ' + code);
        }
  }

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (update) => {
    const { connection } = update;
    if (connection === 'open') console.log('☠︎ ShadowFall CONNECTED ☠︎');
    if (connection === 'close') {
      console.log('Disconnected, reconnecting...');
      startBot();
    }
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';
    const from = msg.key.remoteJid;

    if (text === '!ping') {
      await sock.sendMessage(from, { text: '☠︎ 𝕾𝖍𝖆𝖉𝖔𝖜𝕱𝖆𝖑𝖑 is alive! ☠︎' });
    }
    if (text === '!shadow') {
      await sock.sendMessage(from, { text: '༒ You summoned the Shadow ༒' });
    }
  });
}

startBot();
