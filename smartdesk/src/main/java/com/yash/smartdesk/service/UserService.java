
package com.yash.smartdesk.service;

import com.yash.smartdesk.dto.UserRequest;
import com.yash.smartdesk.entity.User;
import com.yash.smartdesk.enums.Role;
import com.yash.smartdesk.exception.ResourceNotFoundException;
import com.yash.smartdesk.repository.UserRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // Constructor injection
    public UserService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Public registration: always creates EMPLOYEE
    @Transactional
    public User registerUser(
            String fullName,
            String email,
            String password) {

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                    "Email is already registered!"
            );
        }

        User user = new User();

        user.setFullName(fullName);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(Role.EMPLOYEE);
        user.setEnabled(true);

        return userRepository.save(user);
    }

    // Get user by ID
    public User getUserById(Long id) {

        return userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with ID: " + id
                        )
                );
    }

    // Get user by email
    public User getUserByEmail(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with email: " + email
                        )
                );
    }

    // Get all users
    public List<User> getAllUsers() {

        return userRepository.findAll();
    }

    // Admin creates a new user
    @Transactional
    public User createUser(UserRequest request) {

        if (userRepository.existsByEmail(request.email())) {
            throw new IllegalArgumentException(
                    "Email is already registered!"
            );
        }

        User user = new User();

        user.setFullName(request.fullName());
        user.setEmail(request.email());
        user.setPassword(
                passwordEncoder.encode(request.password())
        );
        user.setRole(request.role());
        user.setEnabled(true);

        return userRepository.save(user);
    }

    // Admin updates an existing user
    @Transactional
    public User updateUser(Long id, UserRequest request) {

        User user = getUserById(id);

        boolean emailChanged =
                !user.getEmail().equalsIgnoreCase(request.email());

        if (emailChanged &&
                userRepository.existsByEmail(request.email())) {

            throw new IllegalArgumentException(
                    "Email is already registered!"
            );
        }

        user.setFullName(request.fullName());
        user.setEmail(request.email());
        user.setPassword(
                passwordEncoder.encode(request.password())
        );
        user.setRole(request.role());

        return userRepository.save(user);
    }

    // Admin enables or disables a user account
    @Transactional
    public User updateUserEnabled(Long id, boolean enabled) {

        User user = getUserById(id);

        user.setEnabled(enabled);

        return userRepository.save(user);
    }

    // Admin deletes a user
    @Transactional
    public void deleteUser(Long id) {

        User user = getUserById(id);

        userRepository.delete(user);
    }
}
