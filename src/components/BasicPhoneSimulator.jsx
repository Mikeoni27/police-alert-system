import { useState } from 'react';
import { supabase } from '../lib/supabase';

export default function BasicPhoneSimulator({ onBack }) {
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState('');

  const handleSend = async (type) => {
    setStatus('Sending...');
    const { error } = await supabase.from('alerts').insert([
      { type: 'Basic Phone', message: `Text Alert: ${type}` }
    ]);

    if (error) {
      setStatus('Failed to send. Try again.');
    } else {
      setStatus(`Success: Alert for ${type} sent to Police!`);
      setSelected(type);
    }
  };

  return (
    <div style={{ fontFamily: 'monospace', background: '#c0c0c0', padding: '20px', borderRadius: '10px', width: '300px', margin: '0 auto', border: '4px solid #333', boxShadow: 'inset 0 0 10px #000' }}>
      <div style={{ background: '#8fbc8f', padding: '10px', border: '2px solid #333', marginBottom: '15px', minHeight: '80px' }}>
        <p style={{ margin: 0, fontSize: '14px' }}>NOKIA</p>
        <p style={{ margin: '5px 0', fontSize: '12px' }}>
          {status ? status : 'Select emergency:\n1. Armed Robbery\n2. Medical\n3. Fire'}
        </p>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '5px' }}>
        <button onClick={() => handleSend('Armed Robbery')} style={styles.btn}>1</button>
        <button onClick={() => handleSend('Medical Emergency')} style={styles.btn}>2</button>
        <button onClick={() => handleSend('Fire Emergency')} style={styles.btn}>3</button>
        <button style={styles.btn}>4</button>
        <button style={styles.btn}>5</button>
        <button style={styles.btn}>6</button>
        <button style={styles.btn}>7</button>
        <button style={styles.btn}>8</button>
        <button style={styles.btn}>9</button>
        <button onClick={onBack} style={{...styles.btn, background: '#d32f2f', color: 'white'}}>C</button>
        <button style={styles.btn}>0</button>
        <button style={{...styles.btn, background: '#388e3c', color: 'white'}}>OK</button>
      </div>
      
      <button onClick={onBack} style={{ marginTop: '15px', width: '100%', padding: '10px', cursor: 'pointer' }}>
        Back to Smartphone
      </button>
    </div>
  );
}

const styles = {
  btn: {
    padding: '15px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: 'pointer',
    border: '1px solid #333',
    background: '#f0f0f0'
  }
};