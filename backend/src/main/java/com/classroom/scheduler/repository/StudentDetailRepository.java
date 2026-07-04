package com.classroom.scheduler.repository;

import com.classroom.scheduler.model.StudentDetail;
import com.classroom.scheduler.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;

@Repository
public interface StudentDetailRepository extends JpaRepository<StudentDetail, Long> {
    Optional<StudentDetail> findByUser(User user);
    Optional<StudentDetail> findByUserId(Long userId);
    List<StudentDetail> findBySectionId(Long sectionId);
}
