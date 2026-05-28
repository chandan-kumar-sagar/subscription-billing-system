CREATE DATABASE IF NOT EXISTS subscription_billing;
USE subscription_billing;

CREATE TABLE IF NOT EXISTS Users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS Plans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  monthlyQuota INT NOT NULL,
  extraChargePerUnit DECIMAL(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS Subscriptions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL,
  planId INT NOT NULL,
  startDate DATE NOT NULL,
  isActive BOOLEAN DEFAULT TRUE,
  FOREIGN KEY (userId) REFERENCES Users(id),
  FOREIGN KEY (planId) REFERENCES Plans(id)
);

CREATE TABLE IF NOT EXISTS UsageRecords (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL,
  action VARCHAR(255) NOT NULL,
  usedUnits INT NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES Users(id)
);

-- Mock Data for testing
INSERT INTO Users (name) VALUES ('John Doe');
INSERT INTO Plans (name, monthlyQuota, extraChargePerUnit) VALUES ('Basic', 100, 1.50);
INSERT INTO Subscriptions (userId, planId, startDate, isActive) VALUES (1, 1, CURRENT_DATE(), TRUE);
