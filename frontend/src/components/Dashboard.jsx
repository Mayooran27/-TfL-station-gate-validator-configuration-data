import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { fetchSummary } from '../api.js';

const CHART_COLORS = ['#ffb300', '#4fd1c5', '#ff6b6b', '#4ade80'];

export default function Dashboard({ onJumpToInvalid }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSummary().then((d) => { setData(d); setLoading(false); });
  }, []);

  if (loading) return <div className="loading-state">Loading audit summary…</div>;
  if (!data) return null;

  const { totals, byDeviceType, worstStations, checksumBreakdown } = data;
  const pct = (n) => (totals.total ? ((n / totals.total) * 100).toFixed(1) : '0.0');

  const chartData = byDeviceType
    .filter((d) => d.description)
    .map((d) => ({ name: d.description, total: d.total, invalid: d.invalid }));

  const maxInvalid = Math.max(1, ...worstStations.map((s) => s.invalid));

  return (
    <div>
      <div className="tile-row">
        <div className="tile accent-amber">
          <p className="tile-label">Total devices</p>
          <p className="tile-value">{totals.total.toLocaleString()}</p>
          <p className="tile-sub">across all stations &amp; lines</p>
        </div>
        <div className="tile accent-green">
          <p className="tile-label">Checksum valid</p>
          <p className="tile-value">{totals.valid.toLocaleString()}</p>
          <p className="tile-sub">{pct(totals.valid)}% of devices</p>
        </div>
        <div
          className="tile accent-red"
          style={{ cursor: 'pointer' }}
          onClick={onJumpToInvalid}
          title="View invalid rows in the device table"
        >
          <p className="tile-label">Checksum invalid</p>
          <p className="tile-value">{totals.invalid.toLocaleString()}</p>
          <p className="tile-sub">{pct(totals.invalid)}% — click to inspect →</p>
        </div>
        <div className="tile accent-teal">
          <p className="tile-label">No checksum data</p>
          <p className="tile-value">{totals.na.toLocaleString()}</p>
          <p className="tile-sub">{pct(totals.na)}% not applicable</p>
        </div>
      </div>

      <div className="panel-grid-2">
        <div className="panel">
          <h2>Invalid checksums by device category</h2>
          <p className="panel-sub">Total devices vs. devices failing checksum validation, per category</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData} margin={{ top: 4, right: 8, left: -12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2b3745" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#8a97a8', fontSize: 11 }} interval={0} angle={-18} textAnchor="end" height={60} />
              <YAxis tick={{ fill: '#8a97a8', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#1a222c', border: '1px solid #2b3745', borderRadius: 6, fontSize: 12 }}
                labelStyle={{ color: '#e9eef3' }}
              />
              <Bar dataKey="total" fill="#2b3745" radius={[3, 3, 0, 0]} name="Total" />
              <Bar dataKey="invalid" radius={[3, 3, 0, 0]} name="Invalid">
                {chartData.map((_, i) => <Cell key={i} fill="#ff6b6b" />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="panel">
          <h2>Worst-affected stations</h2>
          <p className="panel-sub">Ranked by number of invalid-checksum devices</p>
          <div className="leaderboard">
            {worstStations.map((s, i) => (
              <div className="leaderboard-row" key={s.station_name}>
                <span className="leaderboard-rank">{String(i + 1).padStart(2, '0')}</span>
                <span className="leaderboard-name">{s.station_name}</span>
                <span className="leaderboard-count">{s.invalid}/{s.total}</span>
                <span className="leaderboard-bar-track">
                  <span
                    className="leaderboard-bar-fill"
                    style={{ width: `${(s.invalid / maxInvalid) * 100}%` }}
                  />
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel">
        <h2>Checksum rule breakdown</h2>
        <p className="panel-sub">Two independent checksums are checked per device</p>
        <div className="tile-row" style={{ marginBottom: 0 }}>
          <div className="tile accent-amber">
            <p className="tile-label">DID Checksum — valid</p>
            <p className="tile-value">{checksumBreakdown.c1_valid}</p>
            <p className="tile-sub">{checksumBreakdown.c1_invalid} invalid · {checksumBreakdown.c1_na} n/a</p>
          </div>
          <div className="tile accent-teal">
            <p className="tile-label">IP/Port Checksum — valid</p>
            <p className="tile-value">{checksumBreakdown.c2_valid}</p>
            <p className="tile-sub">{checksumBreakdown.c2_invalid} invalid · {checksumBreakdown.c2_na} n/a</p>
          </div>
        </div>
        <div className="formula-note">
          checksum₁ = Σ(DeviceType, DID2…DID11) + InterfaceType(DID12)
          <br />
          checksum₂ = Σ(GateIP + SubnetMask + Gateway + SC_IP + LBS_IP octets) + LBS_Port
        </div>
      </div>
    </div>
  );
}
