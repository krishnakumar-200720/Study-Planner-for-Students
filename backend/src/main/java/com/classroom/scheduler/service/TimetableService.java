package com.classroom.scheduler.service;

import com.classroom.scheduler.model.Classroom;
import com.classroom.scheduler.model.CourseOffering;
import com.classroom.scheduler.model.TimetableEntry;
import com.classroom.scheduler.model.Notification;
import com.classroom.scheduler.model.User;
import com.classroom.scheduler.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class TimetableService {

    @Autowired
    private TimetableEntryRepository timetableRepository;

    @Autowired
    private CourseOfferingRepository courseOfferingRepository;

    @Autowired
    private ClassroomRepository classroomRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    private static final List<String> DAYS = Arrays.asList("MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY");
    private static final int TOTAL_SLOTS = 6; // 6 periods per day

    public List<TimetableEntry> getStudentTimetable(Long sectionId) {
        return timetableRepository.findByCourseOfferingSectionId(sectionId);
    }

    public List<TimetableEntry> getFacultyTimetable(Long facultyId) {
        return timetableRepository.findByCourseOfferingFacultyId(facultyId);
    }

    public List<TimetableEntry> getClassroomTimetable(Long classroomId) {
        return timetableRepository.findByClassroomId(classroomId);
    }

    public List<TimetableEntry> getAllTimetableEntries() {
        return timetableRepository.findAll();
    }

    /**
     * Check if a manual schedule placement has conflicts
     */
    public Map<String, String> checkConflicts(Long courseOfferingId, Long classroomId, String day, Integer slot, Long ignoreEntryId) {
        Map<String, String> conflicts = new HashMap<>();

        CourseOffering offering = courseOfferingRepository.findById(courseOfferingId).orElse(null);
        Classroom classroom = classroomRepository.findById(classroomId).orElse(null);

        if (offering == null || classroom == null) {
            conflicts.put("error", "Invalid Course Offering or Classroom ID");
            return conflicts;
        }

        // 1. Classroom capacity check
        if (classroom.getCapacity() < offering.getSection().getStudentCount()) {
            conflicts.put("classroomCapacity", String.format("Classroom %s capacity (%d) is too small for section %s (%d students)",
                    classroom.getRoomNumber(), classroom.getCapacity(), offering.getSection().getName(), offering.getSection().getStudentCount()));
        }

        // 2. Classroom conflict check
        List<TimetableEntry> roomEntries = timetableRepository.findByClassroomIdAndDayOfWeekAndTimeSlot(classroomId, day, slot);
        for (TimetableEntry entry : roomEntries) {
            if (ignoreEntryId == null || !entry.getId().equals(ignoreEntryId)) {
                conflicts.put("classroomConflict", String.format("Classroom %s is already booked by %s for Section %s",
                        classroom.getRoomNumber(), entry.getCourseOffering().getSubject().getName(), entry.getCourseOffering().getSection().getName()));
                break;
            }
        }

        // 3. Faculty conflict check
        List<TimetableEntry> facultyEntries = timetableRepository.findByCourseOfferingFacultyIdAndDayOfWeekAndTimeSlot(offering.getFaculty().getId(), day, slot);
        for (TimetableEntry entry : facultyEntries) {
            if (ignoreEntryId == null || !entry.getId().equals(ignoreEntryId)) {
                conflicts.put("facultyConflict", String.format("Faculty %s is already scheduled to teach %s for Section %s",
                        offering.getFaculty().getName(), entry.getCourseOffering().getSubject().getName(), entry.getCourseOffering().getSection().getName()));
                break;
            }
        }

        // 4. Section conflict check
        List<TimetableEntry> sectionEntries = timetableRepository.findByCourseOfferingSectionIdAndDayOfWeekAndTimeSlot(offering.getSection().getId(), day, slot);
        for (TimetableEntry entry : sectionEntries) {
            if (ignoreEntryId == null || !entry.getId().equals(ignoreEntryId)) {
                conflicts.put("sectionConflict", String.format("Section %s already has a class scheduled: %s",
                        offering.getSection().getName(), entry.getCourseOffering().getSubject().getName()));
                break;
            }
        }

        return conflicts;
    }

    /**
     * Generate timetable automatically using constraint-based scheduling
     */
    @Transactional
    public Map<String, Object> generateTimetable() {
        Map<String, Object> result = new HashMap<>();
        
        // 1. Clear existing schedule
        timetableRepository.deleteAll();

        List<CourseOffering> offerings = courseOfferingRepository.findAll();
        List<Classroom> classrooms = classroomRepository.findAll();

        if (offerings.isEmpty()) {
            result.put("success", false);
            result.put("message", "No Course Offerings available to schedule.");
            return result;
        }

        if (classrooms.isEmpty()) {
            result.put("success", false);
            result.put("message", "No Classrooms available to schedule.");
            return result;
        }

        // Sort course offerings by section size (largest section first) to optimize room booking constraints
        offerings.sort((o1, o2) -> o2.getSection().getStudentCount().compareTo(o1.getSection().getStudentCount()));

        // Keep track of scheduling status
        List<TimetableEntry> scheduledEntries = new ArrayList<>();
        List<String> unscheduledLogs = new ArrayList<>();

        // Booking grids to check conflicts during generation
        // Map keys format: "DAY_SLOT_ID"
        Set<String> bookedClassrooms = new HashSet<>();
        Set<String> busyFaculty = new HashSet<>();
        Set<String> busySections = new HashSet<>();
        // Set to avoid scheduling the same subject for the same section on the same day twice
        Set<String> sectionSubjectDay = new HashSet<>();

        int scheduledCount = 0;
        int unscheduledCount = 0;

        for (CourseOffering offering : offerings) {
            // Number of times per week to schedule is equal to the subject's credit hours
            int periodsNeeded = offering.getSubject().getCredits();
            int periodsScheduled = 0;

            // Search slot by slot to place the course
            // We shuffle days to distribute classes evenly
            List<String> shuffledDays = new ArrayList<>(DAYS);
            
            // Loop through all day and time slot combinations
            outerLoop:
            for (String day : shuffledDays) {
                for (int slot = 1; slot <= TOTAL_SLOTS; slot++) {
                    if (periodsScheduled >= periodsNeeded) {
                        break outerLoop;
                    }

                    String daySlotKey = day + "_" + slot;
                    String facultyKey = daySlotKey + "_" + offering.getFaculty().getId();
                    String sectionKey = daySlotKey + "_" + offering.getSection().getId();
                    String sectionSubjectDayKey = offering.getSection().getId() + "_" + offering.getSubject().getId() + "_" + day;

                    // Constraints checks:
                    // 1. Faculty busy?
                    if (busyFaculty.contains(facultyKey)) continue;
                    // 2. Section busy?
                    if (busySections.contains(sectionKey)) continue;
                    // 3. Already scheduled this subject for this section on this day?
                    if (sectionSubjectDay.contains(sectionSubjectDayKey)) continue;

                    // Try to find a suitable classroom
                    Classroom selectedRoom = null;
                    for (Classroom room : classrooms) {
                        String classroomKey = daySlotKey + "_" + room.getId();
                        
                        // Classroom capacity fits section?
                        if (room.getCapacity() >= offering.getSection().getStudentCount()) {
                            // Classroom free?
                            if (!bookedClassrooms.contains(classroomKey)) {
                                selectedRoom = room;
                                break;
                            }
                        }
                    }

                    // If a room is found, schedule the class!
                    if (selectedRoom != null) {
                        String classroomKey = daySlotKey + "_" + selectedRoom.getId();
                        
                        // Book resources
                        bookedClassrooms.add(classroomKey);
                        busyFaculty.add(facultyKey);
                        busySections.add(sectionKey);
                        sectionSubjectDay.add(sectionSubjectDayKey);

                        TimetableEntry entry = new TimetableEntry(offering, selectedRoom, day, slot);
                        scheduledEntries.add(entry);

                        periodsScheduled++;
                    }
                }
            }

            if (periodsScheduled < periodsNeeded) {
                int missed = periodsNeeded - periodsScheduled;
                unscheduledLogs.add(String.format("Could not schedule %s (%s) for section %s fully. Missed %d/%d periods due to resource conflicts.",
                        offering.getSubject().getName(), offering.getFaculty().getName(), offering.getSection().getName(), missed, periodsNeeded));
                unscheduledCount += missed;
            }
            scheduledCount += periodsScheduled;
        }

        // Save all scheduled entries
        timetableRepository.saveAll(scheduledEntries);

        // Broadcast a real-time notification
        Notification announcement = new Notification(null, "The academic timetable has been automatically generated and updated by the Administrator.");
        notificationRepository.save(announcement);

        result.put("success", true);
        result.put("message", "Timetable generation completed successfully!");
        result.put("scheduledCount", scheduledCount);
        result.put("unscheduledCount", unscheduledCount);
        result.put("unscheduledLogs", unscheduledLogs);
        return result;
    }

    /**
     * Add manual entry with conflict resolution
     */
    @Transactional
    public TimetableEntry saveManualEntry(TimetableEntry entry) {
        Map<String, String> conflicts = checkConflicts(
                entry.getCourseOffering().getId(),
                entry.getClassroom().getId(),
                entry.getDayOfWeek(),
                entry.getTimeSlot(),
                entry.getId()
        );

        if (!conflicts.isEmpty()) {
            throw new IllegalArgumentException("Cannot save schedule due to conflicts: " + String.join(", ", conflicts.values()));
        }

        TimetableEntry saved = timetableRepository.save(entry);
        
        // Notify section students and faculty of manual timetable updates
        String message = String.format("Schedule update: %s is scheduled on %s at Slot %d in Room %s.",
                saved.getCourseOffering().getSubject().getName(), saved.getDayOfWeek(), saved.getTimeSlot(), saved.getClassroom().getRoomNumber());
        
        // General notification
        Notification notification = new Notification(null, message);
        notificationRepository.save(notification);

        return saved;
    }

    @Transactional
    public void deleteEntry(Long id) {
        timetableRepository.findById(id).ifPresent(entry -> {
            String message = String.format("Schedule update: %s class on %s at Slot %d has been removed.",
                    entry.getCourseOffering().getSubject().getName(), entry.getDayOfWeek(), entry.getTimeSlot());
            timetableRepository.deleteById(id);
            
            // Broadcast update
            Notification notification = new Notification(null, message);
            notificationRepository.save(notification);
        });
    }
}
