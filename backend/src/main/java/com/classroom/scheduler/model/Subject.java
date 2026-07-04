package com.classroom.scheduler.model;

import jakarta.persistence.*;

@Entity
@Table(name = "subjects")
public class Subject {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String code; // e.g. "CS101"

    @Column(nullable = false)
    private String name; // e.g. "Introduction to Computer Science"

    @Column(nullable = false)
    private String department; // e.g. "Computer Science"

    @Column(nullable = false)
    private Integer credits; // e.g. 3

    public Subject() {}

    public Subject(String code, String name, String department, Integer credits) {
        this.code = code;
        this.name = name;
        this.department = department;
        this.credits = credits;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public Integer getCredits() {
        return credits;
    }

    public void setCredits(Integer credits) {
        this.credits = credits;
    }
}
