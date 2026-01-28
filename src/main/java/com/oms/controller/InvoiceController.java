package com.oms.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.oms.model.Invoice;
import com.oms.model.User;
import com.oms.repository.UserRepository;
import com.oms.service.InvoiceService;

@RestController
@RequestMapping("/api/admin/invoices")
@CrossOrigin
public class InvoiceController {

    @Autowired
    private InvoiceService invoiceService;

    @Autowired
    private UserRepository userRepository;

    // ✅ Generate Invoice (ADMIN ONLY - ROLE CHECKED)
    @PostMapping("/generate")
    public Invoice generateInvoice(
            @RequestParam Long userId,
            @RequestParam Long orderId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return invoiceService.generateInvoice(user, orderId);
    }

    // ✅ View Invoice (ADMIN ONLY - ROLE CHECKED)
    @GetMapping("/order/{orderId}")
    public Invoice getInvoice(
            @RequestParam Long userId,
            @PathVariable Long orderId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return invoiceService.getInvoiceForAdmin(user, orderId);
    }
}