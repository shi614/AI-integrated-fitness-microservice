package com.fitness.gateway.user;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

/**
 * Calls user-service directly (via Eureka) to sync Keycloak users. Errors are logged and
 * propagated; KeycloakUserSyncFilter turns them into a 503 for the client.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {
    private final WebClient userServiceWebClient;

    public Mono<Boolean> validateUser(String userId){
        log.debug("Validating user {}", userId);
        return userServiceWebClient.get()
                .uri("/api/users/{userId}/validate", userId)
                .retrieve()
                .bodyToMono(Boolean.class)
                .doOnError(e -> log.error("User validation call failed for {}: {}", userId, e.getMessage()));
    }

    public Mono<UserResponse> registerUser(RegisterRequest registerRequest) {
        log.info("Registering user {}", registerRequest.getEmail());
        return userServiceWebClient.post()
                .uri("/api/users/register")
                .bodyValue(registerRequest)
                .retrieve()
                .bodyToMono(UserResponse.class)
                .doOnError(e -> log.error("User registration call failed for {}: {}",
                        registerRequest.getEmail(), e.getMessage()));
    }
}
