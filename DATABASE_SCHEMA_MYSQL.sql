-- ============================================================================
-- GOLDEN AGES - MySQL Database Schema
-- Generated from Prisma Schema
-- Date: 2025-11-16
-- Description: Complete database schema for Golden Ages elderly care platform
-- ============================================================================

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS golden_ages;
USE golden_ages;

-- ============================================================================
-- TABLE: users
-- Description: Main user table for all system users (users, admins)
-- ============================================================================
CREATE TABLE users (
  id VARCHAR(36) NOT NULL PRIMARY KEY COMMENT 'UUID Primary Key',
  email VARCHAR(255) NOT NULL UNIQUE COMMENT 'Email address (unique)',
  password_hash VARCHAR(255) NOT NULL COMMENT 'Bcryptjs hashed password',
  name VARCHAR(255) COMMENT 'User full name',
  role VARCHAR(50) NOT NULL DEFAULT 'user' COMMENT 'Role: user, admin',
  phone VARCHAR(20) COMMENT 'Phone number',
  avatar_url VARCHAR(500) COMMENT 'URL to avatar image',
  preferences JSON COMMENT 'User preferences (mobility, allergies, emergency contact, etc)',
  address TEXT COMMENT 'User address',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Account creation timestamp',
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last update timestamp',
  is_active BOOLEAN NOT NULL DEFAULT true COMMENT 'Account active status',
  rejected_reason TEXT COMMENT 'Reason for rejection (if applicable)',
  accepted_at TIMESTAMP NULL COMMENT 'Approval timestamp',
  
  INDEX idx_email (email),
  INDEX idx_role (role),
  INDEX idx_is_active (is_active),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Users table for all user types';

-- ============================================================================
-- TABLE: services
-- Description: Available care services offered through the platform
-- ============================================================================
CREATE TABLE services (
  id VARCHAR(36) NOT NULL PRIMARY KEY COMMENT 'UUID Primary Key',
  title VARCHAR(255) NOT NULL COMMENT 'Service title',
  short_description VARCHAR(500) COMMENT 'Brief service description',
  long_description TEXT COMMENT 'Detailed service description',
  category VARCHAR(100) COMMENT 'Service category (consultation, helper, medical, etc)',
  duration_minutes INT COMMENT 'Standard duration in minutes',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Service creation timestamp',
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last update timestamp',
  
  INDEX idx_category (category),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Care services catalog';

-- ============================================================================
-- TABLE: packages
-- Description: Subscription packages with pricing and services
-- ============================================================================
CREATE TABLE packages (
  id VARCHAR(36) NOT NULL PRIMARY KEY COMMENT 'UUID Primary Key',
  title VARCHAR(255) NOT NULL COMMENT 'Package name',
  description TEXT COMMENT 'Package description',
  price_cents INT NOT NULL COMMENT 'Price in minor units (paise for INR)',
  currency VARCHAR(3) NOT NULL DEFAULT 'INR' COMMENT 'Currency code',
  duration_days INT NOT NULL COMMENT 'Package duration in days',
  includes JSON COMMENT 'Services included in package (service IDs and descriptions)',
  is_public BOOLEAN NOT NULL DEFAULT true COMMENT 'Public or private package',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Package creation timestamp',
  
  INDEX idx_is_public (is_public),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Care packages and subscriptions';

-- ============================================================================
-- TABLE: service_providers
-- Description: Third-party service providers/partners
-- ============================================================================
CREATE TABLE service_providers (
  id VARCHAR(36) NOT NULL PRIMARY KEY COMMENT 'UUID Primary Key',
  email VARCHAR(255) NOT NULL UNIQUE COMMENT 'Provider email (unique)',
  password_hash VARCHAR(255) NOT NULL COMMENT 'Bcryptjs hashed password',
  company_name VARCHAR(255) NOT NULL COMMENT 'Company/provider name',
  address TEXT COMMENT 'Business address',
  contact_numbers JSON COMMENT 'Array of contact phone numbers',
  is_active BOOLEAN NOT NULL DEFAULT false COMMENT 'Active status (requires admin approval)',
  rejected_reason TEXT COMMENT 'Rejection reason if applicable',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Registration timestamp',
  approved_at TIMESTAMP NULL COMMENT 'Admin approval timestamp',
  
  INDEX idx_email (email),
  INDEX idx_is_active (is_active),
  INDEX idx_created_at (created_at),
  INDEX idx_approved_at (approved_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Service provider accounts';

-- ============================================================================
-- TABLE: provider_services
-- Description: Junction table for provider-service relationships
-- ============================================================================
CREATE TABLE provider_services (
  id VARCHAR(36) NOT NULL PRIMARY KEY COMMENT 'UUID Primary Key',
  provider_id VARCHAR(36) NOT NULL COMMENT 'Service provider ID (FK)',
  service_id VARCHAR(36) NOT NULL COMMENT 'Service ID (FK)',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Assignment timestamp',
  
  UNIQUE KEY uk_provider_service (provider_id, service_id),
  FOREIGN KEY (provider_id) REFERENCES service_providers(id) ON DELETE CASCADE,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE,
  
  INDEX idx_provider_id (provider_id),
  INDEX idx_service_id (service_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Junction table for providers and services';

-- ============================================================================
-- TABLE: subscriptions
-- Description: User subscriptions to packages and services
-- ============================================================================
CREATE TABLE subscriptions (
  id VARCHAR(36) NOT NULL PRIMARY KEY COMMENT 'UUID Primary Key',
  user_id VARCHAR(36) COMMENT 'User ID (FK, nullable)',
  package_id VARCHAR(36) COMMENT 'Package ID (FK, nullable)',
  provider_id VARCHAR(36) COMMENT 'Service provider ID (FK, nullable)',
  service_id VARCHAR(36) COMMENT 'Service ID (FK, nullable)',
  start_date DATE NOT NULL COMMENT 'Subscription start date',
  end_date DATE NOT NULL COMMENT 'Subscription end date',
  status VARCHAR(50) NOT NULL DEFAULT 'pending' COMMENT 'Status: pending, active, cancelled, expired',
  auto_renew BOOLEAN NOT NULL DEFAULT false COMMENT 'Auto-renewal flag',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Creation timestamp',
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (package_id) REFERENCES packages(id),
  FOREIGN KEY (provider_id) REFERENCES service_providers(id) ON DELETE CASCADE,
  
  INDEX idx_user_id (user_id),
  INDEX idx_package_id (package_id),
  INDEX idx_provider_id (provider_id),
  INDEX idx_status (status),
  INDEX idx_start_date (start_date),
  INDEX idx_end_date (end_date),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='User subscriptions';

-- ============================================================================
-- TABLE: service_requests
-- Description: Service requests from users
-- ============================================================================
CREATE TABLE service_requests (
  id VARCHAR(36) NOT NULL PRIMARY KEY COMMENT 'UUID Primary Key',
  user_id VARCHAR(36) NOT NULL COMMENT 'User ID (FK)',
  service_id VARCHAR(36) NOT NULL COMMENT 'Service ID (FK)',
  date_requested DATETIME NOT NULL COMMENT 'Requested service date/time',
  status VARCHAR(50) NOT NULL DEFAULT 'requested' COMMENT 'Status: requested, in_progress, completed, cancelled',
  assigned_helper_id VARCHAR(36) COMMENT 'Assigned helper user ID (FK)',
  notes TEXT COMMENT 'Service request notes',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Creation timestamp',
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (service_id) REFERENCES services(id),
  FOREIGN KEY (assigned_helper_id) REFERENCES users(id),
  
  INDEX idx_user_id (user_id),
  INDEX idx_service_id (service_id),
  INDEX idx_assigned_helper_id (assigned_helper_id),
  INDEX idx_status (status),
  INDEX idx_date_requested (date_requested),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Service requests from users';

-- ============================================================================
-- TABLE: payments
-- Description: Payment records for subscriptions
-- ============================================================================
CREATE TABLE payments (
  id VARCHAR(36) NOT NULL PRIMARY KEY COMMENT 'UUID Primary Key',
  user_id VARCHAR(36) NOT NULL COMMENT 'User ID (FK)',
  subscription_id VARCHAR(36) COMMENT 'Subscription ID (FK)',
  amount_cents INT NOT NULL COMMENT 'Payment amount in minor units',
  currency VARCHAR(3) NOT NULL DEFAULT 'INR' COMMENT 'Currency code',
  payment_provider VARCHAR(50) NOT NULL COMMENT 'Payment provider (stripe, razorpay, etc)',
  provider_payment_id VARCHAR(255) COMMENT 'Payment ID from provider',
  status VARCHAR(50) NOT NULL DEFAULT 'initiated' COMMENT 'Status: initiated, succeeded, failed, refunded',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Payment timestamp',
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (subscription_id) REFERENCES subscriptions(id),
  
  INDEX idx_user_id (user_id),
  INDEX idx_subscription_id (subscription_id),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at),
  INDEX idx_provider_payment_id (provider_payment_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Payment records';

-- ============================================================================
-- TABLE: audit_logs
-- Description: Audit trail for system actions
-- ============================================================================
CREATE TABLE audit_logs (
  id VARCHAR(36) NOT NULL PRIMARY KEY COMMENT 'UUID Primary Key',
  actor_user_id VARCHAR(36) COMMENT 'User who performed the action (FK)',
  action VARCHAR(255) NOT NULL COMMENT 'Action performed',
  entity_type VARCHAR(100) NOT NULL COMMENT 'Entity type affected',
  entity_id VARCHAR(36) COMMENT 'ID of affected entity',
  metadata JSON COMMENT 'Additional action metadata',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Action timestamp',
  
  FOREIGN KEY (actor_user_id) REFERENCES users(id),
  
  INDEX idx_actor_user_id (actor_user_id),
  INDEX idx_action (action),
  INDEX idx_entity_type (entity_type),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Audit logs';

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- Compound indexes for common queries
ALTER TABLE subscriptions ADD INDEX idx_user_status (user_id, status);
ALTER TABLE subscriptions ADD INDEX idx_date_range (start_date, end_date);
ALTER TABLE service_requests ADD INDEX idx_user_status (user_id, status);
ALTER TABLE payments ADD INDEX idx_user_status (user_id, status);

-- ============================================================================
-- INITIAL DATA (Optional)
-- Uncomment to seed with default admin user and services
-- ============================================================================

-- INSERT INTO users (id, email, password_hash, name, role, is_active) VALUES
-- ('550e8400-e29b-41d4-a716-446655440000', 'admin@goldenages.com', '$2a$10$...', 'Admin User', 'admin', true);

-- INSERT INTO services (id, title, short_description, long_description, category, duration_minutes) VALUES
-- ('650e8400-e29b-41d4-a716-446655440001', 'Daily Health Consultation', 'Regular health check-ups and consultations', 'Daily consultations with qualified healthcare professionals...', 'consultation', 30),
-- ('650e8400-e29b-41d4-a716-446655440002', 'Daily Helper Service', 'Assistance with daily activities', 'Trained helpers assist with daily activities...', 'helper', 120),
-- ('650e8400-e29b-41d4-a716-446655440003', 'Medication Reminders', 'Never miss a medication', 'Timely reminders and assistance with medication management...', 'medical', 15),
-- ('650e8400-e29b-41d4-a716-446655440004', 'Emergency Support', '24/7 emergency assistance', 'Round-the-clock emergency support...', 'medical', NULL),
-- ('650e8400-e29b-41d4-a716-446655440005', 'Physiotherapy Sessions', 'Professional physiotherapy', 'Regular physiotherapy sessions...', 'medical', 60),
-- ('650e8400-e29b-41d4-a716-446655440006', 'Nutrition Planning', 'Personalized meal plans', 'Expert nutritionists create personalized meal plans...', 'consultation', 45);

-- ============================================================================
-- END OF SCHEMA
-- ============================================================================
