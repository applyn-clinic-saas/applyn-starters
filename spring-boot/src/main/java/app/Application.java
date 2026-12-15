package app;

import java.util.Map;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@SpringBootApplication
@RestController
public class Application {
  public static void main(String[] args) {
    SpringApplication.run(Application.class, args);
  }

  @GetMapping("/")
  public String home() {
    return "<h1>Spring Boot is running</h1><p>Edit Application.java and push: Applyn Cloud deploys it.</p>";
  }

  @GetMapping("/health")
  public Map<String, Boolean> health() {
    return Map.of("ok", true);
  }
}
