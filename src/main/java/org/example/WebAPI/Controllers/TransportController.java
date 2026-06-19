package org.example.WebAPI.Controllers;

import org.example.AppDataAPI.TransportService;
import org.example.Class.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.lang.reflect.Method;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/transport")
@Transactional
public class TransportController {

    @Autowired
    private TransportService transportService;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAll() {
        try {
            List<Map<String, Object>> transports = transportService.getAllTransports();
            return ResponseEntity.ok(transports);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Transport> getById(@PathVariable Long id) {
        try {
            Transport existing = transportService.getTransportRepository().findById(id).orElse(null);
            if (existing != null) {
                return ResponseEntity.ok(existing);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping
    public ResponseEntity<Transport> create(@RequestBody Transport transport) {
        try {
            transportService.create(transport);
            return ResponseEntity.status(HttpStatus.CREATED).body(transport);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Transport> update(@PathVariable Long id, @RequestBody Transport transport) {
        try {
            Transport existing = transportService.getEntityManager().find(Transport.class, id);
            if (existing != null) {
                transport.setId(id);
                transportService.update(transport);
                return ResponseEntity.ok(transport);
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
            if (transport == null) {
                return ResponseEntity.notFound().build();
            }

            Map<String, Object> response = new HashMap<>();

            if (updates.containsKey("name")) {
                transport.setName((String) updates.get("name"));
                response.put("name", updates.get("name"));
            }
            if (updates.containsKey("maxSpeed")) {
                transport.setMaxSpeed(((Number) updates.get("maxSpeed")).intValue());
                response.put("maxSpeed", updates.get("maxSpeed"));
            }
            if (updates.containsKey("enabled")) {
                transport.setEnabled((boolean) updates.get("enabled"));
                response.put("enabled", updates.get("enabled"));
            }
            if (updates.containsKey("garageId")) {
                Long garageId = updates.get("garageId") != null ? ((Number) updates.get("garageId")).longValue() : null;
                Garage garage = garageId != null ? transportService.getGarageRepository().findById(garageId).orElse(null) : null;
                transport.setGarage(garage);
                response.put("garageId", garageId);
            }

            transportService.update(transport);
            response.put("status", "success");
            response.put("message", "Transport updated");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        try {
            Transport existing = transportService.getEntityManager().find(Transport.class, id);
            if (existing != null) {
                transportService.delete(id);
                return ResponseEntity.noContent().build();
            } else {
                return ResponseEntity.notFound().build();
            }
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
            if (methodInfoMap == null) {
                throw new IllegalArgumentException("MethodInfo not found");
            }
            String methodName = (String) methodInfoMap.get("methodName");

            Transport transport = transportService.getEntityManager().find(Transport.class, id);
            if (transport == null) {
                return ResponseEntity.notFound().build();
            }

            Map<String, Object> response = new HashMap<>();

            switch (methodName) {
                case "displayInfo":
                    response.put("status", "success");
                    response.put("data", transport.displayInfo());
                    break;
                case "calculateFuelConsumption":
                    response.put("status", "success");
                    response.put("data", transport.calculateFuelConsumption());
                    break;
                case "switchDevice":
                    transport.setEnabled(!transport.isEnabled());
                    transportService.update(transport);
                    response.put("status", "success");
                    response.put("message", "Device " + (transport.isEnabled() ? "enabled" : "disabled"));
                    response.put("enabled", transport.isEnabled());
                    break;
                case "move":
                    transport.move();
                    response.put("status", "success");
                    response.put("message", transport.getName() + " is moving");
                    break;
                case "stop":
                    transport.stop();
                    response.put("status", "success");
                    response.put("message", transport.getName() + " stopped");
                    break;
                default:
                    try {
                        Method method = transport.getClass().getMethod(methodName);
                        Object result = method.invoke(transport);
                        response.put("status", "success");
                        if (result != null) response.put("data", result);
                    } catch (NoSuchMethodException e) {
                        response.put("status", "error");
                        response.put("message", "Unknown method: " + methodName);
                        return ResponseEntity.badRequest().body(response);
                    }
                    break;
            }
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("status", "error", "message", e.getMessage()));
        }
    }
}
