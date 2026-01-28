package com.oms.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.oms.model.Order;


public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByUser_Id(Long userId);
    long countByOrderType(String orderType);
}
