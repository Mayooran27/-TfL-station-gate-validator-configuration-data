const express = require('express');
const { getDb } = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
  const db = getDb();

  const totals = db.prepare(`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN overall_status = 'valid' THEN 1 ELSE 0 END) AS valid,
      SUM(CASE WHEN overall_status = 'invalid' THEN 1 ELSE 0 END) AS invalid,
      SUM(CASE WHEN overall_status = 'n/a' THEN 1 ELSE 0 END) AS na
    FROM devices
  `).get();

  const byDeviceType = db.prepare(`
    SELECT
      device_type,
      description,
      COUNT(*) AS total,
      SUM(CASE WHEN overall_status = 'invalid' THEN 1 ELSE 0 END) AS invalid
    FROM devices
    GROUP BY device_type
    ORDER BY device_type
  `).all();

  const worstStations = db.prepare(`
    SELECT
      station_name,
      COUNT(*) AS total,
      SUM(CASE WHEN overall_status = 'invalid' THEN 1 ELSE 0 END) AS invalid
    FROM devices
    GROUP BY station_name
    HAVING invalid > 0
    ORDER BY invalid DESC
    LIMIT 15
  `).all();

  const checksumBreakdown = db.prepare(`
    SELECT
      SUM(CASE WHEN checksum1_status = 'valid' THEN 1 ELSE 0 END) AS c1_valid,
      SUM(CASE WHEN checksum1_status = 'invalid' THEN 1 ELSE 0 END) AS c1_invalid,
      SUM(CASE WHEN checksum1_status = 'n/a' THEN 1 ELSE 0 END) AS c1_na,
      SUM(CASE WHEN checksum2_status = 'valid' THEN 1 ELSE 0 END) AS c2_valid,
      SUM(CASE WHEN checksum2_status = 'invalid' THEN 1 ELSE 0 END) AS c2_invalid,
      SUM(CASE WHEN checksum2_status = 'n/a' THEN 1 ELSE 0 END) AS c2_na
    FROM devices
  `).get();

  db.close();
  res.json({ totals, byDeviceType, worstStations, checksumBreakdown });
});

module.exports = router;
