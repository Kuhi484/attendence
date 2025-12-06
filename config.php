<?php
// CHANGE these values according to your phpMyAdmin / hosting
$host = "localhost";      // usually 'localhost'
$user = "root";           // XAMPP/WAMP default user is 'root'
$pass = "";               // XAMPP/WAMP default password is empty
$db   = "attendence_system";  // your database name

$conn = new mysqli($host, $user, $pass, $db);

// Check connection
if ($conn->connect_error) {
    die("Database connection failed: " . $conn->connect_error);
}
?>
