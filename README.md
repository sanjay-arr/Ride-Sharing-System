# Ride Sharing System

A full-stack Online Cab Pooling and Ride Sharing application built with Spring Boot, React, and MySQL. 

## Features
- **Role-Based Authentication:** Dedicated dashboards for Riders and Drivers.
- **Ride Matchmaking:** Drivers can dynamically create pool rides and assign pending ride requests.
- **Trip Tracking Engine:** Real-time visual tracking of trip status (Requested, Matched, Assigned, Ongoing, Completed, Cancelled).
- **Automated Fare Splitting:** System automatically calculates the split fare based on distance when a rider is matched to a pool.
- **SQL Analytics:** Built-in reporting dashboard to track the most profitable pooled rides and average occupancy.

## Tech Stack
- **Frontend:** React 19, Axios, CSS (Responsive Light Theme)
- **Backend:** Java 21, Spring Boot, Spring Security (JWT)
- **Database:** MySQL (Hibernate/JPA)

## Running Locally
1. Start the MySQL Database on port 3306 (Schema: `primedb`).
2. Run the Spring Boot backend (`PrimeApplication.java`).
3. Navigate to the `/frontend` directory and run `npm install` followed by `npm run dev`.
