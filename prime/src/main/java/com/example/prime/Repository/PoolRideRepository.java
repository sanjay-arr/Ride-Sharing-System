package com.example.prime.Repository;
import com.example.prime.Entity.PoolRide;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface PoolRideRepository extends JpaRepository<PoolRide, Long> {
    
    @Query("SELECT p.poolId, p.totalFare FROM PoolRide p ORDER BY p.totalFare DESC")
    List<Object[]> findMostProfitableRides();

    @Query("SELECT p.poolId, AVG(p.occupancyCount) FROM PoolRide p GROUP BY p.poolId")
    List<Object[]> findAverageOccupancy();

    List<PoolRide> findByDriverDriverId(Long driverId);
}
