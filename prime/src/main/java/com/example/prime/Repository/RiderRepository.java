package com.example.prime.Repository;
import com.example.prime.Entity.Rider;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RiderRepository extends JpaRepository<Rider, Long> {
    List<Rider> findByUserUserId(Long userId);
}
