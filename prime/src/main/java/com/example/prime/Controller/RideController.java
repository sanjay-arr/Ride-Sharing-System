package com.example.prime.Controller;

import com.example.prime.Entity.*;
import com.example.prime.Service.RideService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/rides")
@CrossOrigin("*")
public class RideController {

    @Autowired
    private RideService rideService;
    
    @PostMapping("/request/{userId}")
    public RideRequest createRequest(@RequestBody RideRequest request, @PathVariable Long userId) {
        return rideService.createRequest(request, userId);
    }
    
    @GetMapping("/requests/{userId}")
    public List<RideRequest> getRiderRequests(@PathVariable Long userId) {
        return rideService.getRequestsByRider(userId);
    }
    
    @GetMapping("/requests")
    public List<RideRequest> getAllRequests() {
        return rideService.getAllRequests();
    }
    
    @GetMapping("/pools/{userId}")
    public List<PoolRide> getDriverPools(@PathVariable Long userId) {
        return rideService.getPoolsByDriver(userId);
    }
    
    @PostMapping("/pool/{userId}")
    public PoolRide createPool(@RequestBody PoolRide poolRide, @PathVariable Long userId) {
        return rideService.createPool(poolRide, userId);
    }
    
    @PostMapping("/pool/{poolId}/join/{requestId}")
    public PoolMember joinPool(@PathVariable Long poolId, 
                               @PathVariable Long requestId,
                               @RequestParam Double fareShare,
                               @RequestParam Double distance) {
        return rideService.addMemberToPool(poolId, requestId, fareShare, distance);
    }
    
    @PutMapping("/pool/{poolId}/status")
    public PoolRide updatePoolStatus(@PathVariable Long poolId, @RequestParam String status) {
        return rideService.updatePoolStatus(poolId, status);
    }

    @PostMapping("/auto-pool/{requestId}")
    public PoolRide autoCreatePool(@PathVariable Long requestId) {
        return rideService.autoCreatePool(requestId);
    }
}
