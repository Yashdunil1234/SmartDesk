
package com.yash.smartdesk.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import org.springframework.security.core.Authentication;

import java.util.Map;

@RestController
@RequestMapping("/api/test")
public class TestController {

    @GetMapping("/protected")
    public Map<String, Object> protectedApi(
            Authentication authentication) {

        return Map.of(
                "message", "JWT authentication successful!",
                "email", authentication.getName(),
                "authorities", authentication.getAuthorities()
        );
    }
}
