-- 1. USERS TABLE
CREATE TABLE users (
    id CHAR(36) PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    transaction_pin_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL, -- 'INVESTOR', 'AGENT', 'ADMIN'
    status VARCHAR(20) DEFAULT 'PENDING', -- 'PENDING', 'ACTIVE', 'REJECTED', 'BANNED', 'DELETED'
    wallet_balance DECIMAL(15, 2) DEFAULT 0.00,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. PROPERTIES TABLE
CREATE TABLE properties (
    id CHAR(36) PRIMARY KEY,
    agent_id CHAR(36) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    address TEXT NOT NULL,
    
    -- New Property Details
    property_type VARCHAR(50) DEFAULT 'HOUSE', -- 'APARTMENT', 'HOUSE', 'COMMERCIAL', 'LAND'
    bedrooms INTEGER DEFAULT 0,
    bathrooms INTEGER DEFAULT 0,
    
    -- Financials
    total_valuation DECIMAL(15, 2) NOT NULL,
    total_shares INTEGER NOT NULL,
    price_per_share DECIMAL(15, 2) NOT NULL,
    available_shares INTEGER NOT NULL,
    
    -- Admin Financial Tracking
    accumulated_rent DECIMAL(15, 2) DEFAULT 0.00,
    total_damages DECIMAL(15, 2) DEFAULT 0.00,
    is_paid_out BOOLEAN DEFAULT FALSE, -- Ensures Agent is paid only once upon approval
    
    status VARCHAR(20) DEFAULT 'PENDING', -- 'PENDING', 'APPROVED', 'REJECTED', 'SOLD_OUT', 'DELISTED', 'CONSIDERATION'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (agent_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. USER_PORTFOLIOS TABLE
CREATE TABLE user_portfolios (
    id CHAR(36) PRIMARY KEY,
    user_id CHAR(36) NOT NULL,
    property_id CHAR(36) NOT NULL,
    share_count INTEGER NOT NULL DEFAULT 0,
    average_buy_price DECIMAL(15, 2) NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_property (user_id, property_id)
);

-- 4. ORDERS TABLE
CREATE TABLE orders (
    id CHAR(36) PRIMARY KEY,
    user_id CHAR(36) NOT NULL,
    property_id CHAR(36) NOT NULL,
    type VARCHAR(20) NOT NULL, -- 'MARKET_BUY', 'MARKET_SELL', 'STOP_LOSS'
    quantity INTEGER NOT NULL,
    target_price DECIMAL(15, 2), -- Required for STOP_LOSS
    status VARCHAR(20) DEFAULT 'OPEN', -- 'OPEN', 'FILLED', 'CANCELLED'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
);

-- 5. TRANSACTIONS TABLE
CREATE TABLE transactions (
    id CHAR(36) PRIMARY KEY,
    user_id CHAR(36) NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    type VARCHAR(30) NOT NULL, -- 'DEPOSIT', 'WITHDRAWAL', 'BUY', 'SELL', 'REFUND', 'PROFIT_DISTRIBUTION'
    description VARCHAR(255),
    reference_id CHAR(36), -- Stores PropertyID or OrderID
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 6. WITHDRAWAL_REQUESTS TABLE (Bank Withdrawals)
CREATE TABLE withdrawal_requests (
    id CHAR(36) PRIMARY KEY,
    user_id CHAR(36) NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    bank_details TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDING',
    admin_note TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 7. LISTING_APPEALS TABLE
CREATE TABLE listing_appeals (
    id CHAR(36) PRIMARY KEY,
    property_id CHAR(36) NOT NULL,
    agent_id CHAR(36) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDING',
    admin_response TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE,
    FOREIGN KEY (agent_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 8. SUPPORT_TICKETS TABLE
CREATE TABLE support_tickets (
    id CHAR(36) PRIMARY KEY,
    user_id CHAR(36) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_resolved BOOLEAN DEFAULT FALSE,
    admin_reply TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 9. NOTIFICATIONS TABLE
CREATE TABLE notifications (
    id CHAR(36) PRIMARY KEY,
    user_id CHAR(36) NOT NULL,
    title VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);