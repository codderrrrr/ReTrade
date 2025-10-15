CREATE DATABASE IF NOT EXISTS sda_project;
USE sda_project;

DELIMITER $$

-- =========================================================
-- USER
-- =========================================================
CREATE PROCEDURE create_user(
    IN p_name VARCHAR(100),
    IN p_email VARCHAR(100),
    IN p_passwordHash VARCHAR(255),
    IN p_balance DECIMAL(12,2),
    IN p_status ENUM('active','inactive','banned')
)
BEGIN
    INSERT INTO USER (name, email, passwordHash, balance, status)
    VALUES (p_name, p_email, p_passwordHash, p_balance, p_status);
END $$

CREATE PROCEDURE get_user_by_id(IN p_userId INT)
BEGIN
    SELECT * FROM USER WHERE userId = p_userId;
END $$

CREATE PROCEDURE update_user(
    IN p_userId INT,
    IN p_name VARCHAR(100),
    IN p_email VARCHAR(100),
    IN p_balance DECIMAL(12,2),
    IN p_status ENUM('active','inactive','banned')
)
BEGIN
    UPDATE USER 
    SET name = p_name, email = p_email, balance = p_balance, status = p_status
    WHERE userId = p_userId;
END $$

CREATE PROCEDURE delete_user(IN p_userId INT)
BEGIN
    DELETE FROM USER WHERE userId = p_userId;
END $$

CREATE PROCEDURE get_all_user()
BEGIN
    SELECT * FROM USER;
END $$


-- =========================================================
-- ADMIN
-- =========================================================
CREATE PROCEDURE create_admin(IN p_userId INT)
BEGIN
    INSERT INTO ADMIN (userId) VALUES (p_userId);
END $$

CREATE PROCEDURE get_admin_by_id(IN p_adminId INT)
BEGIN
    SELECT * FROM ADMIN WHERE adminId = p_adminId;
END $$

CREATE PROCEDURE update_admin(IN p_adminId INT, IN p_userId INT)
BEGIN
    UPDATE ADMIN SET userId = p_userId WHERE adminId = p_adminId;
END $$

CREATE PROCEDURE delete_admin(IN p_adminId INT)
BEGIN
    DELETE FROM ADMIN WHERE adminId = p_adminId;
END $$

CREATE PROCEDURE get_all_admin()
BEGIN
    SELECT * FROM ADMIN;
END $$


-- =========================================================
-- REAL_ESTATE_AGENT
-- =========================================================
CREATE PROCEDURE create_real_estate_agent(IN p_agencyName VARCHAR(150), IN p_adminId INT)
BEGIN
    INSERT INTO REAL_ESTATE_AGENT (agencyName, adminId)
    VALUES (p_agencyName, p_adminId);
END $$

CREATE PROCEDURE get_real_estate_agent_by_id(IN p_agentId INT)
BEGIN
    SELECT * FROM REAL_ESTATE_AGENT WHERE agentId = p_agentId;
END $$

CREATE PROCEDURE update_real_estate_agent(IN p_agentId INT, IN p_agencyName VARCHAR(150), IN p_adminId INT)
BEGIN
    UPDATE REAL_ESTATE_AGENT 
    SET agencyName = p_agencyName, adminId = p_adminId
    WHERE agentId = p_agentId;
END $$

CREATE PROCEDURE delete_real_estate_agent(IN p_agentId INT)
BEGIN
    DELETE FROM REAL_ESTATE_AGENT WHERE agentId = p_agentId;
END $$

CREATE PROCEDURE get_all_real_estate_agent()
BEGIN
    SELECT * FROM REAL_ESTATE_AGENT;
END $$


-- =========================================================
-- PROPERTY
-- =========================================================
CREATE PROCEDURE create_property(
    IN p_address VARCHAR(255),
    IN p_evaluation DECIMAL(15,2),
    IN p_description TEXT,
    IN p_status ENUM('available','sold','rented','pending'),
    IN p_agentId INT
)
BEGIN
    INSERT INTO PROPERTY (address, evaluation, description, status, agentId)
    VALUES (p_address, p_evaluation, p_description, p_status, p_agentId);
END $$

CREATE PROCEDURE get_property_by_id(IN p_propertyId INT)
BEGIN
    SELECT * FROM PROPERTY WHERE propertyId = p_propertyId;
END $$

CREATE PROCEDURE update_property(
    IN p_propertyId INT,
    IN p_address VARCHAR(255),
    IN p_evaluation DECIMAL(15,2),
    IN p_description TEXT,
    IN p_status ENUM('available','sold','rented','pending'),
    IN p_agentId INT
)
BEGIN
    UPDATE PROPERTY
    SET address = p_address, evaluation = p_evaluation, description = p_description, status = p_status, agentId = p_agentId
    WHERE propertyId = p_propertyId;
END $$

CREATE PROCEDURE delete_property(IN p_propertyId INT)
BEGIN
    DELETE FROM PROPERTY WHERE propertyId = p_propertyId;
END $$

CREATE PROCEDURE get_all_property()
BEGIN
    SELECT * FROM PROPERTY;
END $$


-- =========================================================
-- TOKEN
-- =========================================================
CREATE PROCEDURE create_token(IN p_propertyId INT, IN p_ownerId INT, IN p_quantity INT, IN p_price DECIMAL(15,2))
BEGIN
    INSERT INTO TOKEN (propertyId, ownerId, quantity, price)
    VALUES (p_propertyId, p_ownerId, p_quantity, p_price);
END $$

CREATE PROCEDURE get_token_by_id(IN p_tokenId INT)
BEGIN
    SELECT * FROM TOKEN WHERE tokenId = p_tokenId;
END $$

CREATE PROCEDURE update_token(IN p_tokenId INT, IN p_quantity INT, IN p_price DECIMAL(15,2))
BEGIN
    UPDATE TOKEN 
    SET quantity = p_quantity, price = p_price
    WHERE tokenId = p_tokenId;
END $$

CREATE PROCEDURE delete_token(IN p_tokenId INT)
BEGIN
    DELETE FROM TOKEN WHERE tokenId = p_tokenId;
END $$

CREATE PROCEDURE get_all_token()
BEGIN
    SELECT * FROM TOKEN;
END $$


-- =========================================================
-- STOP_AND_LOSS_ORDER
-- =========================================================
CREATE PROCEDURE create_stop_and_loss_order(IN p_userId INT, IN p_tokenId INT, IN p_thresholdPrice DECIMAL(15,2), IN p_status ENUM('active','triggered','cancelled'))
BEGIN
    INSERT INTO STOP_AND_LOSS_ORDER (userId, tokenId, thresholdPrice, status)
    VALUES (p_userId, p_tokenId, p_thresholdPrice, p_status);
END $$

CREATE PROCEDURE get_stop_and_loss_order_by_id(IN p_orderId INT)
BEGIN
    SELECT * FROM STOP_AND_LOSS_ORDER WHERE orderId = p_orderId;
END $$

CREATE PROCEDURE update_stop_and_loss_order(IN p_orderId INT, IN p_thresholdPrice DECIMAL(15,2), IN p_status ENUM('active','triggered','cancelled'))
BEGIN
    UPDATE STOP_AND_LOSS_ORDER 
    SET thresholdPrice = p_thresholdPrice, status = p_status
    WHERE orderId = p_orderId;
END $$

CREATE PROCEDURE delete_stop_and_loss_order(IN p_orderId INT)
BEGIN
    DELETE FROM STOP_AND_LOSS_ORDER WHERE orderId = p_orderId;
END $$

CREATE PROCEDURE get_all_stop_and_loss_order()
BEGIN
    SELECT * FROM STOP_AND_LOSS_ORDER;
END $$


-- =========================================================
-- MARKET_DATA
-- =========================================================
CREATE PROCEDURE create_market_data(IN p_propertyId INT, IN p_volume DECIMAL(15,2), IN p_status ENUM('open','closed','paused'))
BEGIN
    INSERT INTO MARKET_DATA (propertyId, volume, status)
    VALUES (p_propertyId, p_volume, p_status);
END $$

CREATE PROCEDURE get_market_data_by_id(IN p_marketId INT)
BEGIN
    SELECT * FROM MARKET_DATA WHERE marketId = p_marketId;
END $$

CREATE PROCEDURE update_market_data(IN p_marketId INT, IN p_volume DECIMAL(15,2), IN p_status ENUM('open','closed','paused'))
BEGIN
    UPDATE MARKET_DATA 
    SET volume = p_volume, status = p_status
    WHERE marketId = p_marketId;
END $$

CREATE PROCEDURE delete_market_data(IN p_marketId INT)
BEGIN
    DELETE FROM MARKET_DATA WHERE marketId = p_marketId;
END $$

CREATE PROCEDURE get_all_market_data()
BEGIN
    SELECT * FROM MARKET_DATA;
END $$


-- =========================================================
-- TRANSACTION
-- =========================================================
CREATE PROCEDURE create_transaction(IN p_userId INT, IN p_type ENUM('buy','sell','deposit','withdrawal'), IN p_amount DECIMAL(15,2), IN p_status ENUM('pending','completed','failed'))
BEGIN
    INSERT INTO TRANSACTION (userId, type, amount, status)
    VALUES (p_userId, p_type, p_amount, p_status);
END $$

CREATE PROCEDURE get_transaction_by_id(IN p_transactionId INT)
BEGIN
    SELECT * FROM TRANSACTION WHERE transactionId = p_transactionId;
END $$

CREATE PROCEDURE update_transaction(IN p_transactionId INT, IN p_amount DECIMAL(15,2), IN p_status ENUM('pending','completed','failed'))
BEGIN
    UPDATE TRANSACTION
    SET amount = p_amount, status = p_status
    WHERE transactionId = p_transactionId;
END $$

CREATE PROCEDURE delete_transaction(IN p_transactionId INT)
BEGIN
    DELETE FROM TRANSACTION WHERE transactionId = p_transactionId;
END $$

CREATE PROCEDURE get_all_transaction()
BEGIN
    SELECT * FROM TRANSACTION;
END $$


-- =========================================================
-- PAYMENT_GATEWAY
-- =========================================================
CREATE PROCEDURE create_payment_gateway(IN p_provider VARCHAR(100), IN p_status ENUM('active','inactive'))
BEGIN
    INSERT INTO PAYMENT_GATEWAY (provider, status)
    VALUES (p_provider, p_status);
END $$

CREATE PROCEDURE get_payment_gateway_by_id(IN p_gatewayId INT)
BEGIN
    SELECT * FROM PAYMENT_GATEWAY WHERE gatewayId = p_gatewayId;
END $$

CREATE PROCEDURE update_payment_gateway(IN p_gatewayId INT, IN p_provider VARCHAR(100), IN p_status ENUM('active','inactive'))
BEGIN
    UPDATE PAYMENT_GATEWAY 
    SET provider = p_provider, status = p_status
    WHERE gatewayId = p_gatewayId;
END $$

CREATE PROCEDURE delete_payment_gateway(IN p_gatewayId INT)
BEGIN
    DELETE FROM PAYMENT_GATEWAY WHERE gatewayId = p_gatewayId;
END $$

CREATE PROCEDURE get_all_payment_gateway()
BEGIN
    SELECT * FROM PAYMENT_GATEWAY;
END $$


-- =========================================================
-- NOTIFICATION
-- =========================================================
CREATE PROCEDURE create_notification(IN p_userId INT, IN p_message TEXT, IN p_type ENUM('transaction','market','order','system'), IN p_status ENUM('sent','delivered','seen'))
BEGIN
    INSERT INTO NOTIFICATION (userId, message, type, status)
    VALUES (p_userId, p_message, p_type, p_status);
END $$

CREATE PROCEDURE get_notification_by_id(IN p_notificationId INT)
BEGIN
    SELECT * FROM NOTIFICATION WHERE notificationId = p_notificationId;
END $$

CREATE PROCEDURE update_notification(IN p_notificationId INT, IN p_status ENUM('sent','delivered','seen'))
BEGIN
    UPDATE NOTIFICATION 
    SET status = p_status
    WHERE notificationId = p_notificationId;
END $$

CREATE PROCEDURE delete_notification(IN p_notificationId INT)
BEGIN
    DELETE FROM NOTIFICATION WHERE notificationId = p_notificationId;
END $$

CREATE PROCEDURE get_all_notification()
BEGIN
    SELECT * FROM NOTIFICATION;
END $$

