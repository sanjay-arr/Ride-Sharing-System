import React, { useState, useEffect, useCallback } from 'react';
import api from '../Api/api';

function Dashboard() {
  const role = localStorage.getItem('role');
  const userId = localStorage.getItem('userId');

  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [distance, setDistance] = useState('');
  const [myRequests, setMyRequests] = useState([]);

  const [poolName, setPoolName] = useState('');
  const [joinPoolId, setJoinPoolId] = useState('');
  const [joinReqId, setJoinReqId] = useState('');
  const [allRequests, setAllRequests] = useState([]);
  const [myPools, setMyPools] = useState([]);

  const fetchData = useCallback(async () => {
    try {
      if (role === 'RIDER') {
        const res = await api.get(`/rides/requests/${userId}`);
        setMyRequests(res.data);
      }
      if (role === 'DRIVER') {
        const res = await api.get('/rides/requests');
        setAllRequests(res.data);
        const poolsRes = await api.get(`/rides/pools/${userId}`);
        setMyPools(poolsRes.data);
      }
    } catch (e) {
      console.log('Error fetching data', e);
    }
  }, [role, userId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/login';
  };



  const requestRide = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/rides/request/${userId}`, { pickupLocation: pickup, dropLocation: drop, routeDistance: parseFloat(distance) });
      alert('Ride requested successfully!');
      fetchData();
    } catch (e) { alert('Error creating request'); }
  };

  const createPool = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/rides/pool/${userId}`, { poolName });
      alert('Pool Created!');
      fetchData();
    } catch (e) { alert('Error creating pool'); }
  };

  const matchRider = async (e) => {
    e.preventDefault();

    if (!myPools.some(p => p.poolId.toString() === joinPoolId.toString())) {
      alert(`STOP! You typed Pool ID: ${joinPoolId}.\n\nThis is WRONG because that pool doesn't exist!\n\nLook at your "My Pools" table. Your valid Pool IDs are: ${myPools.map(p => p.poolId).join(', ')}.\n\nPlease type one of those instead!`);
      return;
    }

    try {
      await api.post(`/rides/pool/${joinPoolId}/join/${joinReqId}?fareShare=55.0&distance=12.0`);
      alert('Matched successfully! Fare Splitting Applied.');
      fetchData();
    } catch (e) {
      alert(e.response?.data?.message || 'Error matching rider!');
    }
  };

  return (
    <div>
      <div className="flex-row" style={{ marginBottom: '2rem' }}>
        <h2>Welcome, {role}</h2>
        <button className="btn btn-secondary" style={{ width: 'auto', marginTop: 0 }} onClick={handleLogout}>Logout</button>
      </div>



      {role === 'RIDER' && (
        <>
          <div className="card">
            <h3>Request a Shared Ride</h3>
            <form onSubmit={requestRide}>
              <div className="form-group">
                <input type="text" placeholder="Pickup Location" onChange={e => setPickup(e.target.value)} required />
              </div>
              <div className="form-group">
                <input type="text" placeholder="Drop Location" onChange={e => setDrop(e.target.value)} required />
              </div>
              <div className="form-group">
                <input type="number" placeholder="Route Distance (KM)" onChange={e => setDistance(e.target.value)} required />
              </div>
              <button className="btn" type="submit">Submit Request</button>
            </form>
          </div>
          <div className="card">
            <h3>My Ride Requests (Track Status)</h3>
            <table>
              <thead>
                <tr><th>Request ID</th><th>Pickup</th><th>Drop</th><th>Status</th></tr>
              </thead>
              <tbody>
                {myRequests.map(r => (
                  <tr key={r.requestId}>
                    <td>{r.requestId}</td><td>{r.pickupLocation}</td><td>{r.dropLocation}</td>
                    <td><strong>{r.status}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {role === 'DRIVER' && (
        <>
          <div className="card">
            <h3>Manage Pool Formation</h3>
            <form onSubmit={createPool}>
              <div className="form-group">
                <input type="text" placeholder="Pool Name" onChange={e => setPoolName(e.target.value)} required />
              </div>
              <button className="btn" type="submit">Create Pool</button>
            </form>
            <br />
            <h4>My Pools</h4>
            <table>
              <thead>
                <tr><th>Pool ID</th><th>Pool Name</th><th>Status</th><th>Occupancy</th></tr>
              </thead>
              <tbody>
                {myPools.map(p => (
                  <tr key={p.poolId}>
                    <td>{p.poolId}</td><td>{p.poolName}</td><td>{p.tripStatus}</td><td>{p.occupancyCount || 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card">
            <h3>Route Matching Engine (Assign Rider)</h3>
            <p>Available Requests to Match:</p>
            <table>
              <thead>
                <tr><th>Request ID</th><th>Pickup</th><th>Drop</th><th>Status</th></tr>
              </thead>
              <tbody>
                {allRequests.filter(r => r.status === 'REQUESTED').map(r => (
                  <tr key={r.requestId}>
                    <td>{r.requestId}</td><td>{r.pickupLocation}</td><td>{r.dropLocation}</td><td>{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <br />
            <form onSubmit={matchRider}>
              <div className="form-group">
                <input type="number" placeholder="Enter Your Pool ID (from above)" onChange={e => setJoinPoolId(e.target.value)} required />
              </div>
              <div className="form-group">
                <input type="number" placeholder="Enter Request ID to Match" onChange={e => setJoinReqId(e.target.value)} required />
              </div>
              <button className="btn btn-secondary" type="submit">Execute Match & Split Fare</button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;
