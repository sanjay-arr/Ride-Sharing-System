package com.example.prime.Service;

import com.example.prime.Entity.*;
import com.example.prime.Repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class RideService {

    @Autowired private RideRequestRepository rideRequestRepo;
    @Autowired private PoolRideRepository poolRideRepo;
    @Autowired private PoolMemberRepository poolMemberRepo;
    @Autowired private DriverRepository driverRepo;
    @Autowired private RiderRepository riderRepo;

    public RideRequest createRequest(RideRequest req, Long userId) {
        Rider rider = riderRepo.findByUserUserId(userId);
        if(rider == null) throw new RuntimeException("Rider not found");
        req.setRider(rider);
        req.setRequestTime(LocalDateTime.now());
        req.setStatus("REQUESTED");
        return rideRequestRepo.save(req);
    }

    public List<RideRequest> getRequestsByRider(Long userId) {
        Rider rider = riderRepo.findByUserUserId(userId);
        return rideRequestRepo.findByRiderRiderId(rider.getRiderId());
    }

    public List<RideRequest> getAllRequests() {
        return rideRequestRepo.findAll();
    }

    public List<PoolRide> getPoolsByDriver(Long userId) {
        Driver d = driverRepo.findByUserUserId(userId);
        if (d == null) return java.util.Collections.emptyList();
        return poolRideRepo.findByDriverDriverId(d.getDriverId());
    }

    public PoolRide createPool(PoolRide poolRide, Long userId) {
        Driver d = driverRepo.findByUserUserId(userId);
        if(d == null) throw new RuntimeException("Driver not found");
        poolRide.setDriver(d);
        poolRide.setCreatedTime(LocalDateTime.now());
        poolRide.setTripStatus("ASSIGNED");
        return poolRideRepo.save(poolRide);
    }

    public PoolMember addMemberToPool(Long poolId, Long requestId, Double fareShare, Double distance) {
        PoolRide pool = poolRideRepo.findById(poolId).orElseThrow(() -> new RuntimeException("Pool not found"));
        RideRequest req = rideRequestRepo.findById(requestId).orElseThrow(() -> new RuntimeException("Request not found"));
        
        if ("MATCHED".equals(req.getStatus())) {
            throw new RuntimeException("Constraint Failed: Duplicate ride assignment! Request already matched.");
        }
        
        int currentOccupancy = pool.getOccupancyCount() == null ? 0 : pool.getOccupancyCount();
        if (currentOccupancy >= pool.getDriver().getCapacity()) {
            throw new RuntimeException("Constraint Failed: Driver capacity exceeded!");
        }

        PoolMember member = new PoolMember();
        member.setPoolRide(pool);
        member.setRideRequest(req);
        member.setJoinedTime(LocalDateTime.now());
        member.setFareShare(fareShare);
        member.setDistanceTravelled(distance);
        
        req.setStatus("MATCHED");
        rideRequestRepo.save(req);
        
        pool.setOccupancyCount(currentOccupancy + 1);
        pool.setTotalFare((pool.getTotalFare() == null ? 0.0 : pool.getTotalFare()) + fareShare);
        poolRideRepo.save(pool);
        
        return poolMemberRepo.save(member);
    }

    public PoolRide updatePoolStatus(Long poolId, String status) {
        PoolRide pool = poolRideRepo.findById(poolId).orElseThrow(() -> new RuntimeException("Pool not found"));
        pool.setTripStatus(status);
        poolRideRepo.save(pool);
        
        List<PoolMember> members = poolMemberRepo.findByPoolRidePoolId(poolId);
        for(PoolMember member : members) {
            RideRequest req = member.getRideRequest();
            req.setStatus(status);
            rideRequestRepo.save(req);
        }
        return pool;
    }
}
