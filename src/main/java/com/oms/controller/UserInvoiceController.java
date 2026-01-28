package com.oms.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.oms.model.Invoice;
import com.oms.service.InvoiceService;

@RestController
@RequestMapping("/api/invoices")
@CrossOrigin
public class UserInvoiceController {

    @Autowired
    private InvoiceService invoiceService;

    // ✅ USER – View own invoice
    @GetMapping("/order/{orderId}")
    public Invoice getUserInvoice(
            @RequestParam Long userId,
            @PathVariable Long orderId) {

        return invoiceService.getInvoiceForUser(userId, orderId);
    }
    
}