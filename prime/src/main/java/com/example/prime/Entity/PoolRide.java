package com.example.prime.Entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Data
public class PoolRide {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long poolId;
    
    private String poolName;
    private Double totalFare;
    private Integer occupancyCount;
    private String tripStatus;
    private LocalDateTime createdTime;
    
    @ManyToOne
    @JoinColumn(name = "driver_id")
    private Driver driver;
}
