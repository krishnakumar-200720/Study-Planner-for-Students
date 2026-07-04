package com.classroom.scheduler.repository;

import com.classroom.scheduler.model.TimetableEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TimetableEntryRepository extends JpaRepository<TimetableEntry, Long> {
    List<TimetableEntry> findByCourseOfferingSectionId(Long sectionId);
    List<TimetableEntry> findByCourseOfferingFacultyId(Long facultyId);
    List<TimetableEntry> findByClassroomId(Long classroomId);
    
    // Check conflicts
    List<TimetableEntry> findByClassroomIdAndDayOfWeekAndTimeSlot(Long classroomId, String dayOfWeek, Integer timeSlot);
    List<TimetableEntry> findByCourseOfferingFacultyIdAndDayOfWeekAndTimeSlot(Long facultyId, String dayOfWeek, Integer timeSlot);
    List<TimetableEntry> findByCourseOfferingSectionIdAndDayOfWeekAndTimeSlot(Long sectionId, String dayOfWeek, Integer timeSlot);
}
