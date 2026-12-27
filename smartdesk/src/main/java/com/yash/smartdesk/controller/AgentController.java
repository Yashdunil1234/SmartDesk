
package com.yash.smartdesk.controller;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/agent")
public class AgentController {

    @GetMapping("/dashboard")
    @PreAuthorize("hasAnyRole('ADMIN', 'AGENT')")
    public Map<String, String> agentDashboard() {

        return Map.of(
                "message", "Welcome to SmartDesk Agent Dashboard!",
                "access", "ADMIN or AGENT",
                "status", "Authorized"
        );
    }
}
