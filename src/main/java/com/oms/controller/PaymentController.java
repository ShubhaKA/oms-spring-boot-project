package com.oms.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.oms.model.Payment;
import com.oms.model.PaymentMode;
import com.oms.service.PaymentService;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    // ✅ ONLINE PAYMENT (UPI / NETBANKING)
    @PostMapping("/online")
    public Payment onlinePayment(
            @RequestParam Long orderId,
            @RequestParam PaymentMode mode) {

        return paymentService.makeOnlinePayment(orderId, mode);
    }

    // ✅ OFFLINE PAYMENT (COD) → PENDING
    @PostMapping("/offline")
    public Payment offlinePayment(@RequestParam Long orderId) {
        return paymentService.makeOfflinePayment(orderId);
    }

    // ✅ ADMIN: MARK COD PAYMENT AS SUCCESS
    @PutMapping("/cod/success/{orderId}")
    public ResponseEntity<Payment> markCodSuccess(@PathVariable Long orderId) {
        Payment payment = paymentService.markCodPaymentSuccess(orderId);
        return ResponseEntity.ok(payment);
    }

}
