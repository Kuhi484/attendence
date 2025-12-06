<?php
// include DB connection
require 'config.php';

// Only run when form is submitted
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    // Get values from the form (names must match your HTML input name attributes)
    $student_name = $_POST['student_name'] ?? '';
    $father_name  = $_POST['father_name'] ?? '';
    $phone        = $_POST['phone_number'] ?? '';
    $course       = $_POST['course_name'] ?? '';
    $semester     = $_POST['semester'] ?? '';

    // Simple validation
    if ($student_name && $father_name && $phone && $course && $semester) {

        // ⚠️ IMPORTANT:
        // Make sure your `student` table has columns:
        // id (AUTO_INCREMENT), student_name, father_name, phone, course, semester
        // Change names here if your table columns are different.
        $sql = "INSERT INTO student (student_name, father_name, phone, course, semester)
                VALUES ('$student_name', '$father_name', '$phone', '$course', '$semester')";

        if ($conn->query($sql) === TRUE) {
            echo "Student added successfully!<br>";
            echo "<a href='index.html'>Go back</a>";  // change to your main file name
        } else {
            echo "Error: " . $conn->error;
        }

    } else {
        echo "Please fill all fields.";
    }
} else {
    echo "Invalid request.";
}

$conn->close();
?>
