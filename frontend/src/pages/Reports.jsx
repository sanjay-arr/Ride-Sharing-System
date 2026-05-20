import React, { useState, useEffect } from 'react';
import api from '../services/api';

function Reports() {
  const [profitableRides, setProfitableRides] = useState([]);
  const [occupancyData, setOccupancyData] = useState([]);
  const [allTrips, setAllTrips] = useState([]);
  const [userTrips, setUserTrips] = useState([]); 

  const role = (sessionStorage.getItem('role') || '').toUpperCase();
  const userId = sessionStorage.getItem('userId');

  useEffect(() => {
    const loadReports = async () => {
      try {
        if (role === 'DRIVER' || role === 'ADMIN') {
          const prof = await api.get('/reports/profitable');
          setProfitableRides(prof.data);
          const occ = await api.get('/reports/occupancy');
          setOccupancyData(occ.data);
          const trips = await api.get('/reports/trips');
          setAllTrips(trips.data);

          if (role === 'DRIVER') {
            const pools = await api.get(`/reports/driver/${userId}`);
            setUserTrips(pools.data);
          }
        }
      } catch (e) { console.error(e); }
    };
    loadReports();
  }, [role, userId]);


  const driverCompleted = userTrips.filter(t => t.tripStatus === 'COMPLETED');
  const driverActive = userTrips.filter(t => t.tripStatus === 'ASSIGNED' || t.tripStatus === 'ONGOING');
  const driverEarnings = driverCompleted.reduce((sum, p) => sum + (p.totalFare || 0), 0);
  const driverAvgOccupancy = driverCompleted.length ? (driverCompleted.reduce((sum, p) => sum + (p.occupancyCount || 0), 0) / driverCompleted.length).toFixed(1) : 0;

  const adminTotalRevenue = allTrips.filter(t => t.tripStatus === 'COMPLETED').reduce((sum, p) => sum + (p.totalFare || 0), 0);

  return (
    <div className="container">
      <h2>{role === 'DRIVER' ? 'Driver' : 'System'} Reports Dashboard</h2>

      {role === 'RIDER' && (
        <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
          <h3>Access Denied</h3>
          <p>Reports are not available for Riders.</p>
        </div>
      )}

      {role === 'DRIVER' && (
        <>
          <div className="card" style={{ marginBottom: '2rem', borderTop: '4px solid #1a73e8' }}>
            <h3 style={{ paddingTop: '1rem' }}>System-Wide Global Metrics</h3>
            <div style={{ display: 'flex', gap: '2rem', justifyContent: 'space-around', padding: '1rem', textAlign: 'center', marginBottom: '1rem' }}>
              <div><h3>Global Total Revenue</h3><p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#28a745' }}>Rs. {adminTotalRevenue.toFixed(2)}</p></div>
            </div>
            
            <h4 style={{ margin: '0 2rem 1rem' }}>Most Profitable Pooled Rides</h4>
            <table style={{ marginBottom: '2rem' }}>
              <thead><tr><th>Pool ID</th><th>Total Revenue (Rs.)</th></tr></thead>
              <tbody>
                {profitableRides.map((row, i) => <tr key={i}><td>{row[0]}</td><td>Rs. {row[1] != null ? Number(row[1]).toFixed(2) : '0.00'}</td></tr>)}
              </tbody>
            </table>

            <h4 style={{ margin: '0 2rem 1rem' }}>Average Occupancy Per Trip</h4>
            <table>
              <thead><tr><th>Pool ID</th><th>Avg Occupancy</th></tr></thead>
              <tbody>
                {occupancyData.map((row, i) => <tr key={i}><td>{row[0]}</td><td>{row[1] != null ? Number(row[1]).toFixed(1) : '0'} riders</td></tr>)}
              </tbody>
            </table>
          </div>

          <div className="card" style={{ marginTop: '2rem' }}>
            <h3 style={{ paddingTop: '1rem' }}>My Ride History</h3>
            <div style={{ display: 'flex', gap: '2rem', justifyContent: 'space-around', padding: '1rem', textAlign: 'center', marginBottom: '1rem' }}>
              <div><h4>Completed Trips</h4><p style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{driverCompleted.length}</p></div>
              <div><h4>Active Trips</h4><p style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>{driverActive.length}</p></div>
              <div><h4>Total Earnings</h4><p style={{ fontSize: '1.8rem', fontWeight: 'bold' }}>Rs. {driverEarnings.toFixed(2)}</p></div>
            </div>
            <table>
              <thead><tr><th>Pool ID</th><th>Name</th><th>Status</th><th>Total Fare</th><th>Occupancy</th></tr></thead>
              <tbody>
                {userTrips.length > 0 ? userTrips.map((ride) => (
                  <tr key={ride.poolId}>
                    <td>{ride.poolId}</td>
                    <td>{ride.poolName}</td>
                    <td>{ride.tripStatus}</td>
                    <td>Rs. {ride.totalFare != null ? Number(ride.totalFare).toFixed(2) : '0.00'}</td>
                    <td>{ride.occupancyCount || 0}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={5} style={{ textAlign: 'center' }}>No driver trips available yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {role === 'ADMIN' && (
        <div className="card" style={{ marginTop: '2rem' }}>
          <h3 style={{ paddingTop: '1rem' }}>System-Wide Global Metrics</h3>
          <div style={{ display: 'flex', gap: '2rem', justifyContent: 'space-around', padding: '1rem', textAlign: 'center', marginBottom: '1rem' }}>
            <div><h3>Global Total Revenue</h3><p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#28a745' }}>Rs. {adminTotalRevenue.toFixed(2)}</p></div>
          </div>
          
          <h4 style={{ margin: '0 2rem 1rem' }}>Most Profitable Pooled Rides</h4>
          <table style={{ marginBottom: '2rem' }}>
            <thead><tr><th>Pool ID</th><th>Total Revenue (Rs.)</th></tr></thead>
            <tbody>
              {profitableRides.map((row, i) => <tr key={i}><td>{row[0]}</td><td>Rs. {row[1] != null ? Number(row[1]).toFixed(2) : '0.00'}</td></tr>)}
            </tbody>
          </table>

          <h4 style={{ margin: '0 2rem 1rem' }}>Average Occupancy Per Trip</h4>
          <table>
            <thead><tr><th>Pool ID</th><th>Avg Occupancy</th></tr></thead>
            <tbody>
              {occupancyData.map((row, i) => <tr key={i}><td>{row[0]}</td><td>{row[1] != null ? Number(row[1]).toFixed(1) : '0'} riders</td></tr>)}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
export default Reports;
