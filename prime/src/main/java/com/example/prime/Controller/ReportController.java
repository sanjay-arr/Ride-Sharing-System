package com.example.prime.Controller;

import com.example.prime.Entity.PoolRide;
import com.example.prime.Repository.PoolRideRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin("*")
public class ReportController {

    @Autowired
    private PoolRideRepository poolRideRepository;

    @Autowired
    private com.example.prime.Service.RideService rideService;



    @GetMapping("/driver/{userId}")
    public List<PoolRide> getDriverReports(@PathVariable Long userId) {
        return rideService.getPoolsByDriver(userId);
    }

    @GetMapping("/profitable")
    public List<Object[]> getMostProfitableRides() {
        return poolRideRepository.findMostProfitableRides();
    }

    @GetMapping("/occupancy")
    public List<Object[]> getAverageOccupancy() {
        return poolRideRepository.findAverageOccupancy();
    }

    @GetMapping("/trips")
    public List<PoolRide> getActiveAndCompletedTrips() {
        return poolRideRepository.findAll().stream()
            .filter(p -> "ONGOING".equals(p.getTripStatus()) || "COMPLETED".equals(p.getTripStatus()) || "ASSIGNED".equals(p.getTripStatus()))
            .collect(java.util.stream.Collectors.toList());
    }
}
