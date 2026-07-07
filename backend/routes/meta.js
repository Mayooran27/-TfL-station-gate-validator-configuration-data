const express = require('express');
const { getDb } = require('../db');

const router = express.Router();

router.get('/stations', (req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT DISTINCT station_name FROM devicenumbers WHERE station_name IS NOT NULL ORDER BY station_name').all();
  db.close();
  res.json(rows.map((r) => r.station_name));
});

router.get('/device-types', (req, res) => {
  const db = getDb();
  const rows = db.prepare('SELECT DISTINCT description FROM devicenumbers WHERE description IS NOT NULL ORDER BY description').all();
  db.close();
  res.json(rows.map((r) => r.description));
});

module.exports = router;
