package com.classroom.scheduler.repository;

import com.classroom.scheduler.model.FacultyDetail;
import com.classroom.scheduler.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface FacultyDetailRepository extends JpaRepository<FacultyDetail, Long> {
    Optional<FacultyDetail> findByUser(User user);
    Optional<FacultyDetail> findByUserId(Long userId);
}
