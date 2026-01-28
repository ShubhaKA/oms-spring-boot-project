package com.oms.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.oms.model.Order;
import com.oms.model.Payment;
import com.oms.model.PaymentStatus;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    @Query("SELECT SUM(p.amount) FROM Payment p WHERE p.status = :status")
    Double getTotalRevenue(PaymentStatus status);
    
    Optional<Payment> findByOrderId(Long orderId);
    
    Optional<Payment> findByOrder(Order order);
}
