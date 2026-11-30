import { useState } from 'react';
import BasicPhoneSimulator from './components/BasicPhoneSimulator';
import SmartphoneApp from './components/SmartphoneApp';
import PoliceDashboard from './components/PoliceDashboard';
import './App.css';

function App() {
  const [view, setView] = useState('home');

  return (
    <div className="app-container">
      {view === 'home' && (
        <div className="card">
          <h1>🚨 Emergency Alert System</h1>
          <p>Select your device type to continue:</p>
          
          <button className="btn-primary" onClick={() => setView('smart')}>
            📱 Smartphone (GPS + Voice)
          </button>
          
          <button className="btn-secondary" onClick={() => setView('basic')}>
            ☎️ Basic Phone (Text)
          </button>

          <button 
            onClick={() => setView('police')} 
            style={{ 
              marginTop: '20px', 
              background: 'transparent', 
              color: '#888', 
              border: '1px solid #555', 
              padding: '10px', 
              borderRadius: '5px', 
              cursor: 'pointer', 
              width: '100%',
              fontWeight: 'bold'
            }}
          >
            👮 Police Login
          </button>
        </div>
      )}

      {view === 'smart' && (
        <SmartphoneApp onBack={() => setView('home')} />
      )}

      {view === 'basic' && (
        <BasicPhoneSimulator onBack={() => setView('home')} />
      )}

      {view === 'police' && (
        <PoliceDashboard onBack={() => setView('home')} />
      )}
    </div>
  );
}

export default App;