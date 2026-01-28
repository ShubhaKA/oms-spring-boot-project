package com.oms.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.oms.enums.Role;
import com.oms.model.User;
import com.oms.repository.UserRepository;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    // Register user
    public User saveUser(User user) {
        // PASSWORD STORED AS-IS (NO ENCODING)
    	user.setRole(Role.CUSTOMER);
        return userRepository.save(user);
    }

    // Find user by email (for login)
    public User findByEmail(String email) {
        return userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("Invalid username or password"));
    }
}
