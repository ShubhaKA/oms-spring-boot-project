package com.oms.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.oms.model.Product;
import com.oms.repository.ProductRepository;

import java.util.List;

@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    // ✅ ADD PRODUCT
    public Product addProduct(Product product) {
        return productRepository.save(product);
    }

    // ✅ GET ALL PRODUCTS
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    // ✅ GET PRODUCT BY ID
    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
    }

    // ✅ UPDATE PRODUCT
    public Product updateProduct(Long id, Product updatedProduct) {

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        product.setName(updatedProduct.getName());
        product.setPrice(updatedProduct.getPrice());
        product.setStock(updatedProduct.getStock());

        return productRepository.save(product);
    }

    
    // ❌ DELETE PRODUCT
    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }

    // 📉 LOW STOCK ALERT (NEW FEATURE)
    public List<Product> getLowStockProducts() {
        int threshold = 5;

        System.out.println("Fetching low stock products where stock <= " + threshold);

        List<Product> products =
                productRepository.findByStockLessThanEqual(threshold);

        System.out.println("Low stock product count: " + products.size());

        return products;
    }
}
