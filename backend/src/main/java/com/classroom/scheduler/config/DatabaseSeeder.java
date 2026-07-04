package com.classroom.scheduler.config;

import com.classroom.scheduler.model.*;
import com.classroom.scheduler.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ClassroomRepository classroomRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @Autowired
    private SectionRepository sectionRepository;

    @Autowired
    private CourseOfferingRepository courseOfferingRepository;

    @Autowired
    private StudentDetailRepository studentDetailRepository;

    @Autowired
    private FacultyDetailRepository facultyDetailRepository;

    @Autowired
    private TimetableEntryRepository timetableEntryRepository;

    @Override
    public void run(String... args) throws Exception {
        // Only seed if database is empty
        if (userRepository.count() > 0) {
            return;
        }

        System.out.println("Seeding database with default academic data...");

        // 1. Create Classrooms
        Classroom c1 = new Classroom("Room 101", "A Block", 45, "Projector, AC");
        Classroom c2 = new Classroom("Room 102", "A Block", 35, "Computer Lab, Projector");
        Classroom c3 = new Classroom("Room 201", "B Block", 50, "Projector");
        Classroom c4 = new Classroom("Room 202", "B Block", 60, "Seminar Hall, Audio System");
        classroomRepository.saveAll(Arrays.asList(c1, c2, c3, c4));

        // 2. Create Sections
        Section s1 = new Section("CS-A", 40, "Computer Science");
        Section s2 = new Section("CS-B", 30, "Computer Science");
        Section s3 = new Section("EE-A", 25, "Electrical Engineering");
        sectionRepository.saveAll(Arrays.asList(s1, s2, s3));

        // 3. Create Subjects
        Subject sub1 = new Subject("CS101", "Introduction to Programming", "Computer Science", 3);
        Subject sub2 = new Subject("CS201", "Data Structures & Algorithms", "Computer Science", 4);
        Subject sub3 = new Subject("MA101", "Calculus & Linear Algebra", "Mathematics", 3);
        Subject sub4 = new Subject("PH101", "Engineering Physics", "Physics", 3);
        Subject sub5 = new Subject("EE101", "Basic Electrical Engineering", "Electrical Engineering", 3);
        subjectRepository.saveAll(Arrays.asList(sub1, sub2, sub3, sub4, sub5));

        // 4. Create Admins
        User admin = new User("admin", "admin123", "System Administrator", "ADMIN", "admin@classroom.edu");
        userRepository.save(admin);

        // 5. Create Faculty
        User f1 = new User("prof_john", "john123", "Prof. John Doe", "FACULTY", "john.doe@classroom.edu");
        User f2 = new User("prof_mary", "mary123", "Prof. Mary Smith", "FACULTY", "mary.smith@classroom.edu");
        User f3 = new User("prof_robert", "robert123", "Dr. Robert Jones", "FACULTY", "robert.jones@classroom.edu");
        User f4 = new User("prof_emma", "emma123", "Dr. Emma Watson", "FACULTY", "emma.watson@classroom.edu");
        userRepository.saveAll(Arrays.asList(f1, f2, f3, f4));

        FacultyDetail fd1 = new FacultyDetail(f1, "Computer Science", "Software Engineering");
        FacultyDetail fd2 = new FacultyDetail(f2, "Computer Science", "Algorithms and Data Science");
        FacultyDetail fd3 = new FacultyDetail(f3, "Mathematics", "Applied Calculus");
        FacultyDetail fd4 = new FacultyDetail(f4, "Physics", "Quantum Mechanics");
        facultyDetailRepository.saveAll(Arrays.asList(fd1, fd2, fd3, fd4));

        // 6. Create Students
        User st1 = new User("alice", "alice123", "Alice Cooper", "STUDENT", "alice@classroom.edu");
        User st2 = new User("bob", "bob123", "Bob Marley", "STUDENT", "bob@classroom.edu");
        User st3 = new User("charlie", "charlie123", "Charlie Chaplin", "STUDENT", "charlie@classroom.edu");
        userRepository.saveAll(Arrays.asList(st1, st2, st3));

        StudentDetail sd1 = new StudentDetail(st1, s1, "Roll-CS2026-01", 85.5, 3.8);
        StudentDetail sd2 = new StudentDetail(st2, s1, "Roll-CS2026-02", 92.0, 3.9);
        StudentDetail sd3 = new StudentDetail(st3, s2, "Roll-CS2026-03", 78.4, 3.4);
        studentDetailRepository.saveAll(Arrays.asList(sd1, sd2, sd3));

        // 7. Create Course Offerings (Assigning subjects, teachers, and student groups)
        // CS-A offerings
        CourseOffering co1 = new CourseOffering(sub1, f1, s1); // Intro to Programming by John Doe for CS-A (3 credits)
        CourseOffering co2 = new CourseOffering(sub2, f2, s1); // Data Structures by Mary Smith for CS-A (4 credits)
        CourseOffering co3 = new CourseOffering(sub3, f3, s1); // Calculus by Robert Jones for CS-A (3 credits)
        CourseOffering co4 = new CourseOffering(sub4, f4, s1); // Physics by Emma Watson for CS-A (3 credits)

        // CS-B offerings
        CourseOffering co5 = new CourseOffering(sub1, f1, s2); // Intro to Programming by John for CS-B (3 credits)
        CourseOffering co6 = new CourseOffering(sub3, f3, s2); // Calculus by Robert for CS-B (3 credits)

        // EE-A offerings
        CourseOffering co7 = new CourseOffering(sub5, f2, s3); // Basic Electrical by Mary for EE-A (3 credits)
        CourseOffering co8 = new CourseOffering(sub3, f3, s3); // Calculus by Robert for EE-A (3 credits)
        
        courseOfferingRepository.saveAll(Arrays.asList(co1, co2, co3, co4, co5, co6, co7, co8));

        System.out.println("Academic data seeding completed successfully.");
    }
}
