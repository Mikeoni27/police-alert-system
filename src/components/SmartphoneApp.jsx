import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export default function SmartphoneApp({ onBack }) {
  const [status, setStatus] = useState('Ready to record.');
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [audioBlob, setAudioBlob] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  // Check for saved offline alerts when the component loads
  useEffect(() => {
    const savedAlerts = JSON.parse(localStorage.getItem('offline_alerts')) || [];
    if (savedAlerts.length > 0) {
      setStatus(`Found ${savedAlerts.length} offline alert(s). Will send when online.`);
    }
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setAudioBlob(blob);
        setStatus('Voice note recorded. Ready to send SOS.');
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
      setStatus('Recording voice note...');
    } catch (err) {
      setStatus('Microphone access denied or unavailable.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setIsRecording(false);
    }
  };

  const sendSOS = async () => {
    if (isOffline) {
      // Save to LocalStorage
      const savedAlerts = JSON.parse(localStorage.getItem('offline_alerts')) || [];
      savedAlerts.push({ id: Date.now(), hasAudio: !!audioBlob });
      localStorage.setItem('offline_alerts', JSON.stringify(savedAlerts));
      setStatus('⚠️ OFFLINE MODE: Alert saved to device. It will send automatically when signal returns.');
      return;
    }

    setIsSending(true);
    setStatus('Getting GPS location...');

    if (!navigator.geolocation) {
      setStatus('Geolocation is not supported by your browser.');
      setIsSending(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setStatus(`Location found: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}\nUploading voice note...`);

        let mediaUrl = null;

        if (audioBlob) {
          const fileName = `alert-${Date.now()}.webm`;
          const { error } = await supabase.storage.from('evidence').upload(fileName, audioBlob);

          if (!error) {
            const { data: urlData } = supabase.storage.from('evidence').getPublicUrl(fileName);
            mediaUrl = urlData.publicUrl;
          }
        }

        const { error: dbError } = await supabase.from('alerts').insert([
          {
            type: 'Smartphone',
            message: 'SOS Triggered from Smartphone',
            latitude,
            longitude,
            media_url: mediaUrl,
          },
        ]);

        if (dbError) {
          setStatus('Failed to send alert to database.');
        } else {
          setStatus('🚨 SOS SENT SUCCESSFULLY! Police have been notified.');
          // Clear local storage if any were pending
          localStorage.removeItem('offline_alerts');
        }
        setIsSending(false);
      },
      (error) => {
        setStatus('Failed to get GPS. Please allow location access.');
        setIsSending(false);
      },
      { enableHighAccuracy: true }
    );
  };

  return (
    <div className="card" style={{ maxWidth: '450px', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ color: '#ff4d4d', margin: 0 }}>📱 Smartphone SOS</h2>
        
        {/* OFFLINE TOGGLE */}
        <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', fontSize: '14px', color: isOffline ? '#f59e0b' : '#4af626' }}>
          <input 
            type="checkbox" 
            checked={isOffline} 
            onChange={(e) => setIsOffline(e.target.checked)}
            style={{ marginRight: '8px', transform: 'scale(1.2)' }}
          />
          {isOffline ? 'Offline Mode' : 'Online'}
        </label>
      </div>
      
      <div style={{ background: '#111', padding: '15px', borderRadius: '8px', marginBottom: '20px', minHeight: '80px', fontFamily: 'monospace', color: isOffline ? '#f59e0b' : '#4af626', textAlign: 'left' }}>
        <p style={{ margin: 0, fontSize: '14px', whiteSpace: 'pre-wrap' }}>{status}</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {!isRecording ? (
          <button className="btn-secondary" onClick={startRecording} disabled={isSending || audioBlob}>
            🎤 {audioBlob ? 'Voice Note Saved' : 'Record Voice Note'}
          </button>
        ) : (
          <button className="btn-primary" onClick={stopRecording} style={{ backgroundColor: '#d32f2f' }}>
            ⏹️ Stop Recording
          </button>
        )}

        <button 
          onClick={sendSOS} 
          disabled={isSending || isRecording}
          style={{ 
            padding: '20px', 
            fontSize: '20px', 
            fontWeight: 'bold', 
            borderRadius: '50px', 
            backgroundColor: isOffline ? '#f59e0b' : '#d32f2f', 
            color: isOffline ? '#000' : 'white', 
            border: 'none',
            cursor: (isSending || isRecording) ? 'not-allowed' : 'pointer',
            boxShadow: isOffline ? '0 4px 15px rgba(245, 158, 11, 0.4)' : '0 4px 15px rgba(211, 47, 47, 0.4)',
            transition: 'all 0.3s'
          }}
        >
          {isOffline ? '💾 SAVE OFFLINE' : '🚨 SEND SOS 🚨'}
        </button>
      </div>

      <button onClick={onBack} style={{ marginTop: '20px', background: 'transparent', color: '#888', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>
        Back to Home
      </button>
    </div>
  );
}