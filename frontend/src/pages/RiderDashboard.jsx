import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import TripStatus from '../Components/TripStatus';

function RiderDashboard() {
  const userId = sessionStorage.getItem('userId');
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [distance, setDistance] = useState('');
  const [rideTime, setRideTime] = useState('');
  const [requests, setRequests] = useState([]);

  const loadRequests = useCallback(async () => {
    try {
      const res = await api.get(`/rides/requests/${userId}?t=${new Date().getTime()}`);
      setRequests(res.data);
    } catch (e) { console.error(e); }
  }, [userId]);

  useEffect(() => { 
    loadRequests(); 
    const interval = setInterval(() => {
      loadRequests();
    }, 3000);
    return () => clearInterval(interval);
  }, [loadRequests]);

  const createRequest = async (e) => {
    e.preventDefault();
    try {
      const requestBody = { 
        pickupLocation: pickup, 
        dropLocation: drop, 
        routeDistance: parseFloat(distance),
        rideTime: rideTime 
      };
      await api.post(`/rides/request/${userId}`, requestBody);
      alert('Ride Requested!');
      loadRequests();
    } catch (e) { alert(e.response?.data?.message || 'Error'); }
  };

  return (
    <div className="container">
      <h2>Rider Dashboard</h2>
      <div className="card">
        <h3>Create Ride Request</h3>
        <form onSubmit={createRequest}>
          <div className="form-group"><label>Pickup Location</label><input type="text" onChange={e=>setPickup(e.target.value)} required /></div>
          <div className="form-group"><label>Drop Location</label><input type="text" onChange={e=>setDrop(e.target.value)} required /></div>
          <div className="form-group"><label>Distance (KM)</label><input type="number" onChange={e=>setDistance(e.target.value)} required /></div>
          <div className="form-group"><label>Ride Time (e.g. 10:00 AM)</label><input type="time" onChange={e=>setRideTime(e.target.value)} required /></div>
          <button type="submit" className="btn" style={{width: 'auto'}}>Request Ride</button>
        </form>
      </div>
      <div className="card">
        <h3>Active Ride Requests</h3>
        <table>
          <thead><tr><th>Request ID</th><th>Pickup</th><th>Drop</th><th>Distance</th><th>Time</th><th>Fare</th><th>Status</th></tr></thead>
          <tbody>
            {requests.map(r => (
              <tr key={r.requestId}><td>{r.requestId}</td><td>{r.pickupLocation}</td><td>{r.dropLocation}</td><td>{r.routeDistance} km</td><td>{r.rideTime || 'Anytime'}</td><td>{r.assignedFare != null ? `Rs. ${parseFloat(r.assignedFare).toFixed(2)}` : (r.status === 'REQUESTED' ? 'Calculating...' : 'N/A')}</td><td><TripStatus status={r.status} /></td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
export default RiderDashboard;
