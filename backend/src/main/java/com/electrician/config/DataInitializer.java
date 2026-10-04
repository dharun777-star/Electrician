package com.electrician.config;

import com.electrician.entity.*;
import com.electrician.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.Optional;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);
    private static final ZoneId KOLKATA_ZONE = ZoneId.of("Asia/Kolkata");

    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final AttendanceRepository attendanceRepository;
    private final WorkLogRepository workLogRepository;
    private final SalaryRecordRepository salaryRecordRepository;
    private final BusinessProfileRepository businessProfileRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository,
                           EmployeeRepository employeeRepository,
                           AttendanceRepository attendanceRepository,
                           WorkLogRepository workLogRepository,
                           SalaryRecordRepository salaryRecordRepository,
                           BusinessProfileRepository businessProfileRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
        this.attendanceRepository = attendanceRepository;
        this.workLogRepository = workLogRepository;
        this.salaryRecordRepository = salaryRecordRepository;
        this.businessProfileRepository = businessProfileRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // 1. Seed or update Business Profile for R. NIPEKSHA (Owner: J. RAJAMANICKAM)
        if (businessProfileRepository.count() == 0) {
            BusinessProfile profile = new BusinessProfile(
                    "R. NIPEKSHA",
                    "J. RAJAMANICKAM",
                    "+91 98422 12345",
                    "contact@rnipeksha.com",
                    "104 Electrical Works Street, Coimbatore, Tamil Nadu - 641012"
            );
            businessProfileRepository.save(profile);
            logger.info("Business Profile initialized: R. NIPEKSHA (Owner: J. RAJAMANICKAM)");
        } else {
            businessProfileRepository.findFirstByOrderByIdAsc().ifPresent(p -> {
                boolean changed = false;
                if (!"R. NIPEKSHA".equals(p.getBusinessName())) {
                    p.setBusinessName("R. NIPEKSHA");
                    changed = true;
                }
                if (!"J. RAJAMANICKAM".equals(p.getOwnerName())) {
                    p.setOwnerName("J. RAJAMANICKAM");
                    changed = true;
                }
                if (changed) {
                    businessProfileRepository.save(p);
                    logger.info("Updated existing Business Profile to R. NIPEKSHA (Owner: J. RAJAMANICKAM)");
                }
            });
        }

        // 2. Create Admin user if not exists
        if (!userRepository.existsByUsername("admin")) {
            User admin = new User(
                    "admin",
                    passwordEncoder.encode("admin123"),
                    Role.ROLE_ADMIN,
                    null
            );
            userRepository.save(admin);
            logger.info("Admin user created (admin / admin123)");
        }

        // 3. Ensure 12 Electrician Employees are seeded with user accounts, attendance, work logs, and salary
        LocalDate today = LocalDate.now(KOLKATA_ZONE);
        String currentMonth = YearMonth.now(KOLKATA_ZONE).toString();

        // 12 Electricians data definitions
        EmployeeInfo[] crew = new EmployeeInfo[] {
            new EmployeeInfo("EMP001", "Kumar Selvam", "+91 98765 43210", "kumar@rnipeksha.com", "12 Cross Street, Gandhipuram, Coimbatore", LocalDate.of(2023, 1, 15), BigDecimal.valueOf(700.00), "+91 98765 00001", "kumar", "kumar123", AttendanceStatus.PRESENT, BigDecimal.valueOf(2.0), "Residential wiring project", WorkStatus.WORKING, 11.0168, 76.9558, "Wiring 3BHK flat at Gandhipuram"),
            new EmployeeInfo("EMP002", "Ravi Chandran", "+91 98765 43211", "ravi@rnipeksha.com", "45 North Main Road, RS Puram, Coimbatore", LocalDate.of(2023, 3, 10), BigDecimal.valueOf(750.00), "+91 98765 00002", "ravi", "ravi123", AttendanceStatus.PRESENT, BigDecimal.valueOf(1.0), "Commercial switchboard fix", WorkStatus.COMPLETED, 11.0016, 76.9629, "Commercial switchboard replacement"),
            new EmployeeInfo("EMP003", "Mani Maran", "+91 98765 43212", "mani@rnipeksha.com", "88 West Car Street, Peelamedu, Coimbatore", LocalDate.of(2023, 6, 20), BigDecimal.valueOf(650.00), "+91 98765 00003", "mani", "mani123", AttendanceStatus.PRESENT, BigDecimal.valueOf(1.5), "Industrial phase converter", WorkStatus.WORKING, 11.0289, 77.0015, "Factory motor starter rewiring"),
            new EmployeeInfo("EMP004", "Suresh Kumar", "+91 98765 43213", "suresh@rnipeksha.com", "33 Trichy Road, Singanallur, Coimbatore", LocalDate.of(2022, 11, 5), BigDecimal.valueOf(800.00), "+91 98765 00004", "suresh", "suresh123", AttendanceStatus.PRESENT, BigDecimal.valueOf(1.0), "Panel inspection", WorkStatus.WORKING, 10.9980, 77.0120, "LT control panel maintenance"),
            new EmployeeInfo("EMP005", "Priya Sundaram", "+91 98765 43214", "priya@rnipeksha.com", "71 Avinashi Road, Hopes College, Coimbatore", LocalDate.of(2024, 2, 1), BigDecimal.valueOf(700.00), "+91 98765 00005", "priya", "priya123", AttendanceStatus.HALF_DAY, BigDecimal.valueOf(0.5), "Morning shift only", WorkStatus.COMPLETED, 11.0310, 77.0210, "Safety earthing audit"),
            new EmployeeInfo("EMP006", "Karthik Raja", "+91 98765 43215", "karthik@rnipeksha.com", "19 Sathy Road, Saravanampatti, Coimbatore", LocalDate.of(2024, 4, 18), BigDecimal.valueOf(600.00), "+91 98765 00006", "karthik", "karthik123", AttendanceStatus.ABSENT, BigDecimal.ZERO, "Family function", null, null, null, null),
            new EmployeeInfo("EMP007", "Anand Natarajan", "+91 98765 43216", "anand@rnipeksha.com", "54 Bharathi Street, Saibaba Colony, Coimbatore", LocalDate.of(2022, 8, 12), BigDecimal.valueOf(850.00), "+91 98765 00007", "anand", "anand123", AttendanceStatus.PRESENT, BigDecimal.valueOf(1.0), "Transformer oil check", WorkStatus.WORKING, 11.0250, 76.9450, "11kV substation yard inspection"),
            new EmployeeInfo("EMP008", "Murugan Velu", "+91 98765 43217", "murugan@rnipeksha.com", "23 Mill Road, Podanur, Coimbatore", LocalDate.of(2023, 5, 25), BigDecimal.valueOf(700.00), "+91 98765 00008", "murugan", "murugan123", AttendanceStatus.PRESENT, BigDecimal.valueOf(1.0), "Cable trenching & laying", WorkStatus.WORKING, 10.9650, 76.9720, "Underground armor cable termination"),
            new EmployeeInfo("EMP009", "Dinesh Babu", "+91 98765 43218", "dinesh@rnipeksha.com", "82 Nehru Nagar, Kalapatti, Coimbatore", LocalDate.of(2023, 9, 14), BigDecimal.valueOf(600.00), "+91 98765 00009", "dinesh", "dinesh123", AttendanceStatus.PRESENT, BigDecimal.valueOf(1.0), "Apartment DB box dressing", WorkStatus.COMPLETED, 11.0620, 77.0450, "Apartment main distribution box"),
            new EmployeeInfo("EMP010", "Selvam Thangavel", "+91 98765 43219", "selvam@rnipeksha.com", "17 Raja Street, Town Hall, Coimbatore", LocalDate.of(2021, 6, 1), BigDecimal.valueOf(750.00), "+91 98765 00010", "selvam", "selvam123", AttendanceStatus.PRESENT, BigDecimal.valueOf(1.0), "3-Phase Induction motor repair", WorkStatus.WORKING, 10.9950, 76.9580, "Textile loom motor rewiring"),
            new EmployeeInfo("EMP011", "Vignesh Krishnan", "+91 98765 43220", "vignesh@rnipeksha.com", "90 Vadavalli Main Rd, Vadavalli, Coimbatore", LocalDate.of(2024, 1, 10), BigDecimal.valueOf(800.00), "+91 98765 00011", "vignesh", "vignesh123", AttendanceStatus.PRESENT, BigDecimal.valueOf(1.0), "Smart switchboard setup", WorkStatus.WORKING, 11.0200, 76.9050, "Villa automation & smart relays"),
            new EmployeeInfo("EMP012", "Deepak Raj", "+91 98765 43221", "deepak@rnipeksha.com", "41 Thudiyalur Road, Thudiyalur, Coimbatore", LocalDate.of(2024, 3, 5), BigDecimal.valueOf(650.00), "+91 98765 00012", "deepak", "deepak123", AttendanceStatus.HALF_DAY, BigDecimal.valueOf(0.5), "Site ceiling piping", WorkStatus.COMPLETED, 11.0800, 76.9600, "Commercial building PVC conduit layout")
        };

        for (EmployeeInfo info : crew) {
            Employee emp = ensureEmployee(info);
            ensureUser(emp, info.username, info.password);
            ensureAttendance(emp.getId(), today, info.todayStatus, info.todayShifts, info.todayNotes);
            ensurePastAttendance(emp.getId(), today);
            ensureWorkLog(emp.getId(), today, info.workStatus, info.lat, info.lng, info.siteNote);
            ensureSalary(emp, currentMonth);
        }

        logger.info("All 12 Electrician Employees verified and synchronized successfully.");
    }

    private Employee ensureEmployee(EmployeeInfo info) {
        Optional<Employee> existing = employeeRepository.findByEmployeeCode(info.code);
        if (existing.isPresent()) {
            return existing.get();
        }
        Employee employee = new Employee(info.code, info.name, info.phone, info.email, info.address,
                info.joiningDate, info.salaryPerShift, info.emergencyContact, EmployeeStatus.ACTIVE);
        return employeeRepository.save(employee);
    }

    private void ensureUser(Employee employee, String username, String rawPassword) {
        if (!userRepository.existsByUsername(username)) {
            User user = new User(username, passwordEncoder.encode(rawPassword), Role.ROLE_EMPLOYEE, employee.getId());
            userRepository.save(user);
        }
    }

    private void ensureAttendance(Long empId, LocalDate date, AttendanceStatus status, BigDecimal shifts, String notes) {
        if (!attendanceRepository.existsByEmployeeIdAndAttendanceDate(empId, date)) {
            Attendance a = new Attendance(empId, date, status, shifts, notes);
            if (status == AttendanceStatus.PRESENT) {
                a.setWorkStartTime(LocalTime.of(8, 30));
                a.setWorkEndTime(LocalTime.of(17, 30));
            } else if (status == AttendanceStatus.HALF_DAY) {
                a.setWorkStartTime(LocalTime.of(8, 30));
                a.setWorkEndTime(LocalTime.of(13, 0));
            }
            attendanceRepository.save(a);
        }
    }

    private void ensurePastAttendance(Long empId, LocalDate today) {
        for (int i = 1; i <= 8; i++) {
            LocalDate pastDate = today.minusDays(i);
            if (!attendanceRepository.existsByEmployeeIdAndAttendanceDate(empId, pastDate)) {
                Attendance a = new Attendance(empId, pastDate, AttendanceStatus.PRESENT, BigDecimal.valueOf(1.0), "Regular job shift");
                a.setWorkStartTime(LocalTime.of(8, 30));
                a.setWorkEndTime(LocalTime.of(17, 30));
                attendanceRepository.save(a);
            }
        }
    }

    private void ensureWorkLog(Long empId, LocalDate today, WorkStatus status, Double lat, Double lng, String siteNote) {
        if (status == null || lat == null) return;
        if (!workLogRepository.findByEmployeeIdAndWorkDateOrderByStartTimeDesc(empId, today).isEmpty()) {
            return;
        }

        LocalDateTime now = LocalDateTime.now(KOLKATA_ZONE);
        WorkLog w = new WorkLog(empId, today, now.minusHours(4).withMinute(15), lat, lng, siteNote);
        w.setStatus(status);
        if (status == WorkStatus.COMPLETED) {
            w.setEndTime(now.minusHours(1).withMinute(20));
            w.setEndLatitude(lat + 0.0005);
            w.setEndLongitude(lng + 0.0005);
        }
        workLogRepository.save(w);
    }

    private void ensureSalary(Employee emp, String currentMonth) {
        if (salaryRecordRepository.findByEmployeeIdAndSalaryMonth(emp.getId(), currentMonth).isEmpty()) {
            SalaryRecord sr = new SalaryRecord(emp.getId(), currentMonth, BigDecimal.valueOf(18.0), emp.getSalaryPerShift());
            sr.setBonus(BigDecimal.valueOf(500));
            sr.setAdvance(BigDecimal.valueOf(1000));
            sr.setDeduction(BigDecimal.ZERO);
            sr.setPaymentStatus(PaymentStatus.PENDING);
            sr.calculateSalary();
            salaryRecordRepository.save(sr);
        }
    }

    private static class EmployeeInfo {
        String code;
        String name;
        String phone;
        String email;
        String address;
        LocalDate joiningDate;
        BigDecimal salaryPerShift;
        String emergencyContact;
        String username;
        String password;
        AttendanceStatus todayStatus;
        BigDecimal todayShifts;
        String todayNotes;
        WorkStatus workStatus;
        Double lat;
        Double lng;
        String siteNote;

        EmployeeInfo(String code, String name, String phone, String email, String address,
                     LocalDate joiningDate, BigDecimal salaryPerShift, String emergencyContact,
                     String username, String password, AttendanceStatus todayStatus,
                     BigDecimal todayShifts, String todayNotes, WorkStatus workStatus,
                     Double lat, Double lng, String siteNote) {
            this.code = code;
            this.name = name;
            this.phone = phone;
            this.email = email;
            this.address = address;
            this.joiningDate = joiningDate;
            this.salaryPerShift = salaryPerShift;
            this.emergencyContact = emergencyContact;
            this.username = username;
            this.password = password;
            this.todayStatus = todayStatus;
            this.todayShifts = todayShifts;
            this.todayNotes = todayNotes;
            this.workStatus = workStatus;
            this.lat = lat;
            this.lng = lng;
            this.siteNote = siteNote;
        }
    }
}
