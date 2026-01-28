package com.oms.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.oms.dto.AdminDashboardDTO;
import com.oms.model.PaymentStatus;
import com.oms.repository.OrderRepository;
import com.oms.repository.PaymentRepository;

@Service
public class AdminDashboardService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    public AdminDashboardDTO getDashboardData() {

        long totalOrders = orderRepository.count();
        long onlineOrders = orderRepository.countByOrderType("ONLINE");
        long codOrders = orderRepository.countByOrderType("OFFLINE");

        Double revenue = paymentRepository.getTotalRevenue(PaymentStatus.SUCCESS);
        double totalRevenue = (revenue != null) ? revenue : 0.0;

        return new AdminDashboardDTO(
                totalOrders,
                onlineOrders,
                codOrders,
                totalRevenue
        );
    }
}
