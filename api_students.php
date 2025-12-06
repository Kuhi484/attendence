<?php
// api_students.php - Handle all student-related API requests
header('Content-Type: application/json');
require 'config.php';

// Get request method
$method = $_SERVER['REQUEST_METHOD'];
$action = isset($_GET['action']) ? $_GET['action'] : '';

if ($method === 'GET') {
    if ($action === 'getAll') {
        // Get all students
        $sql = "SELECT id, student_name, father_name, phone, course, semester FROM student ORDER BY id DESC";
        $result = $conn->query($sql);
        
        if ($result) {
            $students = [];
            while ($row = $result->fetch_assoc()) {
                $students[] = [
                    'id' => (int)$row['id'],
                    'name' => $row['student_name'],
                    'fatherName' => $row['father_name'],
                    'phone' => $row['phone'],
                    'course' => $row['course'],
                    'semester' => $row['semester']
                ];
            }
            echo json_encode(['success' => true, 'data' => $students]);
        } else {
            echo json_encode(['success' => false, 'error' => $conn->error]);
        }
    } else {
        echo json_encode(['success' => false, 'error' => 'Invalid action']);
    }
    
} elseif ($method === 'POST') {
    // Handle POST requests
    $input = json_decode(file_get_contents('php://input'), true);
    
    if ($action === 'add') {
        // Add a new student
        $studentName = isset($input['name']) ? $input['name'] : '';
        $fatherName = isset($input['fatherName']) ? $input['fatherName'] : '';
        $phone = isset($input['phone']) ? $input['phone'] : '';
        $course = isset($input['course']) ? $input['course'] : '';
        $semester = isset($input['semester']) ? $input['semester'] : '';
        
        if ($studentName && $fatherName && $phone && $course && $semester) {
            $studentName = $conn->real_escape_string($studentName);
            $fatherName = $conn->real_escape_string($fatherName);
            $phone = $conn->real_escape_string($phone);
            $course = $conn->real_escape_string($course);
            $semester = $conn->real_escape_string($semester);
            
            $sql = "INSERT INTO student (student_name, father_name, phone, course, semester) 
                    VALUES ('$studentName', '$fatherName', '$phone', '$course', '$semester')";
            
            if ($conn->query($sql) === TRUE) {
                echo json_encode([
                    'success' => true, 
                    'message' => 'Student added successfully',
                    'id' => $conn->insert_id
                ]);
            } else {
                echo json_encode(['success' => false, 'error' => $conn->error]);
            }
        } else {
            echo json_encode(['success' => false, 'error' => 'Missing required fields']);
        }
    } else {
        echo json_encode(['success' => false, 'error' => 'Invalid action']);
    }
} else {
    echo json_encode(['success' => false, 'error' => 'Invalid request method']);
}

$conn->close();
?>
