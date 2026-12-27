
package com.yash.smartdesk.controller;

import com.yash.smartdesk.dto.AuthResponse;
import com.yash.smartdesk.dto.LoginRequest;
import com.yash.smartdesk.dto.RegisterRequest;

import com.yash.smartdesk.entity.User;
import com.yash.smartdesk.service.UserService;
import com.yash.smartdesk.service.JwtService;
import com.yash.smartdesk.service.CustomUserDetailsService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;

    public AuthController(
            UserService userService,
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            CustomUserDetailsService userDetailsService) {

        this.userService = userService;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    // REGISTER API
    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestBody RegisterRequest request) {

        if (request.getFullName() == null ||
                request.getFullName().isBlank() ||
                request.getEmail() == null ||
                request.getEmail().isBlank() ||
                request.getPassword() == null ||
                request.getPassword().isBlank()) {

            return ResponseEntity.badRequest()
                    .body("All fields are required");
        }

        try {
            String email = request.getEmail()
                    .trim()
                    .toLowerCase();

            User user = userService.registerUser(
                    request.getFullName().trim(),
                    email,
                    request.getPassword()
            );

            AuthResponse response = new AuthResponse(
                    "Registration successful",
                    null,
                    user.getId(),
                    user.getFullName(),
                    user.getEmail(),
                    user.getRole().name()
            );

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(response);

        } catch (IllegalArgumentException e) {

            return ResponseEntity
                    .status(HttpStatus.CONFLICT)
                    .body(e.getMessage());
        }
    }

    // LOGIN API
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request) {

        if (request.getEmail() == null ||
                request.getEmail().isBlank() ||
                request.getPassword() == null ||
                request.getPassword().isBlank()) {

            return ResponseEntity.badRequest()
                    .body("Email and password are required");
        }

        try {
            String email = request.getEmail()
                    .trim()
                    .toLowerCase();

            // Authenticate email and password
            Authentication authentication =
                    authenticationManager.authenticate(
                            new UsernamePasswordAuthenticationToken(
                                    email,
                                    request.getPassword()
                            )
                    );

            // Get authenticated user details
            UserDetails userDetails =
                    (UserDetails) authentication.getPrincipal();

            // Generate JWT
            String token =
                    jwtService.generateToken(userDetails);

            // Get user information
            User user = userService.getUserByEmail(email);

            AuthResponse response = new AuthResponse(
                    "Login successful",
                    token,
                    user.getId(),
                    user.getFullName(),
                    user.getEmail(),
                    user.getRole().name()
            );

            return ResponseEntity.ok(response);

        } catch (org.springframework.security.core.AuthenticationException e) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Invalid email or password");
        }
    }
}
