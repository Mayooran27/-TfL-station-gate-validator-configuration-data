export default function StatusBadge({ status }) {
  const label = status === 'n/a' ? 'N/A' : status;
  return <span className={`status-badge ${status === 'n/a' ? 'na' : status}`}>{label}</span>;
}
