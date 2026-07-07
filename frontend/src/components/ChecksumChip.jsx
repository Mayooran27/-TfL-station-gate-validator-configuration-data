export default function ChecksumChip({ expected, actual, status }) {
  if (status === 'n/a') {
    return <span className="checksum-chip"><span className="na">— n/a —</span></span>;
  }
  const ok = status === 'valid';
  const delta = !ok && expected !== null && actual !== null ? actual - expected : null;
  return (
    <span className={`checksum-chip ${ok ? 'ok' : 'bad'}`}>
      <span className="actual">{actual}</span>
      {!ok && (
        <>
          <span>≠ exp. {expected}</span>
          {delta !== null && <span className="delta">Δ{delta > 0 ? '+' : ''}{delta}</span>}
        </>
      )}
    </span>
  );
}
