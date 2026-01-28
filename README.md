# 📦 Order Management System (OMS)

A full-stack Order Management System built using **Spring Boot, MySQL, and JavaScript** with role-based access for **Admin** and **Users**. The system manages the complete lifecycle of an order from placement to delivery, including shipment tracking and invoice generation.

---

## 📝 Project Description

The Order Management System (OMS) is a web application designed to manage products, users, orders, shipments, and invoices efficiently. It supports two roles: **Admin** and **User**, with proper role-based access control.

Users can browse products, add items to cart, place orders using **Online Payment or Cash on Delivery (COD)**, track shipment status, view and print invoices, cancel orders before shipment progresses, and return orders within a limited time after delivery. The system also supports **reusing the last delivery address** to improve checkout experience.

Admins can manage products, view all orders, update shipment status (Packed, Shipped, Out for Delivery, Delivered), view dashboards, and generate invoices automatically when an order is delivered.

---

## 👤 User Features

- User Registration & Login
- View Products
- Add to Cart
- Place Order (Online / COD)
- Reuse Last Delivery Address
- View Order History
- Track Shipment Status
- Cancel Order (before shipment progresses)
- Return Order (within time limit after delivery)
- View & Print Invoice

---

## 🛠️ Admin Features

- Admin Login
- Dashboard (Total Orders, Online Orders, COD Orders)
- Add / Update / Delete Products
- View All Orders
- Update Shipment Status
- Auto Invoice Generation on Delivery
- View & Print Invoices

---

## ⚙️ Technologies Used

- **Backend:** Java, Spring Boot, Spring Data JPA
- **Frontend:** HTML, CSS, JavaScript
- **Database:** MySQL
- **Build Tool:** Maven
- **Version Control:** Git & GitHub

---

## 🗂️ Modules

- User Management
- Product Management
- Cart & Checkout
- Order Management
- Shipment Tracking
- Invoice Generation
- Role-Based Access Control

---

## 🏗️ Project Architecture

- Controller Layer – Handles API requests
- Service Layer – Business logic
- Repository Layer – Database operations
- Model Layer – Entity classes

---

## 🧪 Business Rules Implemented

- Cancel allowed only before order reaches Out for Delivery
- Return allowed only within limited time after delivery
- Invoice generated automatically when order is delivered
- Stock is updated on order, cancel, and return

---

## 🚀 How to Run the Project

1. Clone the repository
2. Import into Eclipse / IntelliJ as Maven Project
3. Create MySQL database
4. Update `application.properties` with DB username & password
5. Run the Spring Boot application
6. Open browser and go to: