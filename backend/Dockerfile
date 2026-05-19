# Stage 1: Build the application
FROM eclipse-temurin:17-jdk-alpine AS build
WORKDIR /app

# Copy the Maven wrapper and project files
COPY mvnw .
COPY .mvn .mvn
COPY pom.xml .
COPY src src

# Grant execution rights to the Maven wrapper and compile the code
RUN chmod +x ./mvnw
RUN ./mvnw clean package -DskipTests

# Stage 2: Create the minimal production image
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Copy ONLY the compiled .jar file from the build stage
COPY --from=build /app/target/*.jar app.jar

# Expose the Tomcat port
EXPOSE 8080

# Command to run the Java application
CMD ["java", "-jar", "app.jar"]