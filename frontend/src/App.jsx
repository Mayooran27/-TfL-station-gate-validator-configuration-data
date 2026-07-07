import { useState } from 'react';
import Dashboard from './components/Dashboard.jsx';
import DeviceTable from './components/DeviceTable.jsx';

export default function App() {
  const [tab, setTab] = useState('dashboard');
  const [pendingStatus, setPendingStatus] = useState(null);

  const jumpToInvalid = () => {
    setPendingStatus('invalid');
    setTab('devices');
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-title-block">
          <p className="eyebrow">RCC · Device DID Audit</p>
          <h1>Gate DID Validator</h1>
          <p>Checksum integrity check for TfL station gate &amp; validator configuration data</p>
        </div>
        <nav className="tab-nav">
          <button className={tab === 'dashboard' ? 'active' : ''} onClick={() => setTab('dashboard')}>Dashboard</button>
          <button className={tab === 'devices' ? 'active' : ''} onClick={() => setTab('devices')}>Devices</button>
        </nav>
      </header>

      {tab === 'dashboard'
        ? <Dashboard onJumpToInvalid={jumpToInvalid} />
        : <DeviceTable initialStatus={pendingStatus} onConsumeInitialStatus={() => setPendingStatus(null)} />}
    </div>
  );
}
