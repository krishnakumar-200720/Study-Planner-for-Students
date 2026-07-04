package com.classroom.scheduler.controller;

import com.classroom.scheduler.model.Classroom;
import com.classroom.scheduler.model.CourseOffering;
import com.classroom.scheduler.model.TimetableEntry;
import com.classroom.scheduler.model.StudentDetail;
import com.classroom.scheduler.repository.ClassroomRepository;
import com.classroom.scheduler.repository.CourseOfferingRepository;
import com.classroom.scheduler.repository.StudentDetailRepository;
import com.classroom.scheduler.service.TimetableService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/timetable")
@CrossOrigin(origins = "*")
public class TimetableController {

    @Autowired
    private TimetableService timetableService;

    @Autowired
    private StudentDetailRepository studentDetailRepository;

    @Autowired
    private ClassroomRepository classroomRepository;

    @Autowired
    private CourseOfferingRepository courseOfferingRepository;

    @GetMapping
    public List<TimetableEntry> getAllEntries() {
        return timetableService.getAllTimetableEntries();
    }

    @GetMapping("/student/{userId}")
    public ResponseEntity<?> getStudentTimetable(@PathVariable Long userId) {
        Optional<StudentDetail> studentOpt = studentDetailRepository.findByUserId(userId);
        if (studentOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "No student profile found for this user"));
        }
        Long sectionId = studentOpt.get().getSection().getId();
        return ResponseEntity.ok(timetableService.getStudentTimetable(sectionId));
    }

    @GetMapping("/section/{sectionId}")
    public List<TimetableEntry> getSectionTimetable(@PathVariable Long sectionId) {
        return timetableService.getStudentTimetable(sectionId);
    }

    @GetMapping("/faculty/{userId}")
    public List<TimetableEntry> getFacultyTimetable(@PathVariable Long userId) {
        return timetableService.getFacultyTimetable(userId);
    }

    @GetMapping("/classroom/{classroomId}")
    public List<TimetableEntry> getClassroomTimetable(@PathVariable Long classroomId) {
        return timetableService.getClassroomTimetable(classroomId);
    }

    @PostMapping("/generate")
    public ResponseEntity<?> triggerGeneration() {
        Map<String, Object> result = timetableService.generateTimetable();
        if (Boolean.TRUE.equals(result.get("success"))) {
            return ResponseEntity.ok(result);
        } else {
            return ResponseEntity.badRequest().body(result);
        }
    }

    @PostMapping("/manual")
    public ResponseEntity<?> createManualEntry(@RequestBody Map<String, Object> payload) {
        try {
            Long courseOfferingId = Long.valueOf(payload.get("courseOfferingId").toString());
            Long classroomId = Long.valueOf(payload.get("classroomId").toString());
            String dayOfWeek = (String) payload.get("dayOfWeek");
            Integer timeSlot = Integer.valueOf(payload.get("timeSlot").toString());

            Optional<CourseOffering> offeringOpt = courseOfferingRepository.findById(courseOfferingId);
            Optional<Classroom> classroomOpt = classroomRepository.findById(classroomId);

            if (offeringOpt.isEmpty() || classroomOpt.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Invalid Course Offering or Classroom ID"));
            }

            // Conflict check
            Map<String, String> conflicts = timetableService.checkConflicts(courseOfferingId, classroomId, dayOfWeek, timeSlot, null);
            if (!conflicts.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("message", "Conflict detected", "conflicts", conflicts));
            }

            TimetableEntry entry = new TimetableEntry(offeringOpt.get(), classroomOpt.get(), dayOfWeek, timeSlot);
            TimetableEntry saved = timetableService.saveManualEntry(entry);
            return ResponseEntity.ok(saved);

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteEntry(@PathVariable Long id) {
        try {
            timetableService.deleteEntry(id);
            return ResponseEntity.ok(Map.of("message", "Timetable entry deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}
