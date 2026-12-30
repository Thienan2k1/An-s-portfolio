// Shared by the chat and the contact form.
const { createHmac } = require('node:crypto');

exports.reply = (status, body) => ({ status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) });

// Tells visitors apart for the limits without keeping their address: a one-way code that changes every day.
exports.visitorCode = (req) => {
  const address = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim().replace(/^(\d+\.\d+\.\d+\.\d+):\d+$/, '$1');
  return createHmac('sha256', process.env.DATABASE_URL).update(`${address} ${new Date().toISOString().slice(0, 10)}`).digest('hex').slice(0, 16);
};
