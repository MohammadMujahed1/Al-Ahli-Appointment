-- =====================================================================
-- Database schema of the appointment system, for reading only.
-- Exported from MySQL after running the migrations in backend/migrations.
-- Do not run or edit this file: change the schema with a new migration and
-- run "npm run db:migrate" in the backend folder.
-- =====================================================================

CREATE TABLE `users` (
  `user_id` int unsigned NOT NULL AUTO_INCREMENT,
  `full_name` varchar(100) NOT NULL,
  `phone` varchar(10) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('PATIENT','RECEPTIONIST') NOT NULL DEFAULT 'PATIENT',
  `failed_logins` tinyint unsigned NOT NULL DEFAULT '0',
  `locked_until` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uq_users_phone` (`phone`),
  CONSTRAINT `chk_users_phone` CHECK (regexp_like(`phone`,'^05[0-9]{8}$'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `clinics` (
  `clinic_id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` varchar(500) DEFAULT NULL,
  `location` varchar(150) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`clinic_id`),
  UNIQUE KEY `uq_clinics_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `clinic_working_hours` (
  `hours_id` int unsigned NOT NULL AUTO_INCREMENT,
  `clinic_id` int unsigned NOT NULL,
  `day_of_week` tinyint unsigned NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  PRIMARY KEY (`hours_id`),
  UNIQUE KEY `uq_hours_clinic_day` (`clinic_id`,`day_of_week`),
  CONSTRAINT `clinic_working_hours_ibfk_1` FOREIGN KEY (`clinic_id`) REFERENCES `clinics` (`clinic_id`) ON DELETE CASCADE,
  CONSTRAINT `chk_hours_day` CHECK ((`day_of_week` between 0 and 6)),
  CONSTRAINT `chk_hours_range` CHECK ((`start_time` < `end_time`))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE `appointment_requests` (
  `request_id` int unsigned NOT NULL AUTO_INCREMENT,
  `request_number` varchar(15) DEFAULT NULL,
  `patient_id` int unsigned NOT NULL,
  `clinic_id` int unsigned NOT NULL,
  `preferred_date` date NOT NULL,
  `notes` varchar(300) DEFAULT NULL,
  `status` enum('PENDING','CONFIRMED','REJECTED','CANCELLED') NOT NULL DEFAULT 'PENDING',
  `appointment_time` time DEFAULT NULL,
  `staff_note` varchar(300) DEFAULT NULL,
  `rejection_reason` varchar(300) DEFAULT NULL,
  `reviewed_by` int unsigned DEFAULT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  `cancelled_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`request_id`),
  UNIQUE KEY `uq_requests_number` (`request_number`),
  KEY `reviewed_by` (`reviewed_by`),
  KEY `idx_requests_patient` (`patient_id`,`created_at`),
  KEY `idx_requests_status` (`status`,`created_at`),
  KEY `idx_requests_clinic_date` (`clinic_id`,`preferred_date`),
  CONSTRAINT `appointment_requests_ibfk_1` FOREIGN KEY (`patient_id`) REFERENCES `users` (`user_id`),
  CONSTRAINT `appointment_requests_ibfk_2` FOREIGN KEY (`clinic_id`) REFERENCES `clinics` (`clinic_id`),
  CONSTRAINT `appointment_requests_ibfk_3` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`user_id`),
  CONSTRAINT `chk_requests_confirmed` CHECK (((`status` <> 'CONFIRMED') or (`appointment_time` is not null))),
  CONSTRAINT `chk_requests_rejected` CHECK (((`status` <> 'REJECTED') or (`rejection_reason` is not null)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

