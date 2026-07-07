const path = require('path');
const XLSX = require('xlsx');
const { getDb, initSchema } = require('./db');
const { validateRow } = require('./checksum');

const filePath = process.argv[2] || path.join(__dirname, 'data', 'Gate_DID_Data.xlsm');

function num(v) {
  if (v === undefined || v === null || v === '') return null;
  if (typeof v === 'string' && v.trim().toUpperCase() === 'N/A') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function str(v) {
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  if (s === '' || s.toUpperCase() === 'N/A') return null;
  return s;
}

function dotted(a, b, c, d) {
  const parts = [a, b, c, d];
  if (parts.some((p) => p === null)) return null;
  return parts.join('.');
}

// Column positions (0-indexed) in the 'Data' sheet, confirmed against the
// source workbook layout.
const COL = {
  deviceNumber: 0,
  deviceType: 1,
  gen: 2,
  asset: 3,
  plinth: 4,
  nlc5: 5,
  th: 6,
  lth: 7,
  bar: 8,
  osi: 9,
  mgw: 10,
  gateType: 11,
  interfaceType: 12,
  gateChecksum: 13,
  gateIp1: 14, gateIp2: 15, gateIp3: 16, gateIp4: 17,
  subnet1: 18, subnet2: 19, subnet3: 20, subnet4: 21,
  gw1: 22, gw2: 23, gw3: 24, gw4: 25,
  scIp1: 26, scIp2: 27, scIp3: 28, scIp4: 29,
  lbsIp1: 30, lbsIp2: 31, lbsIp3: 32, lbsIp4: 33,
  lbsPort: 34,
  finalChecksum: 35,
  nlc: 36,
  name: 37,
  subsystems: 38,
  scNo: 39,
  deviceNo: 40,
  description: 41,
  isIv: 42,
  subsystemDesc: 43,
  locationDesc: 44,
};

function run() {
  console.log(`Reading workbook: ${filePath}`);
  const wb = XLSX.readFile(filePath);
  const sheet = wb.Sheets['Data'];
  if (!sheet) throw new Error("Sheet 'Data' not found in workbook");

  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: true, defval: null });
  const dataRows = rows.slice(1).filter((r) => r && r[COL.deviceNumber]);

  console.log(`Found ${dataRows.length} device rows`);

  const db = getDb();
  initSchema(db);
  db.exec('DELETE FROM devices;');

  const insert = db.prepare(`
    INSERT INTO devices (
      device_number, device_type, gen_did2, asset_did3, plinth_did4, nlc_did5,
      th_did6, lth_did7, bar_did8, osi_did9, mgw_did10, gate_type_did11,
      interface_type_did12, gate_checksum,
      gate_ip, subnet_mask, default_gateway, sc_ip, lbs_ip, lbs_port,
      final_checksum, nlc, station_name, subsystems, sc_no, device_no,
      description, is_iv, device_subsystem_description, location_description,
      expected_checksum1, checksum1_status, expected_checksum2, checksum2_status, overall_status
    ) VALUES (
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?
    )
  `);

  let valid = 0, invalid = 0, na = 0;

  db.exec('BEGIN');
  for (const r of dataRows) {
    const row = {
      device_number: str(r[COL.deviceNumber]),
      device_type: num(r[COL.deviceType]),
      gen_did2: num(r[COL.gen]),
      asset_did3: num(r[COL.asset]),
      plinth_did4: num(r[COL.plinth]),
      nlc_did5: num(r[COL.nlc5]),
      th_did6: num(r[COL.th]),
      lth_did7: num(r[COL.lth]),
      bar_did8: num(r[COL.bar]),
      osi_did9: num(r[COL.osi]),
      mgw_did10: num(r[COL.mgw]),
      gate_type_did11: num(r[COL.gateType]),
      interface_type_did12: num(r[COL.interfaceType]),
      gate_checksum: num(r[COL.gateChecksum]),
      gate_ip: dotted(num(r[COL.gateIp1]), num(r[COL.gateIp2]), num(r[COL.gateIp3]), num(r[COL.gateIp4])),
      subnet_mask: dotted(num(r[COL.subnet1]), num(r[COL.subnet2]), num(r[COL.subnet3]), num(r[COL.subnet4])),
      default_gateway: dotted(num(r[COL.gw1]), num(r[COL.gw2]), num(r[COL.gw3]), num(r[COL.gw4])),
      sc_ip: dotted(num(r[COL.scIp1]), num(r[COL.scIp2]), num(r[COL.scIp3]), num(r[COL.scIp4])),
      lbs_ip: dotted(num(r[COL.lbsIp1]), num(r[COL.lbsIp2]), num(r[COL.lbsIp3]), num(r[COL.lbsIp4])),
      lbs_port: num(r[COL.lbsPort]),
      final_checksum: num(r[COL.finalChecksum]),
      nlc: num(r[COL.nlc]),
      station_name: str(r[COL.name]),
      subsystems: str(r[COL.subsystems]),
      sc_no: num(r[COL.scNo]),
      device_no: num(r[COL.deviceNo]),
      description: str(r[COL.description]),
      is_iv: str(r[COL.isIv]),
      device_subsystem_description: str(r[COL.subsystemDesc]),
      location_description: str(r[COL.locationDesc]),
    };

    const v = validateRow(row);
    if (v.overall_status === 'valid') valid++;
    else if (v.overall_status === 'invalid') invalid++;
    else na++;

    insert.run(
      row.device_number, row.device_type, row.gen_did2, row.asset_did3, row.plinth_did4, row.nlc_did5,
      row.th_did6, row.lth_did7, row.bar_did8, row.osi_did9, row.mgw_did10, row.gate_type_did11,
      row.interface_type_did12, row.gate_checksum,
      row.gate_ip, row.subnet_mask, row.default_gateway, row.sc_ip, row.lbs_ip, row.lbs_port,
      row.final_checksum, row.nlc, row.station_name, row.subsystems, row.sc_no, row.device_no,
      row.description, row.is_iv, row.device_subsystem_description, row.location_description,
      v.expected_checksum1, v.checksum1_status, v.expected_checksum2, v.checksum2_status, v.overall_status
    );
  }
  db.exec('COMMIT');

  console.log(`Imported ${dataRows.length} rows -> valid: ${valid}, invalid: ${invalid}, n/a: ${na}`);
  db.close();
}

run();
