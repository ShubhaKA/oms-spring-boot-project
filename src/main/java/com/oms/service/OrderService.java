package com.oms.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.oms.enums.OrderStatus;
import com.oms.enums.Role;
import com.oms.enums.ShipmentStatus;
import com.oms.model.*;
import com.oms.repository.InvoiceRepository;
import com.oms.repository.OrderRepository;
import com.oms.repository.ProductRepository;
import com.oms.repository.UserRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;
    
    @Autowired
    private InvoiceRepository invoiceRepository;
    
    @Autowired
    private InvoiceService invoiceService;


    // ✅ ONLINE ORDER
    public Order placeOnlineOrder(Long userId, Long productId, int quantity, String address) {

        System.out.println("Placing ONLINE order for userId: " + userId);
        
        User user = userRepository.findById(userId).orElse(null);
        Product product = productRepository.findById(productId).orElse(null);

        if (user == null || product == null) {
            throw new RuntimeException("User or Product not found");
        }

        if (quantity > product.getStock()) {
            throw new RuntimeException(
                    "Quantity exceeds available stock. Available stock: "
                            + product.getStock()
            );
        }

        Order order = new Order();
        order.setUser(user);
        order.setProduct(product);
        order.setQuantity(quantity);
        order.setDeliveryAddress(address);
        order.setTotalPrice(product.getPrice() * quantity);
        order.setStatus(OrderStatus.PLACED);
        order.setOrderType("ONLINE");
        order.setOrderDate(LocalDateTime.now());
        order.setPaymentMethod("UPI"); // or NETBANKING
        order.setPaymentStatus(PaymentStatus.SUCCESS);
        order.setShipmentStatus(ShipmentStatus.ORDER_PLACED);


        product.setStock(product.getStock() - quantity);
        productRepository.save(product);

        Order savedOrder = orderRepository.save(order);
        System.out.println("Order saved with ID: " + savedOrder.getId());

        return savedOrder;
    }

    // ✅ OFFLINE ORDER
    public Order placeOfflineOrder(Long userId, Long productId, int quantity, String address) {

        System.out.println("Placing OFFLINE order for userId: " + userId);

        User user = userRepository.findById(userId).orElse(null);
        Product product = productRepository.findById(productId).orElse(null);

        if (user == null || product == null) {
            throw new RuntimeException("User or Product not found");
        }

        if (quantity > product.getStock()) {
            throw new RuntimeException(
                    "Quantity exceeds available stock. Available stock: "
                            + product.getStock()
            );
        }

        Order order = new Order();
        order.setUser(user);
        order.setProduct(product);
        order.setQuantity(quantity);
        order.setDeliveryAddress(address);
        order.setTotalPrice(product.getPrice() * quantity);
        order.setStatus(OrderStatus.CONFIRMED);
        order.setOrderType("OFFLINE");
        order.setOrderDate(LocalDateTime.now());
        order.setPaymentMethod("COD");
        order.setPaymentStatus(PaymentStatus.PENDING);

        order.setStatus(OrderStatus.CONFIRMED);
        order.setShipmentStatus(ShipmentStatus.ORDER_PLACED);


        product.setStock(product.getStock() - quantity);
        productRepository.save(product);

        Order savedOrder = orderRepository.save(order);
        System.out.println("Order saved with ID: " + savedOrder.getId());

        return savedOrder;
    }

    public Order cancelOrder(Long orderId) {

        System.out.println("Cancelling orderId: " + orderId);

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        ShipmentStatus shipmentStatus = order.getShipmentStatus();

        // Treat NULL as ORDER_PLACED (for old DB data)
        if (shipmentStatus == null) {
            shipmentStatus = ShipmentStatus.ORDER_PLACED;
            order.setShipmentStatus(ShipmentStatus.ORDER_PLACED);
        }

        // ❌ Block cancel if shipment has started
        if (shipmentStatus == ShipmentStatus.SHIPPED ||
            shipmentStatus == ShipmentStatus.OUT_FOR_DELIVERY ||
            shipmentStatus == ShipmentStatus.DELIVERED) {

            throw new RuntimeException("Order already shipped, cannot cancel now");
        }

        // ✅ Restore stock
        Product product = order.getProduct();
        product.setStock(product.getStock() + order.getQuantity());
        productRepository.save(product);

        // ✅ Mark cancelled
        order.setStatus(OrderStatus.CANCELLED);

        return orderRepository.save(order);
    }

 // GET ORDER HISTORY (DEBUG)
    // ============================
    public List<Order> getOrdersByUser(Long userId) {

        System.out.println("Fetching orders for userId = " + userId);

        if (!userRepository.existsById(userId)) {
            System.out.println("❌ User does not exist");
            return List.of();
        }

        List<Order> orders = orderRepository.findByUser_Id(userId);

        System.out.println("Orders found = " + orders.size());

        return orders;
    }

    public Order updateOrderStatus(Long orderId, OrderStatus status) {
        System.out.println("Updating status for orderId: " + orderId);

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        order.setStatus(status);

        if ("OFFLINE".equalsIgnoreCase(order.getOrderType()) && status == OrderStatus.DELIVERED) {
            order.setPaymentStatus(PaymentStatus.SUCCESS);
        }

        Order savedOrder = orderRepository.save(order);

        if (status == OrderStatus.DELIVERED) {
            try {
            	User admin = userRepository.findByRole(Role.ADMIN)
            	        .orElseThrow(() -> new RuntimeException("Admin user not found"));
            	invoiceService.generateInvoice(admin, orderId);
            	
                System.out.println("Invoice auto-generated for orderId: " + orderId);
            } catch (Exception e) {
                System.out.println("Invoice generation failed: " + e.getMessage());
            }
        }

        return savedOrder;
    }
    
    public Order returnOrder(Long orderId) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        // ✅ Only delivered orders can be returned
        if (order.getStatus() != OrderStatus.DELIVERED) {
            throw new RuntimeException("Only delivered orders can be returned");
        }

        // ✅ Get invoice (which is created at delivery time)
        Invoice invoice = invoiceRepository.findByOrderId(orderId)
                .orElseThrow(() -> new RuntimeException("Invoice not found for this order"));

        LocalDateTime deliveredTime = invoice.getInvoiceDate();

        long minutes = java.time.Duration
                .between(deliveredTime, LocalDateTime.now())
                .toMinutes();

        if (minutes > 2) {
            throw new RuntimeException("Return time expired. You can return only within 2 minutes of delivery.");
        }

        // ✅ Restore stock
        Product product = order.getProduct();
        product.setStock(product.getStock() + order.getQuantity());
        productRepository.save(product);

        // ✅ Refund only for ONLINE
        if ("ONLINE".equalsIgnoreCase(order.getOrderType())) {
            order.setPaymentStatus(PaymentStatus.REFUNDED);
        }

        // ✅ Update status
        order.setStatus(OrderStatus.RETURNED);

        return orderRepository.save(order);
    }
    
    public Order updateShipmentStatus(Long orderId, ShipmentStatus status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        // 1️⃣ Update shipment status
        order.setShipmentStatus(status);

        // 2️⃣ Sync OrderStatus with ShipmentStatus
        switch (status) {
            case ORDER_PLACED:
                order.setStatus(OrderStatus.PLACED);
                break;

            case PACKED:
                order.setStatus(OrderStatus.PACKED);
                break;

            case SHIPPED:
                order.setStatus(OrderStatus.SHIPPED);
                break;

            case OUT_FOR_DELIVERY:
                order.setStatus(OrderStatus.OUT_FOR_DELIVERY);
                break;

            case DELIVERED:
                order.setStatus(OrderStatus.DELIVERED);

                // COD payment collection
                if ("OFFLINE".equalsIgnoreCase(order.getOrderType())) {
                    order.setPaymentStatus(PaymentStatus.SUCCESS);
                }
                
                User admin = userRepository.findByRole(Role.ADMIN)
                        .orElseThrow(() -> new RuntimeException("Admin not found"));
                // Generate invoice
                invoiceService.generateInvoice(admin, orderId); // or role-based admin
                break;
        }

        return orderRepository.save(order);
    }
}
