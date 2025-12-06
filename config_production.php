<?php
/**
 * DATABASE CONFIGURATION - PRODUCTION READY
 * 
 * This file handles both local (XAMPP) and production (hosting) environments
 * 
 * FOR PRODUCTION:
 * 1. Change the credentials below
 * 2. Or set environment variables in your hosting control panel
 * 3. Never commit actual passwords to version control
 */

// Detect environment
$is_local = ($_SERVER['HTTP_HOST'] === 'localhost' || 
             $_SERVER['HTTP_HOST'] === '127.0.0.1' ||
             strpos($_SERVER['HTTP_HOST'], ':8080') !== false);

if ($is_local) {
    // ========================================
    // LOCAL DEVELOPMENT (XAMPP)
    // ========================================
    $host = "localhost";
    $user = "root";
    $pass = "";  // XAMPP default: empty password
    $db   = "attendence_system";
    
} else {
    // ========================================
    // PRODUCTION HOSTING
    // ========================================
    // Option 1: Using environment variables (RECOMMENDED)
    $host = $_ENV['DB_HOST'] ?? $_SERVER['DB_HOST'] ?? "localhost";
    $user = $_ENV['DB_USER'] ?? $_SERVER['DB_USER'] ?? "root";
    $pass = $_ENV['DB_PASS'] ?? $_SERVER['DB_PASS'] ?? "";
    $db   = $_ENV['DB_NAME'] ?? $_SERVER['DB_NAME'] ?? "attendence_system";
    
    // Option 2: Hard-coded (NOT RECOMMENDED - for testing only)
    // REPLACE THESE WITH YOUR ACTUAL HOSTING CREDENTIALS
    // $host = "your-hosting-server.com";
    // $user = "your_db_username";
    // $pass = "your_db_password";
    // $db   = "your_database_name";
}

// Create connection
$conn = new mysqli($host, $user, $pass, $db);

// Check connection
if ($conn->connect_error) {
    if ($is_local) {
        // Local: Show detailed error for debugging
        die("Database connection failed: " . $conn->connect_error);
    } else {
        // Production: Hide database details for security
        error_log("Database connection error: " . $conn->connect_error);
        die("Sorry, we're experiencing technical difficulties. Please try again later.");
    }
}

// Set charset to UTF-8
$conn->set_charset("utf8");

// Set timezone
date_default_timezone_set('UTC');

?>
