package com.fitness.userservice.services;

import com.fitness.userservice.UserRepository;
import com.fitness.userservice.dto.RegisterRequest;
import com.fitness.userservice.dto.UserResponse;
import com.fitness.userservice.models.User;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
@AllArgsConstructor
@Slf4j
public class UserService {
    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;

    public UserResponse register(RegisterRequest request) {

        if(repository.existsByEmail(request.getEmail())){
            User existingUser= repository.findByEmail(request.getEmail());
            // Link the existing account to the current Keycloak id (it may be missing,
            // or Keycloak may have issued a new id). Otherwise validation by keycloakId
            // keeps failing and the user can never create activities.
            if (request.getKeycloakId() != null
                    && !request.getKeycloakId().equals(existingUser.getKeycloakId())) {
                log.info("Updating keycloakId for existing user {}", existingUser.getEmail());
                existingUser.setKeycloakId(request.getKeycloakId());
                existingUser = repository.save(existingUser);
            }
            return toResponse(existingUser);
        }
        User user = new User();
        user.setEmail(request.getEmail());
        user.setFirstname(request.getFirstname());
        user.setKeycloakId(request.getKeycloakId());
        user.setLastname(request.getLastname());
        // Never store plain-text passwords
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        return toResponse(repository.save(user));
    }

    /** Returns the profile only if it belongs to the caller (identified by Keycloak id). */
    public Optional<UserResponse> getUserProfile(String userId, String currentKeycloakId) {
        return repository.findById(userId)
                .filter(user -> currentKeycloakId != null && currentKeycloakId.equals(user.getKeycloakId()))
                .map(this::toResponse);
    }

    public Boolean existByUserId(String userId) {
        log.info("Calling User Service for {}", userId);
        return repository.existsByKeycloakId(userId);
    }

    // The password (even hashed) is intentionally never included in responses.
    private UserResponse toResponse(User user) {
        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setKeycloakId(user.getKeycloakId());
        response.setEmail(user.getEmail());
        response.setFirstname(user.getFirstname());
        response.setLastname(user.getLastname());
        response.setCreatedAt(user.getCreatedAt());
        response.setUpdatedAt(user.getUpdatedAt());
        return response;
    }
}
