<?php
/**
 * DATABASE TROUBLESHOOTING & MAINTENANCE GUIDE
 */
?>

# Database Troubleshooting & Maintenance

## Common Issues & Solutions

### Issue 1: "Can't connect to MySQL server"
**Solution:**
1. Open XAMPP Control Panel
2. Click START on MySQL module
3. Wait a few seconds for it to be ready
4. Refresh your browser page

### Issue 2: "Unknown database 'attendence_system'"
**Solution:**
1. Go to http://localhost/phpmyadmin
2. Click SQL tab
3. Paste the contents of `setup_database.sql`
4. Click GO button
5. Wait for "Database created successfully" message

### Issue 3: "Table 'student' doesn't exist"
**Solution:**
Same as Issue 2 - the database tables weren't created properly.
Run the setup_database.sql script again.

### Issue 4: Data appears but then disappears after refresh
**Solution:**
1. Check browser console (F12 → Console)
2. Look for red error messages
3. Make sure all PHP files are in the same directory as index.html
4. Make sure MySQL is running

### Issue 5: Can add students but attendance not saving
**Solution:**
1. Make sure date is selected before marking attendance
2. Check that Load Students button is clicked before saving
3. Check browser console for error messages

---

## How to Backup Your Data

### Method 1: Using phpMyAdmin (Easy)
1. Go to http://localhost/phpmyadmin
2. Click on `attendence_system` database
3. Click "Export" button at top
4. Click "Go" to download the backup file
5. Save the file somewhere safe

### Method 2: Using MySQL Command Line (Advanced)
```bash
cd C:\xampp\mysql\bin
mysqldump -u root attendence_system > C:\Users\YourUsername\Desktop\backup.sql
```

---

## How to Restore Data from Backup

### Method 1: Using phpMyAdmin
1. Go to http://localhost/phpmyadmin
2. Click on `attendence_system` database
3. Click "Import" button at top
4. Choose your backup file (.sql)
5. Click "Go"

### Method 2: Using MySQL Command Line
```bash
cd C:\xampp\mysql\bin
mysql -u root < C:\path\to\backup.sql
```

---

## Database Queries (For Advanced Users)

### View All Students
```sql
SELECT * FROM student;
```

### View All Attendance Records
```sql
SELECT s.student_name, a.attendance_date, a.status 
FROM attendance a 
JOIN student s ON a.student_id = s.id 
ORDER BY a.attendance_date DESC;
```

### Get Attendance Report for a Specific Date
```sql
SELECT s.student_name, s.course, s.semester, a.status 
FROM attendance a 
JOIN student s ON a.student_id = s.id 
WHERE a.attendance_date = '2025-12-06' 
ORDER BY s.student_name;
```

### Count Total Attendance for Each Student
```sql
SELECT 
    s.student_name,
    COUNT(CASE WHEN a.status = 'Present' THEN 1 END) as present_count,
    COUNT(CASE WHEN a.status = 'Absent' THEN 1 END) as absent_count,
    COUNT(*) as total_classes
FROM student s
LEFT JOIN attendance a ON s.id = a.student_id
GROUP BY s.id, s.student_name;
```

### Delete a Student (and all attendance records)
```sql
DELETE FROM student WHERE id = 5;
```

---

## Data Persistence Verification

To verify your data is actually being saved:
1. Add a student
2. Open browser DevTools (F12)
3. Go to Network tab
4. Click "Add Student" button
5. You should see a POST request to `api_students.php`
6. Response should show `"success": true`

This confirms data is being sent to the database!

---

## Accessing Database Files Directly

If you need to access the raw database files:
```
Location: C:\xampp\mysql\data\attendence_system\
```

⚠️ **Don't modify these files directly!** Only use phpMyAdmin or MySQL tools.

---

## Need Help?

1. **Check browser console for errors:**
   - Press F12
   - Click Console tab
   - Look for red error messages

2. **Enable PHP error logging:**
   - Open `C:\xampp\php\php.ini`
   - Find `error_log` setting
   - Set it to a file path like `C:\xampp\logs\php_error.log`
   - Check that file for error messages

3. **Test MySQL connection:**
   - Create a file named `test_db.php` in your attendence folder
   - Put this code in it:
   ```php
   <?php
   require 'config.php';
   if ($conn->connect_error) {
       die('Connection Error: ' . $conn->connect_error);
   }
   echo 'Connected successfully!';
   ?>
   ```
   - Visit http://localhost/attendence/test_db.php

---

Generated: 2025-12-06
Your Attendance System Version: 2.0 (MySQL Edition)
