const express = require('express');
const { getDb } = require('../db');

const router = express.Router();

// GET /api/devices - paginated, searchable, filterable list
router.get('/', (req, res) => {
  const db = getDb();
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const pageSize = Math.min(200, Math.max(1, parseInt(req.query.pageSize, 10) || 25));
  const search = (req.query.search || '').trim();
  const status = (req.query.status || '').trim(); // valid | invalid | n/a
  const description = (req.query.description || '').trim();
  const deviceNumber = (req.query.device_number || '').trim();     
  const station = (req.query.station || '').trim();
  const sortBy = ['device_number', 'station_name', 'overall_status', 'device_type', 'nlc']
    .includes(req.query.sortBy) ? req.query.sortBy : 'device_number';
  const sortDir = req.query.sortDir === 'desc' ? 'DESC' : 'ASC';

  const where = [];
  const params = [];

  if (search) {
    where.push('(device_number LIKE ? OR station_name LIKE ? OR location_description LIKE ?)');
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (status) {
    where.push('overall_status = ?');
    params.push(status);
  }
  if (description) {
    where.push('description = ?');
    params.push(description);
  }
  if (station) {
    where.push('station_name = ?');
    params.push(station);
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const total = db.prepare(`SELECT COUNT(*) AS c FROM devices ${whereSql}`).get(...params).c;

  const items = db.prepare(`
    SELECT * FROM devices
    ${whereSql}
    ORDER BY ${sortBy} ${sortDir}
    LIMIT ? OFFSET ?
  `).all(...params, pageSize, (page - 1) * pageSize);

  db.close();
  res.json({ items, total, page, pageSize });
});

// GET /api/devices/:id
router.get('/:id', (req, res) => {
  const db = getDb();
  const item = db.prepare('SELECT * FROM devices WHERE id = ?').get(req.params.id);
  db.close();
  if (!item) return res.status(404).json({ error: 'Not found' });
  res.json(item);
});

module.exports = router;
