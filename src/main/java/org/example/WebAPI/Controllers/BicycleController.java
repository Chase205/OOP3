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
@RequestMapping("/api/bicycle")
@Transactional
public class BicycleController {

    @Autowired
    private TransportService transportService;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllBicycles() {
        try {
            List<Map<String, Object>> transports = transportService.getAllTransports();
            return ResponseEntity.ok(transports);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Bicycle> getBicycleById(@PathVariable Long id) {
        try {
            Transport transport = transportService.getEntityManager().find(Transport.class, id);
            if (transport instanceof Bicycle) {
                return ResponseEntity.ok((Bicycle) transport);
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
            Bicycle bicycle = (transport instanceof Bicycle) ? (Bicycle) transport : null;
            if (bicycle == null) return ResponseEntity.notFound().build();

            Map<String, Object> response = new HashMap<>();

            if (updates.containsKey("name")) {
                bicycle.setName((String) updates.get("name"));
                response.put("name", updates.get("name"));
            }
            if (updates.containsKey("maxSpeed")) {
                bicycle.setMaxSpeed(((Number) updates.get("maxSpeed")).intValue());
                response.put("maxSpeed", updates.get("maxSpeed"));
            }
            if (updates.containsKey("enabled")) {
                bicycle.setEnabled((boolean) updates.get("enabled"));
                response.put("enabled", updates.get("enabled"));
            }
            if (updates.containsKey("bicycleType")) {
                bicycle.setBicycleType((String) updates.get("bicycleType"));
                response.put("bicycleType", updates.get("bicycleType"));
            }
            if (updates.containsKey("gearCount")) {
                bicycle.setGearCount(((Number) updates.get("gearCount")).intValue());
                response.put("gearCount", updates.get("gearCount"));
            }
            if (updates.containsKey("humanPowered")) {
                bicycle.setHumanPowered((boolean) updates.get("humanPowered"));
                response.put("humanPowered", updates.get("humanPowered"));
            }
            if (updates.containsKey("country")) {
                bicycle.setCountry((String) updates.get("country"));
                response.put("country", updates.get("country"));
            }
            if (updates.containsKey("garageId")) {
                Long garageId = updates.get("garageId") != null ? ((Number) updates.get("garageId")).longValue() : null;
                Garage garage = garageId != null ? transportService.getGarageRepository().findById(garageId).orElse(null) : null;
                bicycle.setGarage(garage);
                response.put("garageId", garageId);
            }

            transportService.update(bicycle);
            response.put("status", "success");
            response.put("message", "Bicycle updated");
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
            Bicycle bicycle = (transport instanceof Bicycle) ? (Bicycle) transport : null;
            if (bicycle == null) return ResponseEntity.notFound().build();

            Map<String, Object> response = new HashMap<>();

            switch (methodName) {
                case "displayInfo":
                    response.put("status", "success");
                    response.put("data", bicycle.displayInfo());
                    break;
                case "switchDevice":
                    bicycle.switchDevice();
                    transportService.update(bicycle);
                    response.put("status", "success");
                    response.put("message", "Bicycle " + (bicycle.isEnabled() ? "enabled" : "disabled"));
                    break;
                case "calculateFuelConsumption":
                    response.put("status", "success");
                    response.put("data", bicycle.calculateFuelConsumption());
                    break;
                case "ringBell":
                    bicycle.ringBell();
                    response.put("status", "success");
                    response.put("message", "Ring-ring!");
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

    @PostMapping("/call_method/adjustGears")
    public ResponseEntity<Map<String, Object>> adjustGears(@RequestBody Map<String, Object> request) {
        try {
            Long id = ((Number) request.get("id")).longValue();
            int newGearCount = ((Number) request.get("newGearCount")).intValue();

            Transport transport = transportService.getEntityManager().find(Transport.class, id);
            Bicycle bicycle = (transport instanceof Bicycle) ? (Bicycle) transport : null;
            if (bicycle == null) return ResponseEntity.notFound().build();

            boolean success = bicycle.adjustGears(newGearCount);
            if (success) {
                transportService.update(bicycle);
                return ResponseEntity.ok(Map.of("status", "success", "message", "Gears adjusted to " + newGearCount));
            } else {
                return ResponseEntity.ok(Map.of("status", "error", "message", "Failed to adjust gears"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("status", "error", "message", e.getMessage()));
        }
    }

    @PostMapping("/create")
    public ResponseEntity<Bicycle> createBicycle(@RequestBody Map<String, Object> data) {
        try {
            String name = (String) data.get("name");
            String bicycleType = (String) data.get("bicycleType");
            int gearCount = ((Number) data.get("gearCount")).intValue();
            Long garageId = data.get("garageId") != null ? ((Number) data.get("garageId")).longValue() : null;
            Garage garage = garageId != null ? transportService.getGarageRepository().findById(garageId).orElse(null) : null;
            Bicycle bicycle = new Bicycle(name, bicycleType, gearCount, garage);
            transportService.createBicycle(bicycle);
            return ResponseEntity.status(HttpStatus.CREATED).body(bicycle);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/create-empty")
    public ResponseEntity<Bicycle> createBicycleEmpty(@RequestBody Map<String, Object> data) {
        try {
            Bicycle bicycle = new Bicycle();
            if (data.containsKey("name")) bicycle.setName((String) data.get("name"));
            if (data.containsKey("maxSpeed")) bicycle.setMaxSpeed(((Number) data.get("maxSpeed")).intValue());
            Long garageId = data.get("garageId") != null ? ((Number) data.get("garageId")).longValue() : null;
            Garage garage = garageId != null ? transportService.getGarageRepository().findById(garageId).orElse(null) : null;
            bicycle.setGarage(garage);
            transportService.createBicycle(bicycle);
            return ResponseEntity.status(HttpStatus.CREATED).body(bicycle);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/create-full")
    public ResponseEntity<Bicycle> createBicycleFull(@RequestBody Map<String, Object> data) {
        try {
            String name = (String) data.get("name");
            int maxSpeed = ((Number) data.getOrDefault("maxSpeed", 0)).intValue();
            boolean enabled = (boolean) data.getOrDefault("enabled", false);
            boolean humanPowered = (boolean) data.getOrDefault("humanPowered", true);
            String bicycleType = (String) data.get("bicycleType");
            int gearCount = ((Number) data.get("gearCount")).intValue();
            String country = (String) data.getOrDefault("country", "China");
            Long garageId = data.get("garageId") != null ? ((Number) data.get("garageId")).longValue() : null;
            Garage garage = garageId != null ? transportService.getGarageRepository().findById(garageId).orElse(null) : null;
            Bicycle bicycle = new Bicycle(name, maxSpeed, enabled, humanPowered, bicycleType, gearCount, country, garage);
            transportService.createBicycle(bicycle);
            return ResponseEntity.status(HttpStatus.CREATED).body(bicycle);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBicycle(@PathVariable Long id) {
        try {
            Transport transport = transportService.getEntityManager().find(Transport.class, id);
            if (transport instanceof Bicycle) {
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