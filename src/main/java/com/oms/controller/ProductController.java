package com.oms.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.oms.model.Product;
import com.oms.service.ProductService;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@CrossOrigin
public class ProductController {

    @Autowired
    private ProductService productService;

    // Admin – Add product
    @PostMapping
    public Product addProduct(@RequestBody Product product) {
        return productService.addProduct(product);
    }

    // Customer/Admin – View all products
    @GetMapping
    public List<Product> getAllProducts() {
        return productService.getAllProducts();
    }

 // Admin – Update product
    @PutMapping("/{id}")
    public Product updateProduct(@PathVariable Long id, @RequestBody Product product) {
        return productService.updateProduct(id, product);
    }
    
    // Admin – Delete product
    @DeleteMapping("/{id}")
    public void deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
    }
    
    // LOW STOCK ALERT
    @GetMapping("/low-stock")
    public List<Product> getlowStockProducts() {
        return productService.getLowStockProducts();
    }
}
