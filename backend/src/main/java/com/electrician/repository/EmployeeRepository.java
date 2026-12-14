package com.electrician.repository;

import com.electrician.entity.Employee;
import com.electrician.entity.EmployeeStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    Optional<Employee> findByEmployeeCode(String employeeCode);
    boolean existsByEmployeeCode(String employeeCode);
    List<Employee> findByStatus(EmployeeStatus status);

    List<Employee> findAllByOrderByIdAsc();

    List<Employee> findByStatusOrderByIdAsc(EmployeeStatus status);

    @Query("SELECT e FROM Employee e WHERE " +
           "(LOWER(e.name) LIKE :pattern " +
           "OR LOWER(e.employeeCode) LIKE :pattern " +
           "OR LOWER(e.phone) LIKE :pattern) " +
           "ORDER BY e.id ASC")
    List<Employee> searchByPattern(@Param("pattern") String pattern);

    @Query("SELECT e FROM Employee e WHERE " +
           "(LOWER(e.name) LIKE :pattern " +
           "OR LOWER(e.employeeCode) LIKE :pattern " +
           "OR LOWER(e.phone) LIKE :pattern) " +
           "AND e.status = :status " +
           "ORDER BY e.id ASC")
    List<Employee> searchByPatternAndStatus(@Param("pattern") String pattern, @Param("status") EmployeeStatus status);

    long countByStatus(EmployeeStatus status);
}
