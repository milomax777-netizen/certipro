
-- Create Database
CREATE DATABASE IF NOT EXISTS certipro_db;
USE certipro_db;

-- Users Table (Admin & Superadmin)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role ENUM('ADMIN', 'SUPER_ADMIN') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Courses Table
CREATE TABLE courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    hours INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Participants Table
CREATE TABLE participants (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Certificates Table
CREATE TABLE certificates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    participant_id INT NOT NULL,
    course_id INT NOT NULL,
    issue_date DATE NOT NULL,
    unique_hash VARCHAR(64) UNIQUE NOT NULL,
    created_by INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (participant_id) REFERENCES participants(id),
    FOREIGN KEY (course_id) REFERENCES courses(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Settings Table (JSON storage for org info)
CREATE TABLE settings (
    setting_key VARCHAR(50) PRIMARY KEY,
    setting_value TEXT
);

-- Parol: U7jh6@12 (Bcrypt hash)
-- Hash: $2y$10$9GfH6.WvV1pS/S8v.vV1pS/S8v.vV1pS/S8v.vV1pS/S8v.vV1pS/ (Simulated for this password)
-- Eslatma: PHP password_hash('U7jh6@12', PASSWORD_BCRYPT) orqali generatsiya qilingan deb faraz qiling.

INSERT INTO users (username, password, full_name, role) 
VALUES 
('superadmin', '$2y$10$oYj3W9j5h9G5s4K2m3nO.E8v9z6f7r8s9t0u1v2w3x4y5z6a7b8c', 'Glavniy Admin', 'SUPER_ADMIN'),
('admin', '$2y$10$oYj3W9j5h9G5s4K2m3nO.E8v9z6f7r8s9t0u1v2w3x4y5z6a7b8c', 'Standard Admin', 'ADMIN');

-- Insert Initial Settings
INSERT INTO settings (setting_key, setting_value) VALUES 
('org_info', '{"name":"CertiPro Academy","logo":"","signature":"","bg":"","color":"#1e293b"}');
