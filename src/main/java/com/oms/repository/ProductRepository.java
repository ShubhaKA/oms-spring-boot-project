package com.oms.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.oms.model.Product;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByStockLessThanEqual(int stock);
}
