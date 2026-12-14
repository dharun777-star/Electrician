# -------------------------------------------------------------
# Stage 1: Build the React frontend
# -------------------------------------------------------------
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend

COPY frontend/package*.json ./
RUN npm install --no-audit --no-fund

COPY frontend/ ./
RUN npm run build

# -------------------------------------------------------------
# Stage 2: Build the Spring Boot backend with official Maven 3.9 + Java 21
# -------------------------------------------------------------
FROM maven:3.9.9-eclipse-temurin-21 AS backend-builder
WORKDIR /app/backend

COPY backend/pom.xml ./
COPY backend/src ./src

# Replace embedded static assets with freshly built frontend dist
RUN rm -rf ./src/main/resources/static/*
COPY --from=frontend-builder /app/frontend/dist ./src/main/resources/static

# Build standalone production executable JAR with memory limit for cloud builders
ENV MAVEN_OPTS="-Xmx512m -XX:+TieredCompilation -XX:TieredStopAtLevel=1"
RUN mvn -B --no-transfer-progress clean package -DskipTests

# -------------------------------------------------------------
# Stage 3: Production Runtime (Optimized for Render Free Tier 512MB RAM)
# -------------------------------------------------------------
FROM eclipse-temurin:21-jre-jammy AS runner
WORKDIR /app

RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser

COPY --from=backend-builder /app/backend/target/*.jar app.jar
RUN chown appuser:appgroup app.jar

USER appuser

ENV PORT=8080
ENV TZ=Asia/Kolkata
ENV JAVA_OPTS="-Xms64m -Xmx224m -XX:MaxMetaspaceSize=144m -XX:ReservedCodeCacheSize=48m -Xss256k -XX:+UseSerialGC"

EXPOSE 8080

ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -Djava.security.egd=file:/dev/./urandom -Duser.timezone=Asia/Kolkata -jar app.jar"]
