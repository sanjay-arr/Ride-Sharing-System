package com.example.prime.Entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class Rider {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long riderId;
    
    private String preferredTime;
    
    @OneToOne
    @JoinColumn(name = "user_id")
    private User user;
}
