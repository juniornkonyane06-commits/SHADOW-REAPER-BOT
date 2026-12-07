const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');
const qrcode = require('qrcode-terminal');

async function start() {
    const { state, saveCreds } = await useMultiFileAuthState('session');
    const sock = makeWASocket({
        logger: pino({ level: 'silent' }),
        auth: state,
        printQRInTerminal: true,
        browser: ['Shadow Reaper', 'Chrome', '3.0']
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;
        if (qr) {
            console.log('SCAN THIS QR:');
            qrcode.generate(qr, { small: true });
        }
        if (connection === 'close') {
            const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log('Connection closed, reconnecting:', shouldReconnect);
            if (shouldReconnect) start();
        } else if (connection === 'open') {
            console.log('✅ SHADOW REAPER BOT CONNECTED!');
        }
    });

    sock.ev.on('messages.upsert', async ({ messages }) => {
        const msg = messages[0];
        if (!msg.message || msg.key.fromMe) return;
        const from = msg.key.remoteJid;
        const text = msg.message.conversation || msg.message.extendedTextMessage?.text || '';

        console.log('Message:', text);

        if (text === '.ping') {
            await sock.sendMessage(from, { text: '🏴‍☠️ *SHADOW REAPER* is alive!\nPong! ⚡' });
        }

        if (text === '.menu' || text === '.help') {
            await sock.sendMessage(from, { text: `🏴‍☠️ *SHADOW REAPER v3* 🏴‍☠️\n\n*Commands:*\n.ping - Check if bot is alive\n.menu - Show this menu\n.owner - Show owner\n\nMore commands coming soon...` });
        }

        if (text === '.owner') {
            await sock.sendMessage(from, { text: '👑 Owner: Shadow Reaper\nBuilt with Baileys' });
        }
    });
}

start();