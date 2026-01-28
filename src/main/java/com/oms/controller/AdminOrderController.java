package com.oms.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.oms.model.Order;
import com.oms.repository.OrderRepository;

import java.util.List;

@RestController
@RequestMapping("/api/admin/orders")
@CrossOrigin
public class AdminOrderController {

    @Autowired
    private OrderRepository orderRepository;

    // ✅ ADMIN – Get ALL orders
    @GetMapping
    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }
}
