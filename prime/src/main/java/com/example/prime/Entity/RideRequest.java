package com.example.prime.Entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Data
public class RideRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long requestId;
    
    private String pickupLocation;
    private String dropLocation;
    private LocalDateTime requestTime;
    private Double routeDistance;
    private String status;
    private Double assignedFare;
    private String rideTime;
    
    @ManyToOne
    @JoinColumn(name = "rider_id")
    private Rider rider;
}
