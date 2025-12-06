<?php
/**
 * DATABASE DIAGNOSTIC TOOL
 * Use this to test if your database connection is working
 * 
 * Access this file at: http://localhost/attendence/diagnostic.php
 */

// Enable error reporting
error_reporting(E_ALL);
ini_set('display_errors', 1);

echo "<!DOCTYPE html>
<html>
<head>
    <title>Database Diagnostic</title>
    <style>
        body { font-family: Arial; margin: 20px; }
        .success { color: green; font-weight: bold; }
        .error { color: red; font-weight: bold; }
        .warning { color: orange; font-weight: bold; }
        .box { border: 1px solid #ccc; padding: 15px; margin: 10px 0; }
        pre { background: #f0f0f0; padding: 10px; overflow-x: auto; }
    </style>
</head>
<body>
<h1>🔧 Database Diagnostic Tool</h1>
";

// Test 1: Database Connection
echo "<div class='box'>";
echo "<h2>Test 1: Database Connection</h2>";

require 'config.php';

if ($conn->connect_error) {
    echo "<p class='error'>❌ Connection Failed: " . $conn->connect_error . "</p>";
} else {
    echo "<p class='success'>✅ Connection Successful</p>";
    echo "<p>Host: " . $host . "</p>";
    echo "<p>Database: " . $db . "</p>";
    echo "<p>User: " . $user . "</p>";
}
echo "</div>";

// Test 2: Check if tables exist
echo "<div class='box'>";
echo "<h2>Test 2: Database Tables</h2>";

$tables = ['student', 'attendance'];
foreach ($tables as $table) {
    $result = $conn->query("SHOW TABLES LIKE '$table'");
    if ($result && $result->num_rows > 0) {
        echo "<p class='success'>✅ Table '$table' exists</p>";
    } else {
        echo "<p class='error'>❌ Table '$table' NOT FOUND</p>";
    }
}
echo "</div>";

// Test 3: Check data in tables
echo "<div class='box'>";
echo "<h2>Test 3: Data in Tables</h2>";

// Count students
$result = $conn->query("SELECT COUNT(*) as count FROM student");
$row = $result->fetch_assoc();
$student_count = $row['count'];
echo "<p>Students in database: <strong>" . $student_count . "</strong></p>";

// Count attendance
$result = $conn->query("SELECT COUNT(*) as count FROM attendance");
$row = $result->fetch_assoc();
$attendance_count = $row['count'];
echo "<p>Attendance records in database: <strong>" . $attendance_count . "</strong></p>";

if ($student_count > 0) {
    echo "<p class='success'>✅ Students found - data is being saved!</p>";
} else {
    echo "<p class='warning'>⚠️ No students found yet - add some students to see data</p>";
}
echo "</div>";

// Test 4: Show sample data
if ($student_count > 0) {
    echo "<div class='box'>";
    echo "<h2>Test 4: Sample Student Data</h2>";
    echo "<pre>";
    
    $result = $conn->query("SELECT * FROM student LIMIT 5");
    echo "Total: " . $student_count . " students\n\n";
    
    while ($row = $result->fetch_assoc()) {
        echo "ID: " . $row['id'] . "\n";
        echo "Name: " . $row['student_name'] . "\n";
        echo "Father: " . $row['father_name'] . "\n";
        echo "Phone: " . $row['phone'] . "\n";
        echo "Course: " . $row['course'] . "\n";
        echo "Semester: " . $row['semester'] . "\n";
        echo "---\n";
    }
    echo "</pre>";
    echo "</div>";
}

// Test 5: API Test
echo "<div class='box'>";
echo "<h2>Test 5: API Endpoints</h2>";
echo "<p>Test the API endpoints:</p>";
echo "<ul>";
echo "<li><a href='api_students.php?action=getAll' target='_blank'>GET /api_students.php?action=getAll</a></li>";
echo "<li><a href='api_attendance.php?action=getAll' target='_blank'>GET /api_attendance.php?action=getAll</a></li>";
echo "</ul>";
echo "<p>These should return JSON data. Check browser console for response.</p>";
echo "</div>";

// Test 6: Connection Check
echo "<div class='box'>";
echo "<h2>Test 6: PHP Info</h2>";
echo "<p>PHP Version: " . phpversion() . "</p>";
echo "<p>MySQL Version: " . $conn->server_info . "</p>";

// Check if mysqli is installed
if (extension_loaded('mysqli')) {
    echo "<p class='success'>✅ mysqli extension loaded</p>";
} else {
    echo "<p class='error'>❌ mysqli extension NOT loaded</p>";
}
echo "</div>";

// Summary
echo "<div class='box'>";
echo "<h2>Summary</h2>";
if ($conn->connect_error) {
    echo "<p class='error'>❌ Database connection failed. Check config.php credentials.</p>";
} else if ($student_count > 0) {
    echo "<p class='success'>✅ Everything working! Data is being saved and loaded correctly.</p>";
} else {
    echo "<p class='warning'>⚠️ Connection OK, but no students yet. Add a student to test data saving.</p>";
}
echo "</div>";

$conn->close();

echo "
</body>
</html>
";
?>
