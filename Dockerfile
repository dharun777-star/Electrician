# -------------------------------------------------------------
# Stage 1: Build the React frontend
# -------------------------------------------------------------
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend

COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build

# -------------------------------------------------------------
# Stage 2: Build the Spring Boot backend with embedded frontend
# -------------------------------------------------------------
FROM eclipse-temurin:21-jdk-alpine AS backend-builder
WORKDIR /app/backend
RUN apk add --no-cache maven

COPY backend/pom.xml ./
COPY backend/src ./src

# Copy built frontend static assets into Spring Boot resources
COPY --from=frontend-builder /app/frontend/dist ./src/main/resources/static

# Build standalone production executable JAR
RUN mvn clean package -DskipTests

# -------------------------------------------------------------
# Stage 3: Production Runtime
# -------------------------------------------------------------
FROM eclipse-temurin:21-jre-alpine AS runner
WORKDIR /app

RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Copy packaged jar from backend builder stage
COPY --from=backend-builder /app/backend/target/*.jar app.jar

RUN chown -R appuser:appgroup /app
USER appuser

ENV PORT=8080
ENV TZ=Asia/Kolkata

EXPOSE 8080

ENTRYPOINT ["java", "-Djava.security.egd=file:/dev/./urandom", "-Duser.timezone=Asia/Kolkata", "-jar", "app.jar"]
