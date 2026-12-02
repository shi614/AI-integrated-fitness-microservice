🏋️ AI-Integrated Fitness Microservice

An AI-powered Fitness Tracking Platform built using Spring Boot Microservices, React, Apache Kafka, Eureka Service Discovery, API Gateway, JWT Authentication, and Gemini AI.

🚀 Overview

This project helps users track their fitness activities and receive AI-generated fitness recommendations based on their workout history.

The application follows a Microservices Architecture, making it scalable, maintainable, and production-ready.

---
✨ Features
 👤 User Management

* User Registration
* User Authentication
* JWT-based Security
* User Profile Management

🏃 Activity Tracking

* Add Fitness Activities
* Track Workout Duration
* Monitor Calories Burned
* View Activity History
 🤖 AI Recommendations
* Personalized Fitness Suggestions
* Gemini AI Integration
* Activity-Based Recommendations
  ⚡ Microservices Architecture
* API Gateway
* Service Discovery (Eureka)
* Event-Driven Communication using Kafka
* Independent Service Deployment
🏗️ System Architecture

Frontend (React)
↓
API Gateway
↓
├── User Service
├── Activity Service
└── AI Service
↓
Apache Kafka
↓
Gemini AI

🛠️ Tech Stack

### Backend

* Java
* Spring Boot
* Spring Security
* Spring Cloud Gateway
* Spring WebFlux
* Eureka Server
* Apache Kafka
* JWT Authentication
* Maven

### Frontend

* React.js (Vite)
* Material UI
* Redux Toolkit
* Axios
* Keycloak login (OAuth2 + PKCE)

### AI Integration

* Google Gemini API

### Database

* PostgreSQL (User Service)
* MongoDB (Activity Service and AI Service)

---

## 📂 Project Structure

```
AI-Integrated-Fitness-Microservice
├── fitness-microservice-backend
│   ├── configserver      # Spring Cloud Config Server – central config for all services
│   ├── eureka            # Eureka service registry
│   ├── gateway           # API Gateway – JWT validation, routing, user sync
│   ├── userservice       # Users (PostgreSQL)
│   ├── activityservice   # Activities (MongoDB), publishes events to Kafka
│   ├── aiservice         # Consumes Kafka events, calls Gemini (MongoDB)
│   └── keycloak          # Exported Keycloak "fitness" realm
└── fitness-microservice-frontend
    └── fitness-frontend  # React + Vite app
```

---

## 🔄 Workflow

1. User registers and logs in.
2. JWT token is generated.
3. User adds fitness activities.
4. Activity Service stores activity data.
5. Activity events are published to Kafka.
6. AI Service consumes Kafka messages.
7. Gemini AI generates personalized recommendations.
8. Recommendations are displayed to the user.

---

## 🚀 Getting Started

### Prerequisites

* Java 21
* Node.js 20+
* Docker (for Kafka and Keycloak)
* MongoDB running on `localhost:27017`
* PostgreSQL running on `localhost:5432`
* A Google Gemini API key ([get one here](https://aistudio.google.com/apikey))

### 1. Create the PostgreSQL database

User Service stores users in a database called `fitness-micro-user`:

```sql
CREATE DATABASE "fitness-micro-user";
```

The connection username and password are in
`fitness-microservice-backend/configserver/src/main/resources/config/user-service.yml`.
Change them to match your local PostgreSQL. The tables are created automatically.

### 2. Start Kafka

```bash
docker run -d --name kafka -p 9092:9092 apache/kafka:4.3.0
```

The `activity-events` topic is created automatically the first time an activity is added.

### 3. Start Keycloak and import the realm

The app uses a Keycloak realm called `fitness`. Its settings are in
[`fitness-microservice-backend/keycloak/fitness-realm.json`](fitness-microservice-backend/keycloak/fitness-realm.json).
Run this from the `fitness-microservice-backend` folder:

```bash
docker run -d --name keycloak -p 8181:8080 \
  -e KC_BOOTSTRAP_ADMIN_USERNAME=admin \
  -e KC_BOOTSTRAP_ADMIN_PASSWORD=<choose-a-password> \
  -v "$(pwd)/keycloak:/opt/keycloak/data/import" \
  quay.io/keycloak/keycloak:26.6.2 start-dev --import-realm
```

The export has no users. You create your account in the app (see step 7).
See [`keycloak/README.md`](fitness-microservice-backend/keycloak/README.md) for how to import into an existing Keycloak.

### 4. Add your Gemini API key

Create `fitness-microservice-backend/aiservice/.env`:

```properties
GEMINI_URL=https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent
GEMINI_KEY=your-api-key-here
```

This file is git-ignored, so never commit it. Without a key the app still works,
but AI Service saves a generic fallback recommendation instead of a real analysis.

### 5. Start the backend services

Start each service in its own terminal, **in this order**, waiting for each one to finish starting:

```bash
cd fitness-microservice-backend

cd configserver    && ./mvnw spring-boot:run   # 1. Config Server  :8888
cd eureka          && ./mvnw spring-boot:run   # 2. Eureka         :8761
cd userservice     && ./mvnw spring-boot:run   # 3. User Service   :8081
cd activityservice && ./mvnw spring-boot:run   # 4. Activity Svc   :8082
cd aiservice       && ./mvnw spring-boot:run   # 5. AI Service     :8083
cd gateway         && ./mvnw spring-boot:run   # 6. API Gateway    :8080
```

On Windows use `mvnw.cmd` instead of `./mvnw`. Config Server must be running first,
because every other service loads its configuration from it.
Open http://localhost:8761 to check that all four services are registered.

### 6. Start the frontend

```bash
cd fitness-microservice-frontend/fitness-frontend
npm install
npm run dev
```

### 7. Use the app

Open http://localhost:5173, click **LOGIN**, then click **Register** on the Keycloak page to
create an account. Add an activity and open it. The AI recommendation appears a few seconds later.

### Ports

| Component | Port |
|---|---|
| Frontend | 5173 |
| API Gateway | 8080 |
| User / Activity / AI Service | 8081 / 8082 / 8083 |
| Config Server | 8888 |
| Eureka | 8761 |
| Keycloak | 8181 |
| Kafka | 9092 |
| MongoDB / PostgreSQL | 27017 / 5432 |

---

## ☁️ Deployment

The whole stack runs with one `docker compose up -d --build`. See [DEPLOY.md](DEPLOY.md) for a free deployment on Oracle Cloud.

---

📸 Screenshots
<img width="1920" height="1200" alt="Screenshot (9)" src="https://github.com/user-attachments/assets/636fd15b-5743-4a50-addd-b42821d02475" />
<img width="1920" height="1200" alt="Screenshot (6)" src="https://github.com/user-attachments/assets/75cff835-1809-4830-8df7-4e46115b2635" />



## 🔮 Future Enhancements

* Nutrition Recommendations
* Goal Tracking
* Workout Analytics Dashboard
* Wearable Device Integration
* Email Notifications
* AI-based Health Insights

---

## 👨‍💻 Author

Shivi Chauhan

Passionate about Backend Development, Microservices, AI Integration, and Scalable Systems.

---

## ⭐ Support

If you found this project useful, please consider giving it a star.
