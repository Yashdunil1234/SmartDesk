
package com.yash.smartdesk.controller;

import com.yash.smartdesk.dto.UserRequest;
import com.yash.smartdesk.dto.UserResponse;
import com.yash.smartdesk.entity.User;
import com.yash.smartdesk.service.UserService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@PreAuthorize("hasRole('ADMIN')")
public class UserController {

    private final UserService userService;

    // Constructor injection
    public UserController(UserService userService) {
        this.userService = userService;
    }

    // 1. Get all users
    @GetMapping
    public List<UserResponse> getAllUsers() {

        return userService.getAllUsers()
                .stream()
                .map(UserResponse::from)
                .toList();
    }

    // 2. Get user by ID
    @GetMapping("/{id}")
    public UserResponse getUserById(@PathVariable Long id) {

        User user = userService.getUserById(id);

        return UserResponse.from(user);
    }

    // 3. Create new user
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UserResponse createUser(
            @Valid @RequestBody UserRequest request) {

        User user = userService.createUser(request);

        return UserResponse.from(user);
    }

    // 4. Update user
    @PutMapping("/{id}")
    public UserResponse updateUser(
            @PathVariable Long id,
            @Valid @RequestBody UserRequest request) {

        User user = userService.updateUser(id, request);

        return UserResponse.from(user);
    }

    // 5. Enable or disable user account
    @PatchMapping("/{id}/enabled")
    public UserResponse updateUserEnabled(
            @PathVariable Long id,
            @RequestParam boolean enabled) {

        User user = userService.updateUserEnabled(id, enabled);

        return UserResponse.from(user);
    }

    // 6. Delete user
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteUser(@PathVariable Long id) {

        userService.deleteUser(id);
    }
}
