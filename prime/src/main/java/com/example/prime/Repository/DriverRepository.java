package com.example.prime.Repository;
import com.example.prime.Entity.Driver;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DriverRepository extends JpaRepository<Driver, Long> {
    Driver findByUserUserId(Long userId);
}
