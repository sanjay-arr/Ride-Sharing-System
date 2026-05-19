package com.example.prime.Controller;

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

    @GetMapping("/profitable")
    public List<Object[]> getMostProfitableRides() {
        return poolRideRepository.findMostProfitableRides();
    }

    @GetMapping("/occupancy")
    public List<Object[]> getAverageOccupancy() {
        return poolRideRepository.findAverageOccupancy();
    }
}
