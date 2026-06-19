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
@RequestMapping("/api/airplane")
@Transactional
public class AirplaneController {

    @Autowired
    private TransportService transportService;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllAirplanes() {
        try {
            List<Map<String, Object>> transports = transportService.getAllTransports();
            return ResponseEntity.ok(transports);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Airplane> getAirplaneById(@PathVariable Long id) {
        try {
            Transport transport = transportService.getEntityManager().find(Transport.class, id);
            if (transport instanceof Airplane) {
                return ResponseEntity.ok((Airplane) transport);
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
            Airplane airplane = (transport instanceof Airplane) ? (Airplane) transport : null;
            if (airplane == null) return ResponseEntity.notFound().build();

            Map<String, Object> response = new HashMap<>();

            if (updates.containsKey("name")) {
                airplane.setName((String) updates.get("name"));
                response.put("name", updates.get("name"));
            }
            if (updates.containsKey("maxSpeed")) {
                airplane.setMaxSpeed(((Number) updates.get("maxSpeed")).intValue());
                response.put("maxSpeed", updates.get("maxSpeed"));
            }
            if (updates.containsKey("enabled")) {
                airplane.setEnabled((boolean) updates.get("enabled"));
                response.put("enabled", updates.get("enabled"));
            }
            if (updates.containsKey("engineType")) {
                airplane.setEngineType((String) updates.get("engineType"));
                response.put("engineType", updates.get("engineType"));
            }
            if (updates.containsKey("year")) {
                airplane.setYear((String) updates.get("year"));
                response.put("year", updates.get("year"));
            }
            if (updates.containsKey("flightRange")) {
                airplane.setFlightRange(((Number) updates.get("flightRange")).intValue());
                response.put("flightRange", updates.get("flightRange"));
            }
            if (updates.containsKey("fuelCapacity")) {
                airplane.setFuelCapacity((String) updates.get("fuelCapacity"));
                response.put("fuelCapacity", updates.get("fuelCapacity"));
            }
            if (updates.containsKey("garageId")) {
                Long garageId = updates.get("garageId") != null ? ((Number) updates.get("garageId")).longValue() : null;
                Garage garage = garageId != null ? transportService.getGarageRepository().findById(garageId).orElse(null) : null;
                airplane.setGarage(garage);
                response.put("garageId", garageId);
            }

            transportService.update(airplane);
            response.put("status", "success");
            response.put("message", "Airplane updated");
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
            Airplane airplane = (transport instanceof Airplane) ? (Airplane) transport : null;
            if (airplane == null) return ResponseEntity.notFound().build();

            Map<String, Object> response = new HashMap<>();

            switch (methodName) {
                case "displayInfo":
                    response.put("status", "success");
                    response.put("data", airplane.displayInfo());
                    break;
                case "switchDevice":
                    airplane.switchDevice();
                    transportService.update(airplane);
                    response.put("status", "success");
                    response.put("message", "Airplane " + (airplane.isEnabled() ? "enabled" : "disabled"));
                    break;
                case "calculateFuelConsumption":
                    response.put("status", "success");
                    response.put("data", airplane.calculateFuelConsumption());
                    break;
                case "takeoff":
                    airplane.takeoff();
                    response.put("status", "success");
                    response.put("message", "Airplane taking off");
                    break;
                case "land":
                    airplane.land();
                    response.put("status", "success");
                    response.put("message", "Airplane landing");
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

    @PostMapping("/call_method/extendFlightRange")
    public ResponseEntity<Map<String, Object>> extendFlightRange(@RequestBody Map<String, Object> request) {
        try {
            Long id = ((Number) request.get("id")).longValue();
            int additionalRange = ((Number) request.get("additionalRange")).intValue();

            Transport transport = transportService.getEntityManager().find(Transport.class, id);
            Airplane airplane = (transport instanceof Airplane) ? (Airplane) transport : null;
            if (airplane == null) return ResponseEntity.notFound().build();

            boolean success = airplane.extendFlightRange(additionalRange);
            if (success) {
                transportService.update(airplane);
                return ResponseEntity.ok(Map.of("status", "success", "message", "Flight range extended by " + additionalRange + " km"));
            } else {
                return ResponseEntity.ok(Map.of("status", "error", "message", "Failed to extend flight range"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("status", "error", "message", e.getMessage()));
        }
    }

    @PostMapping("/create")
    public ResponseEntity<Airplane> createAirplane(@RequestBody Map<String, Object> data) {
        try {
            String name = (String) data.get("name");
            String engineType = (String) data.get("engineType");
            int flightRange = ((Number) data.get("flightRange")).intValue();
            Long garageId = data.get("garageId") != null ? ((Number) data.get("garageId")).longValue() : null;
            Garage garage = garageId != null ? transportService.getGarageRepository().findById(garageId).orElse(null) : null;
            Airplane airplane = new Airplane(name, engineType, flightRange, garage);
            transportService.createAirplane(airplane);
            return ResponseEntity.status(HttpStatus.CREATED).body(airplane);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/create-empty")
    public ResponseEntity<Airplane> createAirplaneEmpty(@RequestBody Map<String, Object> data) {
        try {
            Airplane airplane = new Airplane();
            if (data.containsKey("name")) airplane.setName((String) data.get("name"));
            if (data.containsKey("maxSpeed")) airplane.setMaxSpeed(((Number) data.get("maxSpeed")).intValue());
            Long garageId = data.get("garageId") != null ? ((Number) data.get("garageId")).longValue() : null;
            Garage garage = garageId != null ? transportService.getGarageRepository().findById(garageId).orElse(null) : null;
            airplane.setGarage(garage);
            transportService.createAirplane(airplane);
            return ResponseEntity.status(HttpStatus.CREATED).body(airplane);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/create-full")
    public ResponseEntity<Airplane> createAirplaneFull(@RequestBody Map<String, Object> data) {
        try {
            String name = (String) data.get("name");
            int maxSpeed = ((Number) data.getOrDefault("maxSpeed", 0)).intValue();
            boolean enabled = (boolean) data.getOrDefault("enabled", false);
            String engineType = (String) data.get("engineType");
            String year = (String) data.getOrDefault("year", "2024");
            int flightRange = ((Number) data.get("flightRange")).intValue();
            String fuelCapacity = (String) data.getOrDefault("fuelCapacity", "50000");
            Long garageId = data.get("garageId") != null ? ((Number) data.get("garageId")).longValue() : null;
            Garage garage = garageId != null ? transportService.getGarageRepository().findById(garageId).orElse(null) : null;
            Airplane airplane = new Airplane(name, maxSpeed, enabled, engineType, year, flightRange, fuelCapacity, garage);
            transportService.createAirplane(airplane);
            return ResponseEntity.status(HttpStatus.CREATED).body(airplane);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAirplane(@PathVariable Long id) {
        try {
            Transport transport = transportService.getEntityManager().find(Transport.class, id);
            if (transport instanceof Airplane) {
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