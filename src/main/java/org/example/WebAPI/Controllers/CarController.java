package org.example.WebAPI.Controllers;

import org.example.AppDataAPI.TransportService;
import org.example.Class.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/car")
@Transactional
public class CarController {

    @Autowired
    private TransportService transportService;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllCars() {
        try {
            List<Map<String, Object>> transports = transportService.getAllTransports();
            return ResponseEntity.ok(transports);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Car> getCarById(@PathVariable Long id) {
        try {
            Transport transport = transportService.getEntityManager().find(Transport.class, id);
            if (transport instanceof Car) {
                return ResponseEntity.ok((Car) transport);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PatchMapping("/{id}")
    public ResponseEntity<Map<String, Object>> patchUpdate(@PathVariable Long id, @RequestBody Map<String, Object> updates) {
        try {
            Transport transport = transportService.getEntityManager().find(Transport.class, id);
            Car car = (transport instanceof Car) ? (Car) transport : null;
            if (car == null) {
                return ResponseEntity.notFound().build();
            }

            Map<String, Object> response = new HashMap<>();

            if (updates.containsKey("name")) {
                car.setName((String) updates.get("name"));
                response.put("name", updates.get("name"));
            }
            if (updates.containsKey("maxSpeed")) {
                car.setMaxSpeed(((Number) updates.get("maxSpeed")).intValue());
                response.put("maxSpeed", updates.get("maxSpeed"));
            }
            if (updates.containsKey("enabled")) {
                car.setEnabled((boolean) updates.get("enabled"));
                response.put("enabled", updates.get("enabled"));
            }
            if (updates.containsKey("engineType")) {
                car.setEngineType((String) updates.get("engineType"));
                response.put("engineType", updates.get("engineType"));
            }
            if (updates.containsKey("year")) {
                car.setYear((String) updates.get("year"));
                response.put("year", updates.get("year"));
            }
            if (updates.containsKey("doors")) {
                car.setDoors(((Number) updates.get("doors")).intValue());
                response.put("doors", updates.get("doors"));
            }
            if (updates.containsKey("country")) {
                car.setCountry((String) updates.get("country"));
                response.put("country", updates.get("country"));
            }
            if (updates.containsKey("garageId")) {
                Long garageId = updates.get("garageId") != null ? ((Number) updates.get("garageId")).longValue() : null;
                Garage garage = garageId != null ? transportService.getGarageRepository().findById(garageId).orElse(null) : null;
                car.setGarage(garage);
                response.put("garageId", garageId);
            }

            transportService.update(car);
            response.put("status", "success");
            response.put("message", "Car updated");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/call_method")
    public ResponseEntity<Map<String, Object>> callMethod(@RequestBody Map<String, Object> request) {
        try {
            Long id = ((Number) request.get("id")).longValue();
            Map<String, Object> methodInfoMap = (Map<String, Object>) request.get("methodInfo");
            String methodName = (String) methodInfoMap.get("methodName");

            Transport transport = transportService.getEntityManager().find(Transport.class, id);
            Car car = (transport instanceof Car) ? (Car) transport : null;
            if (car == null) return ResponseEntity.notFound().build();

            Map<String, Object> response = new HashMap<>();

            switch (methodName) {
                case "displayInfo":
                    response.put("status", "success");
                    response.put("data", car.displayInfo());
                    break;
                case "switchDevice":
                    car.switchDevice();
                    transportService.update(car);
                    response.put("status", "success");
                    response.put("message", "Car " + (car.isEnabled() ? "enabled" : "disabled"));
                    break;
                case "calculateFuelConsumption":
                    response.put("status", "success");
                    response.put("data", car.calculateFuelConsumption());
                    break;
                case "openDoors":
                    car.openDoors();
                    response.put("status", "success");
                    response.put("message", "Doors opened");
                    break;
                case "playMusic":
                    car.playMusic();
                    response.put("status", "success");
                    response.put("message", "Music playing");
                    break;
                default:
                    response.put("status", "error");
                    response.put("message", "Unknown method: " + methodName);
                    return ResponseEntity.badRequest().body(response);
            }
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("status", "error", "message", e.getMessage()));
        }
    }

    @PostMapping("/call_method/upgradeEngine")
    public ResponseEntity<Map<String, Object>> upgradeEngine(@RequestBody Map<String, Object> request) {
        try {
            Long id = ((Number) request.get("id")).longValue();
            String newEngineType = (String) request.get("newEngineType");

            Transport transport = transportService.getEntityManager().find(Transport.class, id);
            Car car = (transport instanceof Car) ? (Car) transport : null;
            if (car == null) return ResponseEntity.notFound().build();

            boolean success = car.upgradeEngine(newEngineType);
            if (success) {
                transportService.update(car);
                return ResponseEntity.ok(Map.of("status", "success", "message", "Engine upgraded to " + newEngineType));
            } else {
                return ResponseEntity.ok(Map.of("status", "error", "message", "Failed to upgrade engine"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("status", "error", "message", e.getMessage()));
        }
    }

    @PostMapping("/create")
    public ResponseEntity<Car> createCar(@RequestBody Map<String, Object> data) {
        try {
            String name = (String) data.get("name");
            String engineType = (String) data.get("engineType");
            int doors = ((Number) data.get("doors")).intValue();
            Long garageId = data.get("garageId") != null ? ((Number) data.get("garageId")).longValue() : null;
            Garage garage = garageId != null ? transportService.getGarageRepository().findById(garageId).orElse(null) : null;
            Car car = new Car(name, engineType, doors, garage);
            transportService.createCar(car);
            return ResponseEntity.status(HttpStatus.CREATED).body(car);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/create-empty")
    public ResponseEntity<Car> createCarEmpty(@RequestBody Map<String, Object> data) {
        try {
            Car car = new Car();
            if (data.containsKey("name")) car.setName((String) data.get("name"));
            if (data.containsKey("maxSpeed")) car.setMaxSpeed(((Number) data.get("maxSpeed")).intValue());
            Long garageId = data.get("garageId") != null ? ((Number) data.get("garageId")).longValue() : null;
            Garage garage = garageId != null ? transportService.getGarageRepository().findById(garageId).orElse(null) : null;
            car.setGarage(garage);
            transportService.createCar(car);
            return ResponseEntity.status(HttpStatus.CREATED).body(car);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/create-full")
    public ResponseEntity<Car> createCarFull(@RequestBody Map<String, Object> data) {
        try {
            String name = (String) data.get("name");
            int maxSpeed = ((Number) data.getOrDefault("maxSpeed", 0)).intValue();
            boolean enabled = (boolean) data.getOrDefault("enabled", false);
            String engineType = (String) data.get("engineType");
            String year = (String) data.getOrDefault("year", "2024");
            int doors = ((Number) data.get("doors")).intValue();
            String country = (String) data.getOrDefault("country", "Germany");
            Long garageId = data.get("garageId") != null ? ((Number) data.get("garageId")).longValue() : null;
            Garage garage = garageId != null ? transportService.getGarageRepository().findById(garageId).orElse(null) : null;
            Car car = new Car(name, maxSpeed, enabled, engineType, year, doors, country, garage);
            transportService.createCar(car);
            return ResponseEntity.status(HttpStatus.CREATED).body(car);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCar(@PathVariable Long id) {
        try {
            Transport transport = transportService.getEntityManager().find(Transport.class, id);
            if (transport instanceof Car) {
                transportService.delete(id);
                return ResponseEntity.noContent().build();
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}