-- Runs once, when the Postgres volume is first created.
-- "fitness-micro-user" (User Service) is created from POSTGRES_DB; Keycloak gets its own database.
CREATE DATABASE keycloak;
