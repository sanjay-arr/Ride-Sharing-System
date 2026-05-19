package com.example.prime.Repository;
import com.example.prime.Entity.Rider;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RiderRepository extends JpaRepository<Rider, Long> {
    Rider findByUserUserId(Long userId);
}
