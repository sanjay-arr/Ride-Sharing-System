package com.example.prime.Repository;
import com.example.prime.Entity.RideRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RideRequestRepository extends JpaRepository<RideRequest, Long> {
    List<RideRequest> findByRiderRiderId(Long riderId);
}
