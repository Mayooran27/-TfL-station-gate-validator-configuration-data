// Checksum rules reverse-engineered from the DID dataset:
//
// Checksum 1 (Gate-Checksum, or the Interface Type/PVAL column for
// passenger validators which have no separate interface-type value):
//   sum(DeviceType, Gen-DID2, Asset-DID3, Plinth-DID4, NLC-DID5, TH-DID6,
//       LTH-DID7, Bar-DID8, OSI-DID9, MGW-DID10, GateType-DID11)
//   + InterfaceType-DID12   (0 if the device has no separate interface type)
//
// Checksum 2 (final "Checksum" column):
//   sum of all 20 IP-related octets (Gate IP, Subnet Mask, Default Gateway,
//   SC IP, LBS IP - 4 octets each) + LBS Port Number

function sumDidFields(row) {
  const fields = [
    row.device_type, row.gen_did2, row.asset_did3, row.plinth_did4,
    row.nlc_did5, row.th_did6, row.lth_did7, row.bar_did8,
    row.osi_did9, row.mgw_did10, row.gate_type_did11,
  ];
  return fields.reduce((acc, v) => acc + (Number.isFinite(v) ? v : 0), 0);
}

function computeChecksum1(row) {
  // Gate rows: gate_checksum column populated, interface_type_did12 holds
  // the real (small) interface type -> included in the sum.
  if (Number.isFinite(row.gate_checksum)) {
    const expected = sumDidFields(row) + (Number.isFinite(row.interface_type_did12) ? row.interface_type_did12 : 0);
    return { expected, actual: row.gate_checksum, applicable: true };
  }
  // Validator rows: interface_type_did12 column actually holds the checksum
  // itself (no separate interface type value exists for these devices).
  if (Number.isFinite(row.interface_type_did12)) {
    const expected = sumDidFields(row);
    return { expected, actual: row.interface_type_did12, applicable: true };
  }
  return { expected: null, actual: null, applicable: false };
}

function ipOctets(dotted) {
  if (!dotted) return [0, 0, 0, 0];
  return dotted.split('.').map((n) => {
    const v = Number(n);
    return Number.isFinite(v) ? v : 0;
  });
}

function computeChecksum2(row) {
  if (!Number.isFinite(row.final_checksum)) {
    return { expected: null, actual: null, applicable: false };
  }
  const octets = [
    ...ipOctets(row.gate_ip),
    ...ipOctets(row.subnet_mask),
    ...ipOctets(row.default_gateway),
    ...ipOctets(row.sc_ip),
    ...ipOctets(row.lbs_ip),
  ];
  const port = Number.isFinite(row.lbs_port) ? row.lbs_port : 0;
  const expected = octets.reduce((a, b) => a + b, 0) + port;
  return { expected, actual: row.final_checksum, applicable: true };
}

function validateRow(row) {
  const c1 = computeChecksum1(row);
  const c2 = computeChecksum2(row);

  const status1 = !c1.applicable ? 'n/a' : (c1.expected === c1.actual ? 'valid' : 'invalid');
  const status2 = !c2.applicable ? 'n/a' : (c2.expected === c2.actual ? 'valid' : 'invalid');

  let overall;
  if (status1 === 'invalid' || status2 === 'invalid') overall = 'invalid';
  else if (status1 === 'valid' || status2 === 'valid') overall = 'valid';
  else overall = 'n/a';

  return {
    expected_checksum1: c1.expected,
    checksum1_status: status1,
    expected_checksum2: c2.expected,
    checksum2_status: status2,
    overall_status: overall,
  };
}

module.exports = { validateRow, sumDidFields, computeChecksum1, computeChecksum2 };
