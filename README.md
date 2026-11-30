# 🚨 Real-Time Emergency Dispatch System

A full-stack, real-time emergency alert prototype designed for the Nigerian context. This system bridges the gap between citizens and law enforcement by accommodating **both** modern smartphones and basic feature phones.

## 🧠 The Design Problem
In many regions, emergency reporting is fragmented. Citizens with smartphones need a fast, discreet way to send GPS and audio evidence. However, a large portion of the population relies on basic feature phones (button phones) without internet or GPS capabilities. An effective system must serve both.

## 🛠️ The Solution
This application consists of three interfaces:

1. **Smartphone App:** Captures the user's real-time GPS location and allows them to record a voice note. It features an **Offline-First** toggle that caches the alert locally if the network drops, sending it automatically when the connection is restored.
2. **Basic Phone Simulator:** A UI that mimics a classic USSD/SMS interface, allowing users without internet to send a quick text-based alert.
3. **Police Dashboard:** A real-time command center that receives alerts instantly via WebSockets. It features a live interactive map (Leaflet) and an audio playback feed for voice notes.

## 💻 Tech Stack
- **Frontend:** React, Vite, Leaflet.js (Mapping)
- **Backend / Database:** Supabase (PostgreSQL, Row Level Security, Realtime WebSockets)
- **Storage:** Supabase Storage (for secure audio evidence)
- **Deployment:** Vercel (Frontend), Supabase (Cloud Backend)

## 🔒 Security & Resilience
- **Offline Queueing:** Uses LocalStorage to save alerts during network blackouts.
- **Real-Time Sync:** Leverages Supabase Realtime channels to push new alerts to the police dashboard without a page refresh.
- **Geolocation API:** Captures high-accuracy GPS coordinates directly from the browser.
