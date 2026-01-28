package com.oms.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.oms.model.Invoice;

import java.util.Optional;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {

    Optional<Invoice> findByOrderId(Long orderId);
}
