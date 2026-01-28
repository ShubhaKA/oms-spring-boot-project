package com.oms.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.oms.enums.OrderStatus;
import com.oms.model.*;
import com.oms.repository.OrderRepository;
import com.oms.repository.PaymentRepository;

import java.time.LocalDateTime;

@Service
public class PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private OrderRepository orderRepository;

    // ✅ ONLINE PAYMENT (UPI / NETBANKING)
    public Payment makeOnlinePayment(Long orderId, PaymentMode mode) {

        Order order = orderRepository.findById(orderId).orElse(null);
        if (order == null) return null;

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setAmount(order.getTotalPrice());
        payment.setPaymentMode(mode);
        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setPaymentDate(LocalDateTime.now());

        order.setStatus(OrderStatus.CONFIRMED);
        orderRepository.save(order);

        return paymentRepository.save(payment);
    }

    // ✅ OFFLINE PAYMENT (COD) → initially PENDING
    public Payment makeOfflinePayment(Long orderId) {

        Order order = orderRepository.findById(orderId).orElse(null);
        if (order == null) return null;

        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setAmount(order.getTotalPrice());
        payment.setPaymentMode(PaymentMode.COD);
        payment.setStatus(PaymentStatus.PENDING);
        payment.setPaymentDate(LocalDateTime.now());

        return paymentRepository.save(payment);
    }

    // ✅ MARK COD PAYMENT AS SUCCESS (After delivery)
    public Payment markCodPaymentSuccess(Long orderId) {

        System.out.println("Marking COD success for orderId = " + orderId);

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseGet(() -> {
                    // Create payment if not exists (COD case)
                    Payment p = new Payment();
                    p.setOrder(order);
                    p.setPaymentMode(PaymentMode.COD);
                    p.setStatus(PaymentStatus.PENDING);
                    return p;
                });

        payment.setStatus(PaymentStatus.SUCCESS);

        return paymentRepository.save(payment);
    }
    
    // REFUND PAYMENT (ONLINE ORDERS ONLY)
    public void refundPayment(Order order) {
        // ✅ Just mark order payment as REFUNDED
        order.setPaymentStatus(PaymentStatus.REFUNDED);
        System.out.println("Refund processed for orderId: " + order.getId());
    }
}
