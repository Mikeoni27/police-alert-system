import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default Leaflet marker icons not showing up in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export default function PoliceDashboard({ onBack }) {
  const [alerts, setAlerts] = useState([]);

  // 1. Fetch initial alerts when the page loads
  useEffect(() => {
    const fetchAlerts = async () => {
      const { data, error } = await supabase
        .from('alerts')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (!error && data) setAlerts(data);
    };
    fetchAlerts();
  }, []);

  // 2. Listen for NEW alerts in real-time
  useEffect(() => {
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'alerts' },
        (payload) => {
          // When a new alert comes in, add it to the top of the list
          setAlerts((prev) => [payload.new, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', backgroundColor: '#1a1a1a' }}>
      
      {/* LEFT SIDE: Live Alert Feed */}
      <div style={{ width: '400px', padding: '20px', overflowY: 'auto', borderRight: '1px solid #333' }}>
        <h2 style={{ color: '#ff4d4d', marginTop: 0 }}>👮 Police Dashboard</h2>
        <p style={{ color: '#888' }}>Live Feed ({alerts.length})</p>

        {alerts.map((alert) => (
          <div key={alert.id} style={{ background: '#2a2a2a', padding: '15px', borderRadius: '8px', marginBottom: '15px', textAlign: 'left' }}>
            <h4 style={{ margin: 0, color: alert.type === 'Smartphone' ? '#3b82f6' : '#f59e0b' }}>
              {alert.type} Alert
            </h4>
            <p style={{ margin: '5px 0', fontSize: '14px', color: '#ccc' }}>{alert.message}</p>
            <p style={{ margin: '5px 0', fontSize: '12px', color: '#666' }}>
              {new Date(alert.created_at).toLocaleString()}
            </p>
            
            {/* Audio Player for Smartphone Alerts */}
            {alert.media_url && (
              <audio controls src={alert.media_url} style={{ width: '100%', marginTop: '10px', height: '30px' }}>
                Your browser does not support the audio element.
              </audio>
            )}
          </div>
        ))}

        <button onClick={onBack} style={{ marginTop: '20px', background: '#333', color: 'white', border: 'none', padding: '10px', borderRadius: '5px', cursor: 'pointer', width: '100%' }}>
          Log Out
        </button>
      </div>

      {/* RIGHT SIDE: The Map */}
      <div style={{ flex: 1, position: 'relative' }}>
        <MapContainer center={[9.0820, 8.6753]} zoom={6} style={{ height: '100%', width: '100%' }}>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          {alerts.map((alert) => (
            alert.latitude && alert.longitude ? (
              <Marker key={alert.id} position={[alert.latitude, alert.longitude]}>
                <Popup>
                  <strong>{alert.type} Alert</strong><br/>
                  {new Date(alert.created_at).toLocaleTimeString()}
                </Popup>
              </Marker>
            ) : null
          ))}
        </MapContainer>
      </div>

    </div>
  );
}