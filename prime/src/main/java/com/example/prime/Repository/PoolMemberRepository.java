package com.example.prime.Repository;
import com.example.prime.Entity.PoolMember;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PoolMemberRepository extends JpaRepository<PoolMember, Long> {
    List<PoolMember> findByPoolRidePoolId(Long poolId);
}
