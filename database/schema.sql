-- =============================================================
-- SMART CLASSROOM & TIMETABLE SCHEDULER - MYSQL DATABASE SCRIPT
-- =============================================================

CREATE DATABASE IF NOT EXISTS scheduler_db;
USE scheduler_db;

-- 1. Classrooms Table
CREATE TABLE IF NOT EXISTS classrooms (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    room_number VARCHAR(50) NOT NULL UNIQUE,
    building VARCHAR(100) NOT NULL,
    capacity INT NOT NULL,
    features VARCHAR(255)
);

-- 2. Sections Table (Student cohorts/groups)
CREATE TABLE IF NOT EXISTS sections (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    student_count INT NOT NULL,
    department VARCHAR(100) NOT NULL
);

-- 3. Subjects Table
CREATE TABLE IF NOT EXISTS subjects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    department VARCHAR(100) NOT NULL,
    credits INT NOT NULL
);

-- 4. Base Users Table (Admins, Faculty, and Students)
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL, -- 'ADMIN', 'FACULTY', 'STUDENT'
    email VARCHAR(100)
);

-- 5. Faculty Profiles (Extensions of Users)
CREATE TABLE IF NOT EXISTS faculty_details (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    department VARCHAR(100) NOT NULL,
    specialization VARCHAR(150),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 6. Student Profiles (Extensions of Users)
CREATE TABLE IF NOT EXISTS student_details (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    section_id BIGINT NOT NULL,
    roll_number VARCHAR(50) NOT NULL UNIQUE,
    attendance_percentage DOUBLE DEFAULT 100.0,
    gpa DOUBLE DEFAULT 4.0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE CASCADE
);

-- 7. Course Offerings Table (Subject + Teacher + Cohort linking)
CREATE TABLE IF NOT EXISTS course_offerings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    subject_id BIGINT NOT NULL,
    faculty_id BIGINT NOT NULL,
    section_id BIGINT NOT NULL,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
    FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE CASCADE
);

-- 8. Timetable Entries Table (Individual scheduled sessions)
CREATE TABLE IF NOT EXISTS timetable_entries (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    course_offering_id BIGINT NOT NULL,
    classroom_id BIGINT NOT NULL,
    day_of_week VARCHAR(20) NOT NULL, -- 'MONDAY', 'TUESDAY', 'WEDNESDAY', etc.
    time_slot INT NOT NULL, -- 1 to 6
    FOREIGN KEY (course_offering_id) REFERENCES course_offerings(id) ON DELETE CASCADE,
    FOREIGN KEY (classroom_id) REFERENCES classrooms(id) ON DELETE CASCADE
);

-- 9. Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NULL, -- Null if general broadcast alert
    message VARCHAR(1000) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_read BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =============================================================
-- SAMPLE SEED DATA INSERTS
-- =============================================================

-- Classrooms
INSERT INTO classrooms (room_number, building, capacity, features) VALUES
('Room 101', 'A Block', 45, 'Projector, AC'),
('Room 102', 'A Block', 35, 'Computer Lab, Projector'),
('Room 201', 'B Block', 50, 'Projector'),
('Room 202', 'B Block', 60, 'Seminar Hall, Audio System');

-- Sections
INSERT INTO sections (name, student_count, department) VALUES
('CS-A', 40, 'Computer Science'),
('CS-B', 30, 'Computer Science'),
('EE-A', 25, 'Electrical Engineering');

-- Subjects
INSERT INTO subjects (code, name, department, credits) VALUES
('CS101', 'Introduction to Programming', 'Computer Science', 3),
('CS201', 'Data Structures & Algorithms', 'Computer Science', 4),
('MA101', 'Calculus & Linear Algebra', 'Mathematics', 3),
('PH101', 'Engineering Physics', 'Physics', 3),
('EE101', 'Basic Electrical Engineering', 'Electrical Engineering', 3);

-- Users
INSERT INTO users (username, password, name, role, email) VALUES
('admin', 'admin123', 'System Administrator', 'ADMIN', 'admin@classroom.edu'),
('prof_john', 'john123', 'Prof. John Doe', 'FACULTY', 'john.doe@classroom.edu'),
('prof_mary', 'mary123', 'Prof. Mary Smith', 'FACULTY', 'mary.smith@classroom.edu'),
('prof_robert', 'robert123', 'Dr. Robert Jones', 'FACULTY', 'robert.jones@classroom.edu'),
('prof_emma', 'emma123', 'Dr. Emma Watson', 'FACULTY', 'emma.watson@classroom.edu'),
('alice', 'alice123', 'Alice Cooper', 'STUDENT', 'alice@classroom.edu'),
('bob', 'bob123', 'Bob Marley', 'STUDENT', 'bob@classroom.edu'),
('charlie', 'charlie123', 'Charlie Chaplin', 'STUDENT', 'charlie@classroom.edu');

-- Faculty Details (links to users 2, 3, 4, 5)
INSERT INTO faculty_details (user_id, department, specialization) VALUES
(2, 'Computer Science', 'Software Engineering'),
(3, 'Computer Science', 'Algorithms and Data Science'),
(4, 'Mathematics', 'Applied Calculus'),
(5, 'Physics', 'Quantum Mechanics');

-- Student Details (links to users 6, 7, 8)
INSERT INTO student_details (user_id, section_id, roll_number, attendance_percentage, gpa) VALUES
(6, 1, 'Roll-CS2026-01', 85.5, 3.8),
(7, 1, 'Roll-CS2026-02', 92.0, 3.9),
(8, 2, 'Roll-CS2026-03', 78.4, 3.4);

-- Course Offerings Linkages
INSERT INTO course_offerings (subject_id, faculty_id, section_id) VALUES
(1, 2, 1), -- Programming by Prof John for CS-A
(2, 3, 1), -- Data Structures by Prof Mary for CS-A
(3, 4, 1), -- Calculus by Prof Robert for CS-A
(4, 5, 1), -- Physics by Prof Emma for CS-A
(1, 2, 2), -- Programming by Prof John for CS-B
(3, 4, 2); -- Calculus by Prof Robert for CS-B
