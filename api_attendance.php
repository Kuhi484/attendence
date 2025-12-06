<?php
// api_attendance.php - Handle all attendance-related API requests
header('Content-Type: application/json');
require 'config.php';

// Get request method
$method = $_SERVER['REQUEST_METHOD'];
$action = isset($_GET['action']) ? $_GET['action'] : '';

if ($method === 'GET') {
    if ($action === 'getByDate') {
        // Get attendance records for a specific date
        $date = isset($_GET['date']) ? $_GET['date'] : '';
        
        if (!$date) {
            echo json_encode(['success' => false, 'error' => 'Date is required']);
            exit;
        }
        
        $date = $conn->real_escape_string($date);
        $sql = "SELECT a.id, a.student_id, a.attendance_date, a.status, s.student_name 
                FROM attendance a 
                JOIN student s ON a.student_id = s.id 
                WHERE a.attendance_date = '$date'
                ORDER BY s.student_name";
        
        $result = $conn->query($sql);
        
        if ($result) {
            $records = [];
            while ($row = $result->fetch_assoc()) {
                $records[] = [
                    'id' => (int)$row['id'],
                    'studentId' => (int)$row['student_id'],
                    'date' => $row['attendance_date'],
                    'status' => $row['status'],
                    'studentName' => $row['student_name']
                ];
            }
            echo json_encode(['success' => true, 'data' => $records]);
        } else {
            echo json_encode(['success' => false, 'error' => $conn->error]);
        }
    } elseif ($action === 'getAll') {
        // Get all attendance records
        $sql = "SELECT a.id, a.student_id, a.attendance_date, a.status 
                FROM attendance a 
                ORDER BY a.attendance_date DESC, a.student_id";
        
        $result = $conn->query($sql);
        
        if ($result) {
            $records = [];
            while ($row = $result->fetch_assoc()) {
                $records[] = [
                    'id' => (int)$row['id'],
                    'studentId' => (int)$row['student_id'],
                    'date' => $row['attendance_date'],
                    'status' => $row['status']
                ];
            }
            echo json_encode(['success' => true, 'data' => $records]);
        } else {
            echo json_encode(['success' => false, 'error' => $conn->error]);
        }
    } else {
        echo json_encode(['success' => false, 'error' => 'Invalid action']);
    }
    
} elseif ($method === 'POST') {
    // Handle POST requests
    $input = json_decode(file_get_contents('php://input'), true);
    
    if ($action === 'save') {
        // Save attendance records (array of records)
        $records = isset($input['records']) ? $input['records'] : [];
        
        if (empty($records)) {
            echo json_encode(['success' => false, 'error' => 'No records provided']);
            exit;
        }
        
        $successCount = 0;
        $errors = [];
        
        foreach ($records as $record) {
            $studentId = isset($record['studentId']) ? (int)$record['studentId'] : 0;
            $date = isset($record['date']) ? $record['date'] : '';
            $status = isset($record['status']) ? $record['status'] : '';
            
            if (!$studentId || !$date || !$status) {
                $errors[] = "Invalid record data";
                continue;
            }
            
            $date = $conn->real_escape_string($date);
            $status = $conn->real_escape_string($status);
            
            // Use INSERT ... ON DUPLICATE KEY UPDATE to handle updates
            $sql = "INSERT INTO attendance (student_id, attendance_date, status) 
                    VALUES ($studentId, '$date', '$status')
                    ON DUPLICATE KEY UPDATE status = '$status'";
            
            if ($conn->query($sql) === TRUE) {
                $successCount++;
            } else {
                $errors[] = "Error saving record for student $studentId: " . $conn->error;
            }
        }
        
        echo json_encode([
            'success' => count($errors) === 0,
            'message' => "$successCount records saved successfully",
            'errors' => $errors
        ]);
    } else {
        echo json_encode(['success' => false, 'error' => 'Invalid action']);
    }
} else {
    echo json_encode(['success' => false, 'error' => 'Invalid request method']);
}

$conn->close();
?>
