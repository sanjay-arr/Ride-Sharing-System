package com.example.prime.Entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Data
public class PoolMember {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long memberId;
    
    private LocalDateTime joinedTime;
    private Double fareShare;
    private Double distanceTravelled;
    
    @ManyToOne
    @JoinColumn(name = "request_id")
    private RideRequest rideRequest;
    
    @ManyToOne
    @JoinColumn(name = "pool_id")
    private PoolRide poolRide;
}
