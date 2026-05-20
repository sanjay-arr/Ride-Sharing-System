import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import TripStatus from '../Components/TripStatus';

function DriverDashboard() {
  const userId = sessionStorage.getItem('userId');
  const [pools, setPools] = useState([]);
  const [allRequests, setAllRequests] = useState([]);
  const [poolName, setPoolName] = useState('');
  const [joinPoolId, setJoinPoolId] = useState('');
  const [joinReqId, setJoinReqId] = useState('');

  const [vehicleNo, setVehicleNo] = useState('');
  const [vehicleType, setVehicleType] = useState('');
  const [capacity, setCapacity] = useState('');
  const [license, setLicense] = useState('');

  const loadData = useCallback(async () => {
    try {
      const poolsRes = await api.get(`/rides/pools/${userId}?t=${new Date().getTime()}`);
      setPools(poolsRes.data);
      const reqRes = await api.get(`/rides/requests?t=${new Date().getTime()}`);
      setAllRequests(reqRes.data);
    } catch (e) { console.error(e); }
  }, [userId]);

  useEffect(() => { 
    loadData(); 
    const interval = setInterval(() => {
      loadData();
    }, 3000);
    return () => clearInterval(interval);
  }, [loadData]);

  const createPool = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/rides/pool/${userId}`, { poolName });
      alert('Pool Created!');
      loadData();
    } catch (e) { alert('Error'); }
  };

  const matchRider = async (e) => {
    e.preventDefault();
    if (!pools.some(p => p.poolId.toString() === joinPoolId.toString())) {
      alert(`Invalid Pool ID! Valid IDs: ${pools.map(p => p.poolId).join(', ')}`);
      return;
    }
    try {
      await api.post(`/rides/pool/${joinPoolId}/join/${joinReqId}?fareShare=55.0&distance=12.0`);
      alert('Rider matched!');
      loadData();
    } catch (e) { alert(e.response?.data?.message || 'Error matching'); }
  };

  const updateStatus = async (poolId, status) => {
    try {
      await api.put(`/rides/pool/${poolId}/status?status=${status}`);
      alert(`Trip status updated to ${status}`);
      loadData();
    } catch (e) { alert('Error updating status'); }
  };

  const updateVehicleDetails = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/profiles/driver/${userId}`, {
        vehicleNumber: vehicleNo,
        vehicleType: vehicleType,
        capacity: parseInt(capacity),
        licenseNumber: license
      });
      alert('Vehicle Details Updated Successfully!');
    } catch (e) { alert('Error updating vehicle details'); }
  };

  return (
    <div className="container">
      <h2>Driver Dashboard</h2>
      <div className="card">
        <h3>Vehicle Details</h3>
        <form onSubmit={updateVehicleDetails} style={{marginBottom: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem'}}>
          <div className="form-group"><label>Vehicle Number</label><input type="text" onChange={e=>setVehicleNo(e.target.value)} required /></div>
          <div className="form-group"><label>Vehicle Type</label><input type="text" onChange={e=>setVehicleType(e.target.value)} required /></div>
          <div className="form-group"><label>Capacity</label><input type="number" onChange={e=>setCapacity(e.target.value)} required /></div>
          <div className="form-group"><label>License Number</label><input type="text" onChange={e=>setLicense(e.target.value)} required /></div>
          <div style={{gridColumn: '1 / span 2'}}><button type="submit" className="btn" style={{width: 'auto'}}>Update Vehicle</button></div>
        </form>
      </div>

      <div className="card">
        <h3>Pool Management</h3>
        <form onSubmit={createPool} style={{marginBottom: '1rem'}}>
          <div className="form-group"><label>New Pool Name</label><input type="text" onChange={e=>setPoolName(e.target.value)} required /></div>
          <button type="submit" className="btn" style={{width: 'auto'}}>Create Pool</button>
        </form>
        <h4 style={{marginTop: '2rem'}}>Assigned Pool Rides</h4>
        <table>
          <thead><tr><th>Pool ID</th><th>Name</th><th>Total Fare</th><th>Occupancy Count</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {pools.map(p => (
              <tr key={p.poolId}>
                <td>{p.poolId}</td><td>{p.poolName}</td><td>Rs. {p.totalFare || 0}</td><td>{p.occupancyCount || 0}</td><td><TripStatus status={p.tripStatus} /></td>
                <td>
                  {p.tripStatus !== 'COMPLETED' && p.tripStatus !== 'CANCELLED' && (
                    <>
                      <button className="btn" style={{padding: '0.3rem 0.5rem', marginRight: '0.5rem', fontSize: '0.85rem'}} onClick={() => updateStatus(p.poolId, 'ONGOING')}>Start</button>
                      <button className="btn" style={{padding: '0.3rem 0.5rem', background: '#28a745', marginRight: '0.5rem', fontSize: '0.85rem'}} onClick={() => updateStatus(p.poolId, 'COMPLETED')}>Finish</button>
                      <button className="btn" style={{padding: '0.3rem 0.5rem', background: '#dc3545', fontSize: '0.85rem'}} onClick={() => updateStatus(p.poolId, 'CANCELLED')}>Cancel</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Route Matching Engine</h3>
        <h4>Available Requests</h4>
        <table>
          <thead><tr><th>Request ID</th><th>Pickup</th><th>Drop</th><th>Distance</th><th>Status</th></tr></thead>
          <tbody>
            {allRequests.map(r => (
              <tr key={r.requestId}><td>{r.requestId}</td><td>{r.pickupLocation}</td><td>{r.dropLocation}</td><td>{r.routeDistance} km</td><td><TripStatus status={r.status} /></td></tr>
            ))}
          </tbody>
        </table>
        <h4 style={{marginTop: '2rem'}}>Assign Rider</h4>
        <form onSubmit={matchRider}>
          <div className="form-group"><label>Pool ID</label><input type="number" onChange={e=>setJoinPoolId(e.target.value)} required /></div>
          <div className="form-group"><label>Request ID</label><input type="number" onChange={e=>setJoinReqId(e.target.value)} required /></div>
          <button type="submit" className="btn" style={{width: 'auto'}}>Execute Match</button>
        </form>
      </div>
    </div>
  );
}
export default DriverDashboard;
