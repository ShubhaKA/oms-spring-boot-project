package com.oms.dto;

public class AdminDashboardDTO {

    private long totalOrders;
    private long onlineOrders;
    private long codOrders;
    private double totalRevenue;

    public AdminDashboardDTO(long totalOrders, long onlineOrders, long codOrders, double totalRevenue) {
        this.totalOrders = totalOrders;
        this.onlineOrders = onlineOrders;
        this.codOrders = codOrders;
        this.totalRevenue = totalRevenue;
    }

    public long getTotalOrders() {
        return totalOrders;
    }

    public long getOnlineOrders() {
        return onlineOrders;
    }

    public long getCodOrders() {
        return codOrders;
    }

    public double getTotalRevenue() {
        return totalRevenue;
    }
}
