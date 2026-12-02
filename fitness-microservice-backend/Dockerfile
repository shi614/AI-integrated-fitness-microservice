# One Dockerfile for every Spring Boot service. Build from this folder with:
#   docker build --build-arg SERVICE=gateway -t fitness-gateway .
FROM maven:3.9-eclipse-temurin-21 AS build
ARG SERVICE
WORKDIR /build
COPY ${SERVICE}/pom.xml .
COPY ${SERVICE}/src ./src
# The cache mount keeps downloaded dependencies between builds.
RUN --mount=type=cache,target=/root/.m2 \
    mvn -q -B -DskipTests package && cp target/*.jar /build/app.jar

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /build/app.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]
