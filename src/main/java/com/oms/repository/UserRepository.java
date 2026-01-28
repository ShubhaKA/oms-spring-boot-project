package com.oms.repository;

import java.util.Optional;


import org.springframework.data.jpa.repository.JpaRepository;

import com.oms.enums.Role;
import com.oms.model.User;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email); 
    
    Optional<User> findByRole(Role role);// ✅ ADD THIS
}
