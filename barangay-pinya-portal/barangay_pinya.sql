CREATE DATABASE IF NOT EXISTS barangay_pinya_db;
USE barangay_pinya_db;

-- 1. Equipment & Facilities Inventory (With Live Status)
CREATE TABLE inventory_items (
    item_id INT AUTO_INCREMENT PRIMARY KEY,
    item_code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(120) NOT NULL,
    category ENUM('Facility', 'Equipment', 'Medical') NOT NULL,
    total_qty INT NOT NULL DEFAULT 1,
    available_qty INT NOT NULL DEFAULT 1,
    equipment_status ENUM('Available', 'In Use', 'Out of Stock', 'Maintenance') DEFAULT 'Available',
    description VARCHAR(255)
);

-- 2. Borrowing Appointments & Time Tracking (Admin-Restricted Details)
CREATE TABLE borrowing_appointments (
    booking_id INT AUTO_INCREMENT PRIMARY KEY,
    booking_code VARCHAR(30) UNIQUE NOT NULL,
    resident_name VARCHAR(150) NOT NULL,
    resident_purok ENUM('Purok 1', 'Purok 2', 'Purok 3') NOT NULL,
    resident_contact VARCHAR(30) NOT NULL,
    item_id INT NOT NULL,
    quantity_borrowed INT NOT NULL DEFAULT 1,
    purpose VARCHAR(255) NOT NULL,
    appointment_date DATE NOT NULL,          -- Chosen by Resident on website
    borrowed_at DATETIME NULL,               -- Set by Admin when approved at Brgy Hall
    due_return_at DATETIME NULL,             -- Set by Admin (Return deadline)
    returned_at DATETIME NULL,               -- Set by Admin when item comes back
    status ENUM('Pending Approval', 'Approved / Borrowed', 'Overdue', 'Returned', 'Rejected') DEFAULT 'Pending Approval',
    approved_by VARCHAR(150) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (item_id) REFERENCES inventory_items(item_id) ON DELETE CASCADE
);

-- 3. Dual Notifications (For both Admin and Resident)
CREATE TABLE notifications (
    notif_id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    recipient_role ENUM('admin', 'user') NOT NULL,
    recipient_name VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES borrowing_appointments(booking_id) ON DELETE CASCADE
);

-- Seed Initial Barangay Pinya Inventory
INSERT INTO inventory_items (item_code, name, category, total_qty, available_qty, equipment_status, description) VALUES
('FAC-01', 'Multi-Purpose Hall', 'Facility', 1, 1, 'Available', 'Main hall for meetings, assemblies, and events (Purok 1).'),
('FAC-02', 'Covered Court', 'Facility', 1, 1, 'Available', 'Community sports, outreach, and large gatherings.'),
('INV-01', 'Monoblock Chairs', 'Equipment', 100, 100, 'Available', 'Plastic chairs for community events and wakes.'),
('INV-02', 'Long Folding Tables', 'Equipment', 15, 15, 'Available', '6-foot folding tables for barangay and resident functions.'),
('INV-03', 'Portable Sound System & Mics', 'Equipment', 2, 2, 'Available', 'PA speaker set with wireless microphones.'),
('INV-04', 'Canopy / Folding Tents', 'Equipment', 4, 4, 'Available', 'Heavy-duty outdoor tents.'),
('INV-05', 'Wheelchair & Emergency Stretcher', 'Medical', 3, 3, 'Available', 'BDRRM-H medical mobility support units.');