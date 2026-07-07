const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const DATA_DIR = path.join(__dirname, 'data');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, 'gates.db');

function getDb() {
  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA journal_mode = WAL;');
  return db;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS devices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  device_number TEXT,
  device_type INTEGER,
  gen_did2 INTEGER,
  asset_did3 INTEGER,
  plinth_did4 INTEGER,
  nlc_did5 INTEGER,
  th_did6 INTEGER,
  lth_did7 INTEGER,
  bar_did8 INTEGER,
  osi_did9 INTEGER,
  mgw_did10 INTEGER,
  gate_type_did11 INTEGER,
  interface_type_did12 REAL,
  gate_checksum REAL,
  gate_ip TEXT,
  subnet_mask TEXT,
  default_gateway TEXT,
  sc_ip TEXT,
  lbs_ip TEXT,
  lbs_port REAL,
  final_checksum REAL,
  nlc INTEGER,
  station_name TEXT,
  subsystems TEXT,
  sc_no INTEGER,
  device_no INTEGER,
  description TEXT,
  is_iv TEXT,
  device_subsystem_description TEXT,
  location_description TEXT,

  expected_checksum1 REAL,
  checksum1_status TEXT,   -- 'valid' | 'invalid' | 'n/a'
  expected_checksum2 REAL,
  checksum2_status TEXT,   -- 'valid' | 'invalid' | 'n/a'
  overall_status TEXT      -- 'valid' | 'invalid' | 'n/a'
);

CREATE INDEX IF NOT EXISTS idx_device_number ON devices(device_number);
CREATE INDEX IF NOT EXISTS idx_station_name ON devices(station_name);
CREATE INDEX IF NOT EXISTS idx_overall_status ON devices(overall_status);
CREATE INDEX IF NOT EXISTS idx_device_type ON devices(device_type);
`;

function initSchema(db) {
  db.exec(SCHEMA);
}

module.exports = { getDb, initSchema, DB_PATH };
