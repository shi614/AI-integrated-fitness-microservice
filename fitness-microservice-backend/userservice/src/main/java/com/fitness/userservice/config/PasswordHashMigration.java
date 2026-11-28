package com.fitness.userservice.config;

import com.fitness.userservice.UserRepository;
import com.fitness.userservice.models.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * One-time, idempotent migration: hashes any passwords that were stored in plain
 * text before BCrypt was introduced. Already-hashed values (starting with "$2") are skipped.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class PasswordHashMigration implements ApplicationRunner {
    private final UserRepository repository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        List<User> plainText = repository.findAll().stream()
                .filter(user -> user.getPassword() != null && !user.getPassword().startsWith("$2"))
                .toList();

        if (plainText.isEmpty()) {
            return;
        }

        plainText.forEach(user -> user.setPassword(passwordEncoder.encode(user.getPassword())));
        repository.saveAll(plainText);
        log.info("Hashed {} plain-text password(s)", plainText.size());
    }
}
