package com.classroom.scheduler.controller;

import com.classroom.scheduler.model.*;
import com.classroom.scheduler.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StudentDetailRepository studentDetailRepository;

    @Autowired
    private FacultyDetailRepository facultyDetailRepository;

    @Autowired
    private ClassroomRepository classroomRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @Autowired
    private SectionRepository sectionRepository;

    @Autowired
    private CourseOfferingRepository courseOfferingRepository;

    @Autowired
    private TimetableEntryRepository timetableEntryRepository;

    // --- DASHBOARD STATS ---
    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("classrooms", classroomRepository.count());
        stats.put("subjects", subjectRepository.count());
        stats.put("sections", sectionRepository.count());
        stats.put("faculty", userRepository.countByRole("FACULTY"));
        stats.put("students", userRepository.countByRole("STUDENT"));
        stats.put("offerings", courseOfferingRepository.count());
        
        long totalScheduledSlots = timetableEntryRepository.count();
        stats.put("scheduledSlots", totalScheduledSlots);

        return ResponseEntity.ok(stats);
    }

    // --- CLASSROOM CRUD ---
    @GetMapping("/classrooms")
    public List<Classroom> getClassrooms() {
        return classroomRepository.findAll();
    }

    @PostMapping("/classrooms")
    public Classroom createClassroom(@RequestBody Classroom classroom) {
        return classroomRepository.save(classroom);
    }

    @PutMapping("/classrooms/{id}")
    public ResponseEntity<Classroom> updateClassroom(@PathVariable Long id, @RequestBody Classroom classroomDetails) {
        return classroomRepository.findById(id).map(classroom -> {
            classroom.setRoomNumber(classroomDetails.getRoomNumber());
            classroom.setBuilding(classroomDetails.getBuilding());
            classroom.setCapacity(classroomDetails.getCapacity());
            classroom.setFeatures(classroomDetails.getFeatures());
            return ResponseEntity.ok(classroomRepository.save(classroom));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/classrooms/{id}")
    public ResponseEntity<?> deleteClassroom(@PathVariable Long id) {
        return classroomRepository.findById(id).map(classroom -> {
            // Delete timetable entries booking this classroom
            List<TimetableEntry> entries = timetableEntryRepository.findByClassroomId(id);
            timetableEntryRepository.deleteAll(entries);
            classroomRepository.delete(classroom);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }

    // --- SUBJECT CRUD ---
    @GetMapping("/subjects")
    public List<Subject> getSubjects() {
        return subjectRepository.findAll();
    }

    @PostMapping("/subjects")
    public Subject createSubject(@RequestBody Subject subject) {
        return subjectRepository.save(subject);
    }

    @PutMapping("/subjects/{id}")
    public ResponseEntity<Subject> updateSubject(@PathVariable Long id, @RequestBody Subject subjectDetails) {
        return subjectRepository.findById(id).map(subject -> {
            subject.setCode(subjectDetails.getCode());
            subject.setName(subjectDetails.getName());
            subject.setDepartment(subjectDetails.getDepartment());
            subject.setCredits(subjectDetails.getCredits());
            return ResponseEntity.ok(subjectRepository.save(subject));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/subjects/{id}")
    public ResponseEntity<?> deleteSubject(@PathVariable Long id) {
        return subjectRepository.findById(id).map(subject -> {
            // Remove associated course offerings and timetables
            subjectRepository.delete(subject);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }

    // --- SECTION CRUD ---
    @GetMapping("/sections")
    public List<Section> getSections() {
        return sectionRepository.findAll();
    }

    @PostMapping("/sections")
    public Section createSection(@RequestBody Section section) {
        return sectionRepository.save(section);
    }

    @PutMapping("/sections/{id}")
    public ResponseEntity<Section> updateSection(@PathVariable Long id, @RequestBody Section sectionDetails) {
        return sectionRepository.findById(id).map(section -> {
            section.setName(sectionDetails.getName());
            section.setStudentCount(sectionDetails.getStudentCount());
            section.setDepartment(sectionDetails.getDepartment());
            return ResponseEntity.ok(sectionRepository.save(section));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/sections/{id}")
    public ResponseEntity<?> deleteSection(@PathVariable Long id) {
        return sectionRepository.findById(id).map(section -> {
            sectionRepository.delete(section);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }

    // --- COURSE OFFERINGS CRUD ---
    @GetMapping("/offerings")
    public List<CourseOffering> getOfferings() {
        return courseOfferingRepository.findAll();
    }

    @PostMapping("/offerings")
    public ResponseEntity<?> createOffering(@RequestBody Map<String, Long> payload) {
        Long subjectId = payload.get("subjectId");
        Long facultyId = payload.get("facultyId");
        Long sectionId = payload.get("sectionId");

        Optional<Subject> subjectOpt = subjectRepository.findById(subjectId);
        Optional<User> facultyOpt = userRepository.findById(facultyId);
        Optional<Section> sectionOpt = sectionRepository.findById(sectionId);

        if (subjectOpt.isEmpty() || facultyOpt.isEmpty() || sectionOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid Subject, Faculty, or Section ID"));
        }

        User faculty = facultyOpt.get();
        if (!faculty.getRole().equalsIgnoreCase("FACULTY")) {
            return ResponseEntity.badRequest().body(Map.of("message", "User must be a Faculty member"));
        }

        CourseOffering offering = new CourseOffering(subjectOpt.get(), faculty, sectionOpt.get());
        return ResponseEntity.ok(courseOfferingRepository.save(offering));
    }

    @DeleteMapping("/offerings/{id}")
    public ResponseEntity<?> deleteOffering(@PathVariable Long id) {
        return courseOfferingRepository.findById(id).map(offering -> {
            courseOfferingRepository.delete(offering);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }

    // --- USERS MANAGEMENT ---
    @GetMapping("/users")
    public List<User> getUsers() {
        return userRepository.findAll();
    }

    @PostMapping("/users")
    public ResponseEntity<?> createUser(@RequestBody Map<String, Object> payload) {
        String username = (String) payload.get("username");
        String password = (String) payload.get("password");
        String name = (String) payload.get("name");
        String role = (String) payload.get("role");
        String email = (String) payload.get("email");

        if (userRepository.findByUsername(username).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Username is already taken"));
        }

        User user = new User(username, password, name, role, email);
        User savedUser = userRepository.save(user);

        if (role.equalsIgnoreCase("STUDENT")) {
            String rollNumber = (String) payload.get("rollNumber");
            Long sectionId = Long.valueOf(payload.get("sectionId").toString());
            Double attendance = payload.get("attendance") != null ? Double.valueOf(payload.get("attendance").toString()) : 100.0;
            Double gpa = payload.get("gpa") != null ? Double.valueOf(payload.get("gpa").toString()) : 4.0;

            Optional<Section> sectionOpt = sectionRepository.findById(sectionId);
            if (sectionOpt.isPresent()) {
                StudentDetail studentDetail = new StudentDetail(savedUser, sectionOpt.get(), rollNumber, attendance, gpa);
                studentDetailRepository.save(studentDetail);
            }
        } else if (role.equalsIgnoreCase("FACULTY")) {
            String department = (String) payload.get("department");
            String specialization = (String) payload.get("specialization");

            FacultyDetail facultyDetail = new FacultyDetail(savedUser, department, specialization);
            facultyDetailRepository.save(facultyDetail);
        }

        return ResponseEntity.ok(savedUser);
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        return userRepository.findById(id).map(user -> {
            // Delete associated profiles
            if (user.getRole().equalsIgnoreCase("STUDENT")) {
                studentDetailRepository.findByUserId(id).ifPresent(studentDetailRepository::delete);
            } else if (user.getRole().equalsIgnoreCase("FACULTY")) {
                facultyDetailRepository.findByUserId(id).ifPresent(facultyDetailRepository::delete);
            }
            userRepository.delete(user);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
