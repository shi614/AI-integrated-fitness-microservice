package com.fitness.gateway;

import com.fitness.gateway.user.RegisterRequest;
import com.fitness.gateway.user.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.server.WebFilter;
import org.springframework.web.server.WebFilterChain;
import reactor.core.publisher.Mono;

import java.util.Optional;

/**
 * Runs after Spring Security has validated the JWT. The user id forwarded to
 * downstream services is always taken from the token's "sub" claim; any
 * X-User-ID header supplied by the client is discarded so it cannot be spoofed.
 */
@Component
@Slf4j
@RequiredArgsConstructor
public class KeycloakUserSyncFilter implements WebFilter {
    private static final String USER_ID_HEADER = "X-User-ID";

    private final UserService userService;

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, WebFilterChain chain) {
        return exchange.getPrincipal()
                .filter(JwtAuthenticationToken.class::isInstance)
                .cast(JwtAuthenticationToken.class)
                .map(auth -> Optional.of(auth.getToken()))
                .defaultIfEmpty(Optional.empty())
                .flatMap(jwt -> {
                    if (jwt.isEmpty()) {
                        // No authenticated user: never forward a client-supplied user id.
                        return chain.filter(withUserIdHeader(exchange, null));
                    }

                    Jwt token = jwt.get();
                    String userId = token.getSubject();

                    Mono<Void> syncUser = userService.validateUser(userId)
                            .flatMap(exists -> {
                                if (Boolean.TRUE.equals(exists)) {
                                    return Mono.empty();
                                }
                                log.info("User {} not found in user-service, registering", userId);
                                return userService.registerUser(toRegisterRequest(token)).then();
                            })
                            .then();

                    return syncUser
                            .then(Mono.just(true))
                            // Only sync failures are caught here, not errors from the routed request
                            .onErrorResume(e -> Mono.just(false))
                            .flatMap(synced -> synced
                                    ? chain.filter(withUserIdHeader(exchange, userId))
                                    : serviceUnavailable(exchange));
                });
    }

    private Mono<Void> serviceUnavailable(ServerWebExchange exchange) {
        exchange.getResponse().setStatusCode(HttpStatus.SERVICE_UNAVAILABLE);
        return exchange.getResponse().setComplete();
    }

    private ServerWebExchange withUserIdHeader(ServerWebExchange exchange, String userId) {
        ServerHttpRequest request = exchange.getRequest().mutate()
                .headers(headers -> {
                    headers.remove(USER_ID_HEADER);
                    if (userId != null) {
                        headers.set(USER_ID_HEADER, userId);
                    }
                })
                .build();
        return exchange.mutate().request(request).build();
    }

    private RegisterRequest toRegisterRequest(Jwt token) {
        RegisterRequest request = new RegisterRequest();
        request.setEmail(token.getClaimAsString("email"));
        request.setKeycloakId(token.getSubject());
        request.setFirstname(token.getClaimAsString("given_name"));
        request.setLastname(token.getClaimAsString("family_name"));
        request.setPassword("dummy@123123");
        return request;
    }
}
