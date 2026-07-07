import { useEffect, useState, useCallback } from 'react';
import { fetchDevices, fetchStations, fetchDeviceCategories } from '../api.js';
import StatusBadge from './StatusBadge.jsx';
import ChecksumChip from './ChecksumChip.jsx';

const PAGE_SIZE = 25;

export default function DeviceTable({ initialStatus, onConsumeInitialStatus }) {
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(initialStatus || '');
  const [station, setStation] = useState('');
  const [description, setDescription] = useState('');
  const [sortBy, setSortBy] = useState('device_number');
  const [sortDir, setSortDir] = useState('asc');

  const [stations, setStations] = useState([]);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchStations().then(setStations);
    fetchDeviceCategories().then(setCategories);
  }, []);

  useEffect(() => {
    if (initialStatus) {
      setStatus(initialStatus);
      setPage(1);
      onConsumeInitialStatus?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialStatus]);

  const load = useCallback(() => {
    setLoading(true);
    fetchDevices({ search, status, station, description, sortBy, sortDir, page, pageSize: PAGE_SIZE })
      .then((d) => {
        setRows(d.items);
        setTotal(d.total);
        setLoading(false);
      });
  }, [search, status, station, description, sortBy, sortDir, page]);

  useEffect(() => { load(); }, [load]);

  // reset to page 1 whenever a filter changes
  useEffect(() => { setPage(1); }, [search, status, station, description]);

  const toggleSort = (col) => {
    if (sortBy === col) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(col);
      setSortDir('asc');
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <div className="filters">
        <input
          type="text"
          placeholder="Search device, station, location…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All checksum statuses</option>
          <option value="valid">Valid</option>
          <option value="invalid">Invalid</option>
          <option value="n/a">N/A</option>

        </select>
        <select value={station} onChange={(e) => setStation(e.target.value)}>
          <option value="">All stations</option>
          {stations.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={description} onChange={(e) => setDescription(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <span className="result-count">{total.toLocaleString()} devices</span>
      </div>

      <div className="table-wrap">
        <table className="device-table">
          <thead>
            <tr>
              <th onClick={() => toggleSort('device_number')}>Device {sortBy === 'device_number' ? (sortDir === 'asc' ? '↑' : '↓') : ''}</th>
              <th onClick={() => toggleSort('station_name')}>Station {sortBy === 'station_name' ? (sortDir === 'asc' ? '↑' : '↓') : ''}</th>
              <th>Category</th>
              <th>DID Checksum</th>
              <th>Device Type</th>
              
                

              <th onClick={() => toggleSort('overall_status')}>Status {sortBy === 'overall_status' ? (sortDir === 'asc' ? '↑' : '↓') : ''}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className={r.overall_status === 'invalid' ? 'row-invalid' : ''}>
                <td>
                  <div className="col-name">{r.device_number}</div>
                  <div className="col-loc">{r.location_description}</div>
                </td>
                <td>{r.station_name}</td>
                <td>{r.description}</td>
                <td><ChecksumChip expected={r.expected_checksum1} actual={r.gate_checksum ?? r.interface_type_did12} status={r.checksum1_status} /></td>
                <td><ChecksumChip expected={r.expected_checksum2} actual={r.final_checksum} status={r.checksum2_status} /></td>
                <td><StatusBadge status={r.overall_status} /></td>
              </tr>
            ))}
            {!loading && rows.length === 0 && (
              <tr><td colSpan={6} className="empty-state">No devices match these filters.</td></tr>
            )}
          </tbody>
        </table>
        {loading && <div className="loading-state">Loading devices…</div>}
      </div>

      <div className="pagination">
        <span>Page {page} of {totalPages}</span>
        <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>← Prev</button>
        <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next →</button>
      </div>
    </div>
  );
}
