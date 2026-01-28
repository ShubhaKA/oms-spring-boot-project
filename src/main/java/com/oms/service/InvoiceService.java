package com.oms.service;

import jakarta.transaction.Transactional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.oms.enums.OrderStatus;
import com.oms.model.*;
import com.oms.repository.InvoiceRepository;
import com.oms.repository.OrderRepository;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@Transactional
public class InvoiceService {

    @Autowired
    private InvoiceRepository invoiceRepository;

    @Autowired
    private OrderRepository orderRepository;

    // ✅ ADMIN ONLY – GENERATE INVOICE
    public Invoice generateInvoice(User currentUser, Long orderId) {

        // ✅ Role check
        if (!currentUser.getRole().name().equals("ADMIN")) {
            throw new RuntimeException("Access denied. Admin only.");
        }

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (order.getStatus() != OrderStatus.DELIVERED) {
            throw new RuntimeException("Invoice can be generated only after delivery");
        }

        return invoiceRepository.findByOrderId(orderId)
                .orElseGet(() -> {
                    Invoice invoice = new Invoice();
                    invoice.setInvoiceNumber("INV-" + UUID.randomUUID().toString().substring(0, 8));
                    invoice.setOrder(order);
                    invoice.setTotalAmount(order.getTotalPrice());
                    invoice.setPaymentMethod(order.getPaymentMethod());
                    invoice.setPaymentStatus(order.getPaymentStatus());
                    invoice.setOrderType(order.getOrderType());
                    invoice.setDeliveryAddress(order.getDeliveryAddress());
                    invoice.setInvoiceDate(LocalDateTime.now());
                    return invoiceRepository.save(invoice);
                });
    }

    // ✅ ADMIN ONLY – VIEW INVOICE
    public Invoice getInvoiceForAdmin(User currentUser, Long orderId) {

        // ✅ Role check
        if (!currentUser.getRole().name().equals("ADMIN")) {
            throw new RuntimeException("Access denied. Admin only.");
        }

        return invoiceRepository.findByOrderId(orderId)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));
    }
    
 // ✅ USER – VIEW OWN INVOICE ONLY
    public Invoice getInvoiceForUser(Long userId, Long orderId) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        // ✅ Check this order belongs to this user
        if (!order.getUser().getId().equals(userId)) {
            throw new RuntimeException("Access denied. This order does not belong to you.");
        }

        return invoiceRepository.findByOrderId(orderId)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));
    }
}
