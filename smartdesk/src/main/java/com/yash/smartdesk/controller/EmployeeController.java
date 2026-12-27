
package com.yash.smartdesk.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/employee")
public class EmployeeController {

    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public Map<String, String> employeeDashboard() {

        return Map.of(
                "message", "Welcome to SmartDesk Employee Dashboard!",
                "access", "EMPLOYEE",
                "status", "Authorized"
        );
    }
}
