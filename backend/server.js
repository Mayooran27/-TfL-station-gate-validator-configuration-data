const express = require('express');
const cors = require('cors');
const fs = require('fs');
const { DB_PATH } = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

if (!fs.existsSync(DB_PATH)) {
  console.warn('\n⚠️  No database found. Run `npm run import` first (see README.md).\n');
}

app.use('/api/devices', require('./routes/devices'));
app.use('/api/summary', require('./routes/summary'));
app.use('/api/meta', require('./routes/meta'));

app.get('/api/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Gate DID API listening on http://localhost:${PORT}`);
});
