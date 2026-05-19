import React from 'react';

function TripStatus({ status }) {
  const getBadgeClass = (status) => {
    switch (status?.toUpperCase()) {
      case 'REQUESTED': return 'badge-requested';
      case 'MATCHED': return 'badge-matched';
      case 'ONGOING': return 'badge-ongoing';
      case 'COMPLETED': return 'badge-completed';
      case 'CANCELLED': return 'badge-cancelled';
      case 'ASSIGNED': return 'badge-matched';
      default: return 'badge-requested';
    }
  };

  return <span className={`badge ${getBadgeClass(status)}`}>{status || 'UNKNOWN'}</span>;
}

export default TripStatus;
