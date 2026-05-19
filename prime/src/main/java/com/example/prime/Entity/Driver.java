package com.example.prime.Entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class Driver {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long driverId;
    
    private String licenseNumber;
    private String vehicleNumber;
    private String vehicleType;
    private Integer capacity;
    private String availabilityStatus; 
    
    @OneToOne
    @JoinColumn(name = "user_id")
    private User user;
}
