package com.example.prime.Controller;

import com.example.prime.Entity.*;
import com.example.prime.Repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profiles")
@CrossOrigin("*")
public class ProfileController {

    @Autowired private DriverRepository driverRepo;
    @Autowired private RiderRepository riderRepo;
    @Autowired private UserRepository userRepo;
    
    @PostMapping("/driver/{userId}")
    public Driver registerDriver(@PathVariable Long userId, @RequestBody Driver driver) {
        User u = userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        driver.setUser(u);
        return driverRepo.save(driver);
    }
    
    @PostMapping("/rider/{userId}")
    public Rider registerRider(@PathVariable Long userId, @RequestBody Rider rider) {
        User u = userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        rider.setUser(u);
        return riderRepo.save(rider);
    }
}
