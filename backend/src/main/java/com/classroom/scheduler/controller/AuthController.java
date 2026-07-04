package com.classroom.scheduler.controller;

import com.classroom.scheduler.model.User;
import com.classroom.scheduler.model.StudentDetail;
import com.classroom.scheduler.model.FacultyDetail;
import com.classroom.scheduler.repository.UserRepository;
import com.classroom.scheduler.repository.StudentDetailRepository;
import com.classroom.scheduler.repository.FacultyDetailRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StudentDetailRepository studentDetailRepository;

    @Autowired
    private FacultyDetailRepository facultyDetailRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String username = credentials.get("username");
        String password = credentials.get("password");

        if (username == null || password == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Username and password are required"));
        }

        Optional<User> userOpt = userRepository.findByUsername(username);

        if (userOpt.isEmpty()) {
            return ResponseEntity.status(401).body(Map.of("message", "User not found"));
        }

        User user = userOpt.get();
        // A simple plaintext password check for mock environment simplicity
        if (!user.getPassword().equals(password)) {
            return ResponseEntity.status(401).body(Map.of("message", "Invalid credentials"));
        }

        Map<String, Object> response = new HashMap<>();
        response.put("id", user.getId());
        response.put("username", user.getUsername());
        response.put("name", user.getName());
        response.put("role", user.getRole());
        response.put("email", user.getEmail());

        if (user.getRole().equalsIgnoreCase("STUDENT")) {
            Optional<StudentDetail> studentOpt = studentDetailRepository.findByUserId(user.getId());
            if (studentOpt.isPresent()) {
                StudentDetail detail = studentOpt.get();
                response.put("rollNumber", detail.getRollNumber());
                response.put("attendance", detail.getAttendancePercentage());
                response.put("gpa", detail.getGpa());
                response.put("sectionId", detail.getSection().getId());
                response.put("sectionName", detail.getSection().getName());
            }
        } else if (user.getRole().equalsIgnoreCase("FACULTY")) {
            Optional<FacultyDetail> facultyOpt = facultyDetailRepository.findByUserId(user.getId());
            if (facultyOpt.isPresent()) {
                FacultyDetail detail = facultyOpt.get();
                response.put("department", detail.getDepartment());
                response.put("specialization", detail.getSpecialization());
            }
        }

        return ResponseEntity.ok(response);
    }
}
