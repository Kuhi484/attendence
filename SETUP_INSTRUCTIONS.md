# MySQL Database Setup Instructions

## Overview
Your attendance system has been updated to use MySQL database instead of localStorage. This ensures your data persists even after page refresh or browser restart.

## Steps to Set Up

### 1. Start XAMPP
- Open XAMPP Control Panel
- Start **Apache** and **MySQL** services

### 2. Create the Database
You have two options:

#### Option A: Using phpMyAdmin (Recommended)
1. Open your browser and go to: `http://localhost/phpmyadmin`
2. Click on the **SQL** tab
3. Copy and paste the entire content from `setup_database.sql` file
4. Click **Go** button to execute

#### Option B: Using MySQL Command Line
1. Open Command Prompt/Terminal
2. Navigate to your XAMPP MySQL bin folder:
   ```
   cd "C:\xampp\mysql\bin"
   ```
3. Login to MySQL:
   ```
   mysql -u root -p
   ```
4. When prompted for password, just press Enter (default XAMPP has no password)
5. Run the SQL commands from `setup_database.sql` file

### 3. Verify Database Creation
- Go to phpMyAdmin
- You should see `attendence_system` database in the left sidebar
- Inside it, you should see two tables: `student` and `attendance`

### 4. Test the System
1. Open your browser and go to: `http://localhost/attendence/`
2. Login with credentials:
   - Username: `teacher`
   - Password: `1234`
3. Try adding a student
4. **Refresh the page** - the student should still be there! ✓

## Files Created/Modified

### New Files:
- `api_students.php` - API endpoint for student operations
- `api_attendance.php` - API endpoint for attendance operations
- `setup_database.sql` - Database creation script

### Modified Files:
- `app.js` - Updated to use MySQL API instead of localStorage

## How It Works

1. **Adding Students**: When you add a student, the form sends data to `api_students.php` which inserts it into MySQL
2. **Marking Attendance**: When you mark attendance, the data is sent to `api_attendance.php` which stores it in MySQL
3. **Loading Data**: When the page loads, it fetches all students and attendance records from MySQL

## Database Structure

### students table:
```
id (PRIMARY KEY, AUTO_INCREMENT)
student_name (VARCHAR 100)
father_name (VARCHAR 100)
phone (VARCHAR 20)
course (VARCHAR 50)
semester (VARCHAR 10)
created_at (TIMESTAMP)
```

### attendance table:
```
id (PRIMARY KEY, AUTO_INCREMENT)
student_id (FOREIGN KEY → student.id)
attendance_date (DATE)
status (ENUM: 'Present' or 'Absent')
created_at (TIMESTAMP)
UNIQUE KEY on (student_id, attendance_date)
```

## Troubleshooting

### "Connection failed" Error
- Make sure MySQL is running in XAMPP Control Panel
- Check that `config.php` has correct database credentials

### "Table doesn't exist" Error
- Run the SQL setup from `setup_database.sql` again
- Verify the database name is `attendence_system`

### Data not persisting
- Check browser console (F12) for errors
- Make sure PHP files are in the same folder as `index.html`
- Verify MySQL is running

## Important Notes

⚠️ **IMPORTANT**: The `add_student.php` file is no longer used as a standalone form. All student data is now saved through the API endpoints (`api_students.php`).

✅ All your data is now stored in MySQL and will persist forever (unless you manually delete records from the database)

## Next Steps (Optional)

You can now:
- Add more features like teacher management, marking sheets, etc.
- Create reports by querying the database directly
- Export attendance data to CSV/Excel
- Add data backup scripts

For any issues or questions, check the browser console (Press F12 → Console tab) for error messages.
