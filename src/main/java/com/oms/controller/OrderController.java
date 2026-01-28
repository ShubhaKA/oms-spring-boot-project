package com.oms.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.oms.enums.OrderStatus;
import com.oms.enums.ShipmentStatus;
import com.oms.model.Order;
import com.oms.service.OrderService;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin
public class OrderController {

    @Autowired
    private OrderService orderService;

    @PostMapping("/online")
    public ResponseEntity<?> onlineOrder(
            @RequestParam Long userId,
            @RequestParam Long productId,
            @RequestParam int quantity,
            @RequestParam String address)  {

        try {
            return ResponseEntity.ok(
                    orderService.placeOnlineOrder(userId, productId, quantity, address)
            );
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/offline")
    public ResponseEntity<?> offlineOrder(
            @RequestParam Long userId,
            @RequestParam Long productId,
            @RequestParam int quantity,
    		@RequestParam String address) {

        try {
            return ResponseEntity.ok(
            		orderService.placeOfflineOrder(userId, productId, quantity, address)         
            );
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // ❌ CANCEL ORDER
    @PutMapping("/cancel")
    public ResponseEntity<?> cancelOrder(@RequestParam Long orderId) {
        try {
            return ResponseEntity.ok(orderService.cancelOrder(orderId));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // 📦 ORDER HISTORY
    @GetMapping("/user/{userId}")
    public List<Order> getOrdersByUser(@PathVariable Long userId) {
        return orderService.getOrdersByUser(userId);
    }

    // 🚚 UPDATE STATUS
    @PutMapping("/status")
    public Order updateStatus(
            @RequestParam Long orderId,
            @RequestParam OrderStatus status) {
        return orderService.updateOrderStatus(orderId, status);
    }
    
 // ✅ RETURN ORDER
    @PutMapping("/return/{orderId}")
    public ResponseEntity<?> returnOrder(@PathVariable Long orderId) {
        try {
            return ResponseEntity.ok(orderService.returnOrder(orderId));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @PutMapping("/shipment-status")
    public Order updateShipmentStatus(
            @RequestParam Long orderId,
            @RequestParam ShipmentStatus status) {
        return orderService.updateShipmentStatus(orderId, status);
    }
}
