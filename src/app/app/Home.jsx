'use client';
import React, { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import { useAuth } from '../contexts/AuthContext';
import "./Home.css";

export default function Home() {
  const router = useRouter();
  const { currentUser, logout } = useAuth();
  const [showCreateLoad, setShowCreateLoad] = useState(false);
  const [loads, setLoads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeLoads, setActiveLoads] = useState([]);
  const [pendingLoads, setPendingLoads] = useState([]);
  const [archivedLoads, setArchivedLoads] = useState([]);

  // ✅ sidebar toggle ke liye naya state
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // State for active tab
  const [activeTab, setActiveTab] = useState('active');

  useEffect(() => {
    if (!currentUser) {
      router.push('/');
      return;
    }

    // Fetch loads
    fetchLoads();
  }, [currentUser, router]);

  const fetchLoads = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('https://loadd0-backend-1.onrender.com/api/loads', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setLoads(data);

        // Categorize loads by status
        const active = data.filter(load => load.status === 'Confirmed');
        const pending = data.filter(load => load.status === 'Created');
        const archived = data.filter(load => load.status === 'Canceled' || load.status === 'Completed'); // Assuming 'Completed' for archived, adjust as needed

        setActiveLoads(active);
        setPendingLoads(pending);
        setArchivedLoads(archived);
      } else {
        console.error('Failed to fetch loads');
      }
    } catch (error) {
      console.error('Error fetching loads:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <div className={`app-container ${isSidebarOpen ? "show" : ""}`}>
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header"></div>

        <div className="users-section">
          <span className="users-icon">
            <svg
              stroke="currentColor"
              fill="currentColor"
              strokeWidth="0"
              viewBox="0 0 640 512"
              height="14"
              width="14"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M144 0a80 80 0 1 1 0 160A80 80 0 1 1 144 0zM512 0a80 80 0 1 1 0 160A80 80 0 1 1 512 0zM0 298.7C0 239.8 47.8 192 106.7 192l42.7 0c15.9 0 31 3.5 44.6 9.7c-1.3 7.2-1.9 14.7-1.9 22.3c0 38.2 16.8 72.5 43.3 96c-.2 0-.4 0-.7 0L21.3 320C9.6 320 0 310.4 0 298.7zM405.3 320c-.2 0-.4 0-.7 0c26.6-23.5 43.3-57.8 43.3-96c0-7.6-.7-15-1.9-22.3c13.6-6.3 28.7-9.7 44.6-9.7l42.7 0C592.2 192 640 239.8 640 298.7c0 11.8-9.6 21.3-21.3 21.3l-213.3 0zM224 224a96 96 0 1 1 192 0 96 96 0 1 1 -192 0zM128 485.3C128 411.7 187.7 352 261.3 352l117.3 0C452.3 352 512 411.7 512 485.3c0 14.7-11.9 26.7-26.7 26.7l-330.7 0c-14.7 0-26.7-11.9-26.7-26.7z"></path>
            </svg>
          </span>
          <span className="users-label">{currentUser?.email || 'User'}</span>
          <button className="add-btn" onClick={handleLogout}>
            <svg
              stroke="currentColor"
              fill="currentColor"
              strokeWidth="0"
              viewBox="0 0 512 512"
              height="1em"
              width="1em"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M377.9 105.9L500.7 228.7c7.2 7.2 11.3 17.1 11.3 27.3s-4.1 20.1-11.3 27.3L377.9 406.1c-6.4 6.4-15 9.9-24 9.9c-18.7 0-33.9-15.2-33.9-33.9l0-62.1-128 0c-17.7 0-32-14.3-32-32l0-64c0-17.7 14.3-32 32-32l128 0 0-62.1c0-18.7 15.2-33.9 33.9-33.9c9 0 17.6 3.6 24 9.9zM160 96L96 96c-17.7 0-32 14.3-32 32l0 256c0 17.7 14.3 32 32 32l64 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-64 0c-53 0-96-43-96-96L0 128C0 75 43 32 96 32l64 0c17.7 0 32 14.3 32 32s-14.3 32-32 32z"></path>
            </svg>
          </button>
        </div>

        <div className="user-list">
          <div className="user-item">
            <span>All</span>
            <span className="count">0</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* ✅ Toggle sidebar */}
        <button
          className="menu-btn"
          onClick={() => setIsSidebarOpen((prev) => !prev)}
        >
          <svg
            stroke="currentColor"
            fill="currentColor"
            strokeWidth="0"
            viewBox="0 0 16 16"
            height="1em"
            width="1em"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M2 2a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1zm12-1a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z"></path>
            <path d="M13 4a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1z"></path>
          </svg>
        </button>

        {/* Search & Track */}
        <div className="top-bar">
          <input type="text" placeholder="Search" className="search-input" />
          <button
            className="track-btn"
            onClick={() => router.push("/dashboard")}
          >
            Track
          </button>
          <button className="edit-btn">✎</button>
        </div>

        {/* Start Tracking Card */}
        <div className="tracking-card">
  <h2>Start Tracking</h2>
  <button
    className="track-new-btn"
    onClick={() => router.push("/TrackNewLoad")}
  >
    Create Load
  </button>
</div>


        {/* Tabs Section */}
        <div className="tabs-container" style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button
            className={`tab-button ${activeTab === 'active' ? 'active' : ''}`}
            onClick={() => setActiveTab('active')}
            style={{
              padding: '10px 20px',
              border: '1px solid #ccc',
              backgroundColor: activeTab === 'active' ? '#007bff' : '#fff',
              color: activeTab === 'active' ? '#fff' : '#000',
              cursor: 'pointer'
            }}
          >
            Active ({activeLoads.length})
          </button>
          <button
            className={`tab-button ${activeTab === 'pending' ? 'active' : ''}`}
            onClick={() => setActiveTab('pending')}
            style={{
              padding: '10px 20px',
              border: '1px solid #ccc',
              backgroundColor: activeTab === 'pending' ? '#007bff' : '#fff',
              color: activeTab === 'pending' ? '#fff' : '#000',
              cursor: 'pointer'
            }}
          >
            Pending ({pendingLoads.length})
          </button>
          <button
            className={`tab-button ${activeTab === 'archived' ? 'active' : ''}`}
            onClick={() => setActiveTab('archived')}
            style={{
              padding: '10px 20px',
              border: '1px solid #ccc',
              backgroundColor: activeTab === 'archived' ? '#007bff' : '#fff',
              color: activeTab === 'archived' ? '#fff' : '#000',
              cursor: 'pointer'
            }}
          >
            Archived ({archivedLoads.length})
          </button>
        </div>

        {/* Loads Section */}
        <div className="loads-section">
          {activeTab === 'active' && (
            <div className="loads-list">
              <h3>Active Loads</h3>
              {activeLoads.length > 0 ? (
                activeLoads.map((load) => (
                  <div key={load.id} className="load-item">
                    <div className="load-header">
                      <span>Load ID: {load.id}</span>
                      <span>Status: {load.status}</span>
                    </div>
                    <div className="load-details">
                      <p>Driver Phone: {load.driverPhone}</p>
                      <p>Geofence: {load.geofence} Miles</p>
                      <p>Created: {new Date(load.createdAt).toLocaleString()}</p>
                      <p>Stops:</p>
                      <ul>
                        {load.stops.map((stop, index) => (
                          <li key={index}>{stop.type}: {stop.address}</li>
                        ))}
                      </ul>
                      {load.events && load.events.length > 0 && (
                        <div className="timeline-section">
                          <h3>Load Updates Timeline</h3>
                          <div className="timeline">
                            {load.events.map((event, index) => (
                              <div key={index} className="timeline-item">
                                <div className="timeline-content">
                                  <p className="event-type">
                                    {event.type === 'Created' && '📦 Load Created'}
                                    {event.type === 'Confirmed' && '✅ Load Confirmed'}
                                    {event.type === 'Canceled' && '❌ Load Canceled'}
                                    {event.type === 'LocationUpdate' && '📍 Location Updated'}
                                  </p>
                                  {event.type === 'LocationUpdate' && event.meta && (
                                    <p className="event-detail">
                                      {event.meta.city || `${event.meta.lat}, ${event.meta.lng}`}
                                    </p>
                                  )}
                                  <p className="event-time">
                                    {new Date(event.ts).toLocaleString()}
                                  </p>
                                </div>
                                {index < load.events.length - 1 && <div className="timeline-line"></div>}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {load.locations && load.locations.length > 0 && (
                        <div>
                          <p>Locations:</p>
                          <ul>
                            {load.locations.map((loc, index) => (
                              <li key={index}>{loc.city} at {new Date(loc.timestamp).toLocaleString()}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                    {/* <button onClick={() => window.open(`/tracking/${load.id}`, '_blank')}>View Details</button> */}
                  </div>
                ))
              ) : (
                <p>No active loads.</p>
              )}
            </div>
          )}
          {activeTab === 'pending' && (
            <div className="loads-list">
              <h3>Pending Loads</h3>
              {pendingLoads.length > 0 ? (
                pendingLoads.map((load) => (
                  <div key={load.id} className="load-item">
                    <div className="load-header">
                      <span>Load ID: {load.id}</span>
                      <span>Status: {load.status}</span>
                    </div>
                    <div className="load-details">
                      <p>Driver Phone: {load.driverPhone}</p>
                      <p>Geofence: {load.geofence} Miles</p>
                      <p>Created: {new Date(load.createdAt).toLocaleString()}</p>
                      <p>Stops:</p>
                      <ul>
                        {load.stops.map((stop, index) => (
                          <li key={index}>{stop.type}: {stop.address}</li>
                        ))}
                      </ul>
                      {load.events && load.events.length > 0 && (
                        <div className="timeline-section">
                          <h3>Load Updates Timeline</h3>
                          <div className="timeline">
                            {load.events.map((event, index) => (
                              <div key={index} className="timeline-item">
                                <div className="timeline-content">
                                  <p className="event-type">
                                    {event.type === 'Created' && '📦 Load Created'}
                                    {event.type === 'Confirmed' && '✅ Load Confirmed'}
                                    {event.type === 'Canceled' && '❌ Load Canceled'}
                                    {event.type === 'LocationUpdate' && '📍 Location Updated'}
                                  </p>
                                  {event.type === 'LocationUpdate' && event.meta && (
                                    <p className="event-detail">
                                      {event.meta.city || `${event.meta.lat}, ${event.meta.lng}`}
                                    </p>
                                  )}
                                  <p className="event-time">
                                    {new Date(event.ts).toLocaleString()}
                                  </p>
                                </div>
                                {index < load.events.length - 1 && <div className="timeline-line"></div>}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    <button onClick={() => window.open(`/tracking/${load.id}`, '_blank')}>View Details</button>
                  </div>
                ))
              ) : (
                <p>No pending loads.</p>
              )}
            </div>
          )}
          {activeTab === 'archived' && (
            <div className="loads-list">
              <h3>Archived Loads</h3>
              {archivedLoads.length > 0 ? (
                archivedLoads.map((load) => (
                  <div key={load.id} className="load-item">
                    <div className="load-header">
                      <span>Load ID: {load.id}</span>
                      <span>Status: {load.status}</span>
                    </div>
                    <div className="load-details">
                      <p>Driver Phone: {load.driverPhone}</p>
                      <p>Geofence: {load.geofence} Miles</p>
                      <p>Created: {new Date(load.createdAt).toLocaleString()}</p>
                      <p>Stops:</p>
                      <ul>
                        {load.stops.map((stop, index) => (
                          <li key={index}>{stop.type}: {stop.address}</li>
                        ))}
                      </ul>
                      {load.events && load.events.length > 0 && (
                        <div className="timeline-section">
                          <h3>Load Updates Timeline</h3>
                          <div className="timeline">
                            {load.events.map((event, index) => (
                              <div key={index} className="timeline-item">
                                <div className="timeline-content">
                                  <p className="event-type">
                                    {event.type === 'Created' && '📦 Load Created'}
                                    {event.type === 'Confirmed' && '✅ Load Confirmed'}
                                    {event.type === 'Canceled' && '❌ Load Canceled'}
                                    {event.type === 'LocationUpdate' && '📍 Location Updated'}
                                  </p>
                                  {event.type === 'LocationUpdate' && event.meta && (
                                    <p className="event-detail">
                                      {event.meta.city || `${event.meta.lat}, ${event.meta.lng}`}
                                    </p>
                                  )}
                                  <p className="event-time">
                                    {new Date(event.ts).toLocaleString()}
                                  </p>
                                </div>
                                {index < load.events.length - 1 && <div className="timeline-line"></div>}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {load.locations && load.locations.length > 0 && (
                        <div>
                          <p>Locations:</p>
                          <ul>
                            {load.locations.map((loc, index) => (
                              <li key={index}>{loc.city} at {new Date(loc.timestamp).toLocaleString()}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                    <button onClick={() => window.open(`/tracking/${load.id}`, '_blank')}>View Details</button>
                  </div>
                ))
              ) : (
                <p>No archived loads.</p>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
