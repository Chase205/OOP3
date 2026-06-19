package org.example.WebAPI.Controllers;

import java.util.*;

import org.example.AppDataAPI.TransportService;
import org.example.Class.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@Transactional
@RequestMapping("/api/garage")
public class GarageController {

    @Autowired
    private TransportService transportService;

    @GetMapping("/all")
    public ResponseEntity<List<Garage>> getAllGarages() {
        try {
            List<Garage> garages = transportService.getGarageRepository().findAll();
            return ResponseEntity.ok(garages);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Garage> getGarageById(@PathVariable Long id) {
        try {
            Garage garage = transportService.getGarageRepository().findById(id).orElse(null);
            if (garage != null) {
                return ResponseEntity.ok(garage);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/create")
    public ResponseEntity<Garage> createGarage(@RequestParam String name, @RequestParam(required = false, defaultValue = "") String address) {
        try {
            Garage garage = new Garage(name, address);
            transportService.getGarageRepository().save(garage);
            return ResponseEntity.status(HttpStatus.CREATED).body(garage);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<Garage> updateGarage(@PathVariable Long id, @RequestParam String name, @RequestParam(required = false, defaultValue = "") String address) {
        try {
            Garage garage = transportService.getGarageRepository().findById(id).orElse(null);
            if (garage != null) {
                garage.setName(name);
                garage.setAddress(address);
                transportService.getGarageRepository().save(garage);
                return ResponseEntity.ok(garage);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGarage(@PathVariable Long id) {
        try {
            Garage garage = transportService.getGarageRepository().findById(id).orElse(null);
            if (garage != null) {
                transportService.getGarageRepository().deleteById(id);
                return ResponseEntity.noContent().build();
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/{garageId}/transports")
    public ResponseEntity<List<Map<String, Object>>> getGarageTransports(@PathVariable Long garageId) {
        try {
            Garage garage = transportService.getGarageRepository().findById(garageId).orElse(null);
            if (garage != null) {
                List<Map<String, Object>> result = garage.getTransportsWithDetails();
                return ResponseEntity.ok(result);
            } else {
                return ResponseEntity.ok(new ArrayList<>());
            }
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @PostMapping("/{garageId}/add-transport/{transportId}")
    public ResponseEntity<Void> addTransportToGarage(@PathVariable Long garageId, @PathVariable Long transportId) {
        try {
            transportService.addExistingTransportToGarage(garageId, transportId);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @DeleteMapping("/{garageId}/remove-transport/{transportId}")
    public ResponseEntity<Void> removeTransportFromGarage(@PathVariable Long garageId, @PathVariable Long transportId) {
        try {
            transportService.removeTransportFromGarage(garageId, transportId);
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
