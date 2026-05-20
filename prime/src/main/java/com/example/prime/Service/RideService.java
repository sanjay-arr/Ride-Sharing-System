package com.example.prime.Service;

import com.example.prime.Entity.*;
import com.example.prime.Repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.ArrayList;
import java.util.Comparator;

@Service
public class RideService {

    @Autowired
    private RideRequestRepository rideRequestRepo;
    @Autowired
    private PoolRideRepository poolRideRepo;
    @Autowired
    private PoolMemberRepository poolMemberRepo;
    @Autowired
    private DriverRepository driverRepo;
    @Autowired
    private RiderRepository riderRepo;
    @Autowired
    private UserRepository userRepo;

    public RideRequest createRequest(RideRequest req, Long userId) {
        List<Rider> riders = riderRepo.findByUserUserId(userId);
        Rider rider = riders.isEmpty() ? null : riders.get(0);
        if (rider == null) {
            rider = new Rider();
            rider.setUser(userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found")));
            rider = riderRepo.save(rider);
        }

        List<RideRequest> existing = rideRequestRepo.findByRiderRiderId(rider.getRiderId());
        boolean hasDuplicate = existing.stream().anyMatch(r -> "REQUESTED".equals(r.getStatus()) &&
                r.getPickupLocation().equalsIgnoreCase(req.getPickupLocation()) &&
                r.getDropLocation().equalsIgnoreCase(req.getDropLocation()));
        if (hasDuplicate) {
            throw new RuntimeException("Duplicate Request: You already have an active request for this exact route.");
        }

        req.setRider(rider);
        req.setRequestTime(LocalDateTime.now());
        req.setStatus("REQUESTED");
        req.setAssignedFare(req.getRouteDistance() != null ? req.getRouteDistance() * 9.0 : 0.0);
        return rideRequestRepo.save(req);
    }

    public List<RideRequest> getRequestsByRider(Long userId) {
        List<Rider> riders = riderRepo.findByUserUserId(userId);
        if (riders.isEmpty())
            return java.util.Collections.emptyList();
        return rideRequestRepo.findByRiderRiderId(riders.get(0).getRiderId());
    }

    public List<RideRequest> getAllRequests() {
        return rideRequestRepo.findAll();
    }

    public List<PoolRide> getPoolsByDriver(Long userId) {
        List<Driver> drivers = driverRepo.findByUserUserId(userId);
        if (drivers.isEmpty())
            return java.util.Collections.emptyList();
        return poolRideRepo.findByDriverDriverId(drivers.get(0).getDriverId());
    }

    public PoolRide createPool(PoolRide poolRide, Long userId) {
        List<Driver> drivers = driverRepo.findByUserUserId(userId);
        Driver d = drivers.isEmpty() ? null : drivers.get(0);
        if (d == null) {
            d = new Driver();
            d.setUser(userRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found")));
            d.setCapacity(4);
            d.setAvailabilityStatus("AVAILABLE");
            d = driverRepo.save(d);
        }
        poolRide.setDriver(d);
        poolRide.setCreatedTime(LocalDateTime.now());
        poolRide.setTripStatus("ASSIGNED");
        poolRide.setTotalFare(0.0);
        poolRide.setOccupancyCount(0);
        return poolRideRepo.save(poolRide);
    }

    public PoolMember addMemberToPool(Long poolId, Long requestId, Double ignoredFareShare, Double ignoredDistance) {
        PoolRide pool = poolRideRepo.findById(poolId).orElseThrow(() -> new RuntimeException("Pool not found"));
        RideRequest req = rideRequestRepo.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        if ("MATCHED".equals(req.getStatus()) || "ASSIGNED".equals(req.getStatus())) {
            throw new RuntimeException("Constraint Failed: Duplicate ride assignment! Request already matched.");
        }

        int currentOccupancy = pool.getOccupancyCount() == null ? 0 : pool.getOccupancyCount();
        if (currentOccupancy >= pool.getDriver().getCapacity()) {
            throw new RuntimeException("Constraint Failed: Driver capacity exceeded!");
        }

        List<PoolMember> existingMembers = poolMemberRepo.findByPoolRidePoolId(poolId);
        double newReqDistance = req.getRouteDistance() != null ? req.getRouteDistance() : 0.0;

        PoolMember member = new PoolMember();
        member.setPoolRide(pool);
        member.setRideRequest(req);
        member.setJoinedTime(LocalDateTime.now());
        member.setDistanceTravelled(newReqDistance);
        member.setFareShare(newReqDistance * 9.0);
        member = poolMemberRepo.save(member);

        existingMembers.add(member);

        double totalFareSum = 0.0;
        String requestStatus = pool.getTripStatus();
        if (requestStatus == null || "ASSIGNED".equalsIgnoreCase(requestStatus) || "MATCHED".equalsIgnoreCase(requestStatus)) {
            requestStatus = "MATCHED";
        }
        for (PoolMember pm : existingMembers) {
            double d = pm.getDistanceTravelled() != null ? pm.getDistanceTravelled() : 0.0;
            double fare = d * 9.0;
            pm.setFareShare(fare);
            poolMemberRepo.save(pm);

            RideRequest r = pm.getRideRequest();
            r.setStatus(requestStatus);
            r.setAssignedFare(fare);
            rideRequestRepo.save(r);

            totalFareSum += fare;
        }

        pool.setOccupancyCount(currentOccupancy + 1);
        pool.setTotalFare(totalFareSum);
        pool.setTripStatus("MATCHED");
        poolRideRepo.save(pool);

        return member;
    }

    public PoolRide updatePoolStatus(Long poolId, String status) {
        PoolRide pool = poolRideRepo.findById(poolId).orElseThrow(() -> new RuntimeException("Pool not found"));
        pool.setTripStatus(status);
        poolRideRepo.save(pool);

        Driver driver = pool.getDriver();
        if (driver != null) {
            if ("ONGOING".equalsIgnoreCase(status)) {
                driver.setAvailabilityStatus("BUSY");
            } else if ("COMPLETED".equalsIgnoreCase(status) || "CANCELLED".equalsIgnoreCase(status)) {
                driver.setAvailabilityStatus("AVAILABLE");
            }
            driverRepo.save(driver);
        }

        List<PoolMember> members = poolMemberRepo.findByPoolRidePoolId(poolId);
        for (PoolMember member : members) {
            RideRequest req = member.getRideRequest();
            req.setStatus(status);
            rideRequestRepo.save(req);
        }
        return pool;
    }

    public PoolRide autoCreatePool(Long requestId) {
        RideRequest req = rideRequestRepo.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        if (!"REQUESTED".equals(req.getStatus())) {
            throw new RuntimeException("Request already processed or matched");
        }

        List<Driver> availableDrivers = driverRepo.findAll().stream()
                .filter(d -> "AVAILABLE".equalsIgnoreCase(d.getAvailabilityStatus()))
                .collect(java.util.stream.Collectors.toList());

        if (availableDrivers.isEmpty()) {
            throw new RuntimeException("No drivers available");
        }

        List<RideRequest> matches = rideRequestRepo.findAll().stream()
                .filter(r -> "REQUESTED".equals(r.getStatus()))
                .filter(r -> r.getDropLocation().equalsIgnoreCase(req.getDropLocation()) ||
                        r.getPickupLocation().equalsIgnoreCase(req.getPickupLocation()))
                .filter(r -> {
                    if (req.getRideTime() == null && r.getRideTime() == null)
                        return true;
                    if (req.getRideTime() != null && r.getRideTime() != null)
                        return req.getRideTime().equals(r.getRideTime());
                    return false;
                })
                .sorted((r1, r2) -> {
                    Double d1 = r1.getRouteDistance() != null ? r1.getRouteDistance() : 0.0;
                    Double d2 = r2.getRouteDistance() != null ? r2.getRouteDistance() : 0.0;
                    return d2.compareTo(d1);
                })
                .collect(java.util.stream.Collectors.toList());

        List<RideRequest> group = new ArrayList<>();
        group.add(req);
        for (RideRequest m : matches) {
            if (!m.getRequestId().equals(requestId)) {
                group.add(m);
            }
        }

        Driver assignedDriver = null;
        for (Driver d : availableDrivers) {
            if (d.getCapacity() >= group.size()) {
                assignedDriver = d;
                break;
            }
        }

        if (assignedDriver == null) {
            assignedDriver = availableDrivers.stream()
                    .max(Comparator.comparing(Driver::getCapacity))
                    .get();
            while (group.size() > assignedDriver.getCapacity()) {
                group.remove(group.size() - 1);
            }
        }

        double totalFareSum = 0.0;
        for (RideRequest r : group) {
            double distance = r.getRouteDistance() != null ? r.getRouteDistance() : 0.0;
            totalFareSum += distance * 9.0;
        }

        PoolRide pool = new PoolRide();
        pool.setDriver(assignedDriver);
        pool.setCreatedTime(LocalDateTime.now());
        pool.setTripStatus("MATCHED");
        pool.setOccupancyCount(group.size());
        pool.setTotalFare(totalFareSum);
        pool = poolRideRepo.save(pool);

        for (RideRequest r : group) {
            double distance = r.getRouteDistance() != null ? r.getRouteDistance() : 0.0;
            double fare = distance * 9.0;

            PoolMember member = new PoolMember();
            member.setPoolRide(pool);
            member.setRideRequest(r);
            member.setJoinedTime(LocalDateTime.now());
            member.setDistanceTravelled(distance);
            member.setFareShare(fare);
            poolMemberRepo.save(member);

            r.setStatus("MATCHED");
            r.setAssignedFare(fare);
            rideRequestRepo.save(r);
        }

        assignedDriver.setAvailabilityStatus("BUSY");
        driverRepo.save(assignedDriver);

        return pool;
    }
}
