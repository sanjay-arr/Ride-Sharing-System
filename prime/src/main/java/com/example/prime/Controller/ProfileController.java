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
    public Driver registerDriver(@PathVariable Long userId, @RequestBody Driver newDetails) {
        User u = userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        java.util.List<Driver> drivers = driverRepo.findByUserUserId(userId);
        Driver driver = drivers.isEmpty() ? new Driver() : drivers.get(0);
        
        driver.setUser(u);
        if (newDetails.getVehicleNumber() != null) driver.setVehicleNumber(newDetails.getVehicleNumber());
        if (newDetails.getVehicleType() != null) driver.setVehicleType(newDetails.getVehicleType());
        if (newDetails.getCapacity() != null) driver.setCapacity(newDetails.getCapacity());
        if (newDetails.getLicenseNumber() != null) driver.setLicenseNumber(newDetails.getLicenseNumber());
        if (driver.getAvailabilityStatus() == null) driver.setAvailabilityStatus("AVAILABLE");
        
        return driverRepo.save(driver);
    }
    
    @PostMapping("/rider/{userId}")
    public Rider registerRider(@PathVariable Long userId, @RequestBody Rider newDetails) {
        User u = userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        java.util.List<Rider> riders = riderRepo.findByUserUserId(userId);
        Rider rider = riders.isEmpty() ? new Rider() : riders.get(0);
        
        rider.setUser(u);
        if (newDetails.getPreferredTime() != null) rider.setPreferredTime(newDetails.getPreferredTime());
        
        return riderRepo.save(rider);
    }
}
