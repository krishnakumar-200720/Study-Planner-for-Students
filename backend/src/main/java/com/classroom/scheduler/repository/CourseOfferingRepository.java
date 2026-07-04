package com.classroom.scheduler.repository;

import com.classroom.scheduler.model.CourseOffering;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CourseOfferingRepository extends JpaRepository<CourseOffering, Long> {
    List<CourseOffering> findByFacultyId(Long facultyId);
    List<CourseOffering> findBySectionId(Long sectionId);
}
