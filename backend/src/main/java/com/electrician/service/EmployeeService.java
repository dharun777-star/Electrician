package com.electrician.service;

import com.electrician.dto.EmployeeDto;
import com.electrician.dto.UserProfileUpdateRequest;
import com.electrician.entity.Employee;
import com.electrician.entity.EmployeeStatus;
import com.electrician.entity.Role;
import com.electrician.entity.User;
import com.electrician.exception.BadRequestException;
import com.electrician.exception.DuplicateResourceException;
import com.electrician.exception.ResourceNotFoundException;
import com.electrician.repository.AttendanceRepository;
import com.electrician.repository.EmployeeRepository;
import com.electrician.repository.SalaryRecordRepository;
import com.electrician.repository.UserRepository;
import com.electrician.repository.WeeklySalaryRecordRepository;
import com.electrician.repository.WorkLogRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final AttendanceRepository attendanceRepository;
    private final WorkLogRepository workLogRepository;
    private final SalaryRecordRepository salaryRecordRepository;
    private final WeeklySalaryRecordRepository weeklySalaryRecordRepository;
    private final PasswordEncoder passwordEncoder;

    public EmployeeService(EmployeeRepository employeeRepository,
                           UserRepository userRepository,
                           AttendanceRepository attendanceRepository,
                           WorkLogRepository workLogRepository,
                           SalaryRecordRepository salaryRecordRepository,
                           WeeklySalaryRecordRepository weeklySalaryRecordRepository,
                           PasswordEncoder passwordEncoder) {
        this.employeeRepository = employeeRepository;
        this.userRepository = userRepository;
        this.attendanceRepository = attendanceRepository;
        this.workLogRepository = workLogRepository;
        this.salaryRecordRepository = salaryRecordRepository;
        this.weeklySalaryRecordRepository = weeklySalaryRecordRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<EmployeeDto> getAllEmployees(String search, EmployeeStatus status) {
        List<Employee> employees;
        if (StringUtils.hasText(search)) {
            String pattern = "%" + search.trim().toLowerCase() + "%";
            employees = status != null
                    ? employeeRepository.searchByPatternAndStatus(pattern, status)
                    : employeeRepository.searchByPattern(pattern);
        } else {
            employees = status != null
                    ? employeeRepository.findByStatusOrderByIdAsc(status)
                    : employeeRepository.findAllByOrderByIdAsc();
        }
        return employees.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public EmployeeDto getEmployeeById(Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        return mapToDto(employee);
    }

    @Transactional
    public EmployeeDto createEmployee(EmployeeDto dto) {
        if (!StringUtils.hasText(dto.getName())) {
            throw new BadRequestException("Employee name is required");
        }
        if (!StringUtils.hasText(dto.getPhone())) {
            throw new BadRequestException("Phone number is required");
        }
        if (dto.getSalaryPerShift() == null || dto.getSalaryPerShift().signum() < 0) {
            throw new BadRequestException("Salary per shift cannot be negative");
        }

        // Auto-generate employee code if missing (e.g. EMP007)
        String empCode = dto.getEmployeeCode();
        if (!StringUtils.hasText(empCode)) {
            long count = employeeRepository.count() + 1;
            empCode = String.format("EMP%03d", count);
            while (employeeRepository.existsByEmployeeCode(empCode)) {
                count++;
                empCode = String.format("EMP%03d", count);
            }
        } else if (employeeRepository.existsByEmployeeCode(empCode)) {
            throw new DuplicateResourceException("Employee code already exists: " + empCode);
        }

        Employee employee = new Employee(
                empCode,
                dto.getName().trim(),
                dto.getPhone().trim(),
                dto.getEmail() != null ? dto.getEmail().trim() : null,
                dto.getAddress() != null ? dto.getAddress().trim() : null,
                dto.getJoiningDate(),
                dto.getSalaryPerShift(),
                dto.getEmergencyContact(),
                dto.getStatus() != null ? dto.getStatus() : EmployeeStatus.ACTIVE
        );

        Employee saved = employeeRepository.save(employee);

        // Create login account if username & password provided
        if (StringUtils.hasText(dto.getUsername()) && StringUtils.hasText(dto.getPassword())) {
            String username = dto.getUsername().trim();
            if (userRepository.existsByUsername(username)) {
                throw new DuplicateResourceException("Username already exists: " + username);
            }
            User user = new User(
                    username,
                    passwordEncoder.encode(dto.getPassword().trim()),
                    Role.ROLE_EMPLOYEE,
                    saved.getId()
            );
            userRepository.save(user);
        }

        return mapToDto(saved);
    }

    @Transactional
    public EmployeeDto updateEmployee(Long id, EmployeeDto dto) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));

        if (!StringUtils.hasText(dto.getName())) {
            throw new BadRequestException("Employee name cannot be empty");
        }
        if (dto.getSalaryPerShift() == null || dto.getSalaryPerShift().signum() < 0) {
            throw new BadRequestException("Salary per shift cannot be negative");
        }

        // Allow Admin to change Employee Code
        if (StringUtils.hasText(dto.getEmployeeCode())) {
            String newCode = dto.getEmployeeCode().trim().toUpperCase();
            if (!newCode.equalsIgnoreCase(employee.getEmployeeCode())) {
                if (employeeRepository.existsByEmployeeCode(newCode)) {
                    throw new DuplicateResourceException("Employee code already in use: " + newCode);
                }
                employee.setEmployeeCode(newCode);
            }
        }

        employee.setName(dto.getName().trim());
        employee.setPhone(dto.getPhone().trim());
        employee.setEmail(dto.getEmail() != null ? dto.getEmail().trim() : null);
        employee.setAddress(dto.getAddress() != null ? dto.getAddress().trim() : null);
        if (dto.getJoiningDate() != null) {
            employee.setJoiningDate(dto.getJoiningDate());
        }
        employee.setSalaryPerShift(dto.getSalaryPerShift());
        employee.setEmergencyContact(dto.getEmergencyContact());
        if (dto.getStatus() != null) {
            employee.setStatus(dto.getStatus());
            // Sync user active state
            userRepository.findFirstByEmployeeId(id).ifPresent(user -> {
                user.setActive(dto.getStatus() == EmployeeStatus.ACTIVE);
                userRepository.save(user);
            });
        }

        // Update password if provided
        if (StringUtils.hasText(dto.getPassword())) {
            userRepository.findFirstByEmployeeId(id).ifPresent(user -> {
                user.setPassword(passwordEncoder.encode(dto.getPassword().trim()));
                userRepository.save(user);
            });
        }

        Employee saved = employeeRepository.save(employee);
        return mapToDto(saved);
    }

    @Transactional
    public void deactivateEmployee(Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));

        employee.setStatus(EmployeeStatus.INACTIVE);
        employeeRepository.save(employee);

        userRepository.findFirstByEmployeeId(id).ifPresent(user -> {
            user.setActive(false);
            userRepository.save(user);
        });
    }

    @Transactional
    public void deleteEmployeePermanently(Long id) {
        if (!employeeRepository.existsById(id)) {
            throw new ResourceNotFoundException("Employee not found with id: " + id);
        }
        attendanceRepository.deleteByEmployeeId(id);
        workLogRepository.deleteByEmployeeId(id);
        salaryRecordRepository.deleteByEmployeeId(id);
        weeklySalaryRecordRepository.deleteByEmployeeId(id);
        userRepository.deleteByEmployeeId(id);
        employeeRepository.deleteById(id);
    }

    @Transactional
    public EmployeeDto updateProfile(Long employeeId, UserProfileUpdateRequest request) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + employeeId));

        if (!StringUtils.hasText(request.getPhone())) {
            throw new BadRequestException("Phone number cannot be empty");
        }

        employee.setPhone(request.getPhone().trim());
        employee.setEmail(request.getEmail() != null ? request.getEmail().trim() : null);
        employee.setAddress(request.getAddress() != null ? request.getAddress().trim() : null);
        employee.setEmergencyContact(request.getEmergencyContact());

        Employee saved = employeeRepository.save(employee);
        return mapToDto(saved);
    }

    public EmployeeDto mapToDto(Employee employee) {
        EmployeeDto dto = new EmployeeDto();
        dto.setId(employee.getId());
        dto.setEmployeeCode(employee.getEmployeeCode());
        dto.setName(employee.getName());
        dto.setPhone(employee.getPhone());
        dto.setEmail(employee.getEmail());
        dto.setAddress(employee.getAddress());
        dto.setJoiningDate(employee.getJoiningDate());
        dto.setSalaryPerShift(employee.getSalaryPerShift());
        dto.setEmergencyContact(employee.getEmergencyContact());
        dto.setStatus(employee.getStatus());

        if (employee.getId() != null) {
            userRepository.findFirstByEmployeeId(employee.getId()).ifPresent(user -> {
                dto.setUsername(user.getUsername());
            });
        }

        return dto;
    }
}
