package com.example.prime.Repository;
import com.example.prime.Entity.Driver;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DriverRepository extends JpaRepository<Driver, Long> {
    List<Driver> findByUserUserId(Long userId);
}
