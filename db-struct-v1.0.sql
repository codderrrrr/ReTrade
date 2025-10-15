CREATE DATABASE IF NOT EXISTS sda_project;
USE sda_project;

-- USER
CREATE TABLE USER (

    userId INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    passwordHash VARCHAR(255) NOT NULL,
    balance DECIMAL(12,2) DEFAULT 0.00,
    status ENUM('active', 'inactive', 'banned') DEFAULT 'active'
);

-- ADMIN
CREATE TABLE ADMIN (
    adminId INT AUTO_INCREMENT PRIMARY KEY,
    userId INT UNIQUE,
    FOREIGN KEY (userId) REFERENCES USER(userId)
);

-- REAL ESTATE AGENT
CREATE TABLE REAL_ESTATE_AGENT (
    agentId INT AUTO_INCREMENT PRIMARY KEY,
    agencyName VARCHAR(150) NOT NULL,
    adminId INT,
    FOREIGN KEY (adminId) REFERENCES ADMIN(adminId)
);

-- PROPERTY
CREATE TABLE PROPERTY (
    propertyId INT AUTO_INCREMENT PRIMARY KEY,
    address VARCHAR(255) NOT NULL,
    evaluation DECIMAL(15,2) NOT NULL,
    description TEXT,
    status ENUM('available', 'sold', 'rented', 'pending') DEFAULT 'available',
    agentId INT,
    FOREIGN KEY (agentId) REFERENCES REAL_ESTATE_AGENT(agentId)
);

-- TOKEN
CREATE TABLE TOKEN (
    tokenId INT AUTO_INCREMENT PRIMARY KEY,
    propertyId INT NOT NULL,
    ownerId INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(15,2) NOT NULL,
    FOREIGN KEY (propertyId) REFERENCES PROPERTY(propertyId),
    FOREIGN KEY (ownerId) REFERENCES USER(userId)
);

-- STOP AND LOSS ORDER
CREATE TABLE STOP_AND_LOSS_ORDER (
    orderId INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    tokenId INT NOT NULL,
    thresholdPrice DECIMAL(15,2) NOT NULL,
    status ENUM('active', 'triggered', 'cancelled') DEFAULT 'active',
    FOREIGN KEY (userId) REFERENCES USER(userId),
    FOREIGN KEY (tokenId) REFERENCES TOKEN(tokenId)
);

-- MARKET DATA
CREATE TABLE MARKET_DATA (
    marketId INT AUTO_INCREMENT PRIMARY KEY,
    propertyId INT NOT NULL,
    dateTime DATETIME DEFAULT CURRENT_TIMESTAMP,
    volume DECIMAL(15,2),
    status ENUM('open', 'closed', 'paused') DEFAULT 'open',
    FOREIGN KEY (propertyId) REFERENCES PROPERTY(propertyId)
);

-- TRANSACTION
CREATE TABLE TRANSACTION (
    transactionId INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    type ENUM('buy', 'sell', 'deposit', 'withdrawal') NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    dateTime DATETIME DEFAULT CURRENT_TIMESTAMP,
    status ENUM('pending', 'completed', 'failed') DEFAULT 'pending',
    FOREIGN KEY (userId) REFERENCES USER(userId)
);

-- PAYMENT GATEWAY
CREATE TABLE PAYMENT_GATEWAY (
    gatewayId INT AUTO_INCREMENT PRIMARY KEY,
    provider VARCHAR(100) NOT NULL,
    status ENUM('active', 'inactive') DEFAULT 'active'
);

-- NOTIFICATION
CREATE TABLE NOTIFICATION (
    notificationId INT AUTO_INCREMENT PRIMARY KEY,
    userId INT NOT NULL,
    message TEXT NOT NULL,
    type ENUM('transaction', 'market', 'order', 'system') DEFAULT 'system',
    dateTime DATETIME DEFAULT CURRENT_TIMESTAMP,
    status ENUM('sent', 'delivered', 'seen') DEFAULT 'sent',
    FOREIGN KEY (userId) REFERENCES USER(userId)
);

-- Relationships handled through foreign keys:
-- USER ↔ NOTIFICATION (1:N)
-- USER ↔ STOP_AND_LOSS_ORDER (1:N)
-- USER ↔ TRANSACTION (1:N)
-- USER ↔ TOKEN (1:N)
-- PROPERTY ↔ TOKEN (1:N)
-- PROPERTY ↔ MARKET_DATA (1:N)
-- ADMIN ↔ REAL_ESTATE_AGENT (1:N)
-- REAL_ESTATE_AGENT ↔ PROPERTY (1:N)
-- TRANSACTION ↔ PAYMENT_GATEWAY (N:1 handled in app logic)
