'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import io from 'socket.io-client';
import '../../TrackNewLoad/TrackNewLoad.css';

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || 'https://loadd0-backend-1.onrender.com';
const GOOGLE_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || 'AIzaSyCnMo9hEXw5QQTNAkXCxEan0QUT1oXNL00';

export default function TrackingPage() {
  const { id } = useParams();
  const [load, setLoad] = useState(null);
  const [loadStatus, setLoadStatus] = useState('');
  const [driverLocation, setDriverLocation] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const stopMarkers = useRef([]);
  const driverMarker = useRef(null);
  const polylineRef = useRef(null);
  const socketRef = useRef(null);

  // Fetch load data
  useEffect(() => {
    const fetchLoad = async () => {
      try {
        const res = await fetch(`${BACKEND}/api/loads/${id}`);
        if (!res.ok) throw new Error('Load not found');
        const data = await res.json();
        setLoad(data);
        setLoadStatus(data.status);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };
    if (id) fetchLoad();
  }, [id]);

  // Initialize Google Map
  useEffect(() => {
    const initMap = () => {
      if (mapRef.current && !mapInstance.current) {
        mapInstance.current = new window.google.maps.Map(mapRef.current, {
          center: { lat: 39.8283, lng: -98.5795 },
          zoom: 4,
        });
      }
    };

    if (!window.google) {
      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_KEY}&libraries=places`;
      script.async = true;
      script.onload = initMap;
      script.onerror = () => setError('Failed to load Google Maps');
      document.body.appendChild(script);
    } else {
      initMap();
    }
  }, []);

  // Show stops on map when load is loaded
  useEffect(() => {
    if (load && load.stops) {
      showStopsOnMap(load.stops);
      initSocket(id);
    }
  }, [load, id]);

  const showStopsOnMap = (stops) => {
    if (!mapInstance.current) return;

    stopMarkers.current.forEach((m) => m.setMap(null));
    stopMarkers.current = [];

    stops.forEach((stop, index) => {
      if (!stop.lat || !stop.lng) return;

      const icon =
        stop.type === 'pickup'
          ? 'http://maps.google.com/mapfiles/ms/icons/green-dot.png'
          : 'http://maps.google.com/mapfiles/ms/icons/red-dot.png';

      const marker = new window.google.maps.Marker({
        position: { lat: stop.lat, lng: stop.lng },
        map: mapInstance.current,
        title: `${stop.type.toUpperCase()}: ${stop.address}`,
        icon,
        label: stop.type === 'pickup' ? `${index + 1}` : 'D',
      });
      stopMarkers.current.push(marker);
    });

    if (polylineRef.current) polylineRef.current.setMap(null);
    const path = stops.filter((s) => s.lat && s.lng).map((s) => ({ lat: s.lat, lng: s.lng }));
    if (path.length > 1) {
      polylineRef.current = new window.google.maps.Polyline({
        path,
        geodesic: true,
        strokeColor: '#FF0000',
        strokeOpacity: 0.7,
        strokeWeight: 4,
        map: mapInstance.current,
      });
    }

    updateMapBounds();
  };

  const updateMapBounds = () => {
    if (!mapInstance.current) return;
    const bounds = new window.google.maps.LatLngBounds();
    load.stops.forEach((s) => s.lat && s.lng && bounds.extend({ lat: s.lat, lng: s.lng }));
    if (driverLocation?.lat && driverLocation?.lng) bounds.extend({ lat: driverLocation.lat, lng: driverLocation.lng });
    mapInstance.current.fitBounds(bounds);
  };

  const initSocket = (loadId) => {
    if (socketRef.current) return;

    socketRef.current = io(BACKEND);
    socketRef.current.emit('join_load', loadId);

    socketRef.current.on('loadsUpdated', (loads) => {
      const updatedLoad = loads.find((l) => l.id === loadId);
      if (updatedLoad) {
        setLoadStatus(updatedLoad.status);
        if (updatedLoad.driverLocation) {
          setDriverLocation(updatedLoad.driverLocation);
          updateDriverMarker(updatedLoad.driverLocation);
        }
      }
    });

    socketRef.current.on('location_update', (loc) => {
      setDriverLocation(loc);
      updateDriverMarker(loc);
    });
  };

  const updateDriverMarker = (loc) => {
    if (!mapInstance.current || !loc?.lat || !loc?.lng) return;

    const pos = { lat: loc.lat, lng: loc.lng };
    if (!driverMarker.current) {
      driverMarker.current = new window.google.maps.Marker({
        position: pos,
        map: mapInstance.current,
        icon: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png',
        label: '🚚',
      });
    } else {
      driverMarker.current.setPosition(pos);
      mapInstance.current.panTo(pos);
    }

    updateMapBounds();
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!load) return <div>Load not found</div>;

  const handleConfirmLoad = async () => {
    try {
      const res = await fetch(`${BACKEND}/api/loads/${id}/confirm`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to confirm load');
      setLoadStatus('Confirmed');
      alert('Load confirmed successfully!');
    } catch (err) {
      alert('Failed to confirm load: ' + err.message);
    }
  };

  const handleCancelLoad = async () => {
    try {
      const res = await fetch(`${BACKEND}/api/loads/${id}/cancel`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to cancel load');
      setLoadStatus('Canceled');
      alert('Load canceled successfully!');
    } catch (err) {
      alert('Failed to cancel load: ' + err.message);
    }
  };

  const handleShareLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by this browser.');
      return;
    }

    const sendLocation = async (position) => {
      const { latitude, longitude } = position.coords;
      try {
        const res = await fetch(`${BACKEND}/api/loads/${id}/location`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ lat: latitude, lng: longitude }),
        });
        if (!res.ok) throw new Error('Failed to update location');
        console.log('Location shared successfully');
      } catch (err) {
        console.error('Failed to share location:', err);
      }
    };

    navigator.geolocation.watchPosition(sendLocation, (err) => {
      console.error('Error getting location:', err);
    }, { enableHighAccuracy: true, maximumAge: 30000, timeout: 27000 });
  };

  return (
    <div className="page" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="main">
        <div className="card">
          <div className="card-inner">
            <h2>Tracking Load #{load.id}</h2>
          </div>
          <div className='form-main'>
            <div className="field">
              <div className="phone-input">
                <span className="flag">🇺🇸 +1</span>
                <input
                  type="text"
                  value={load.driverPhone}
                  readOnly
                />
              </div>
            </div>

            {load.stops.map((stop, idx) => (
              <div className="stop-panel" key={idx}>
                <span>{stop.type === 'pickup' ? '📍 Pickup' : '🏁 Drop-off'} {idx + 1}</span>
                <input
                  type="text"
                  value={stop.address}
                  readOnly
                />
              </div>
            ))}

            <div className='range-main'>
              <label>Geofence: {load.geofence} Miles</label>
            </div>

            <div className='progressList_item'>
              <p>Status: {loadStatus}</p>
            </div>

            {loadStatus === 'Created' && (
              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button onClick={handleConfirmLoad} style={{ backgroundColor: 'green', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '5px' }}>
                  Confirm Load
                </button>
                <button onClick={handleCancelLoad} style={{ backgroundColor: 'red', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '5px' }}>
                  Cancel Load
                </button>
              </div>
            )}

            {loadStatus === 'Confirmed' && (
              <div style={{ marginTop: '20px' }}>
                <button onClick={handleShareLocation} style={{ backgroundColor: 'blue', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '5px' }}>
                  Share Live Location
                </button>
              </div>
            )}

            {driverLocation && loadStatus === 'Confirmed' && (
              <div>
                <div className='progressList_item'>
                  <p>Driver Location: {driverLocation.city || `${driverLocation.lat}, ${driverLocation.lng}`}</p>
                </div>
                <div className='progressList_item'>
                  <p>Last Update: {new Date(driverLocation.timestamp).toLocaleString()}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="map-container" ref={mapRef} style={{ height: '500px', width: '100%' }}></div>
    </div>
  );
}
