package org.example.AppDataAPI;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.util.List;
import java.util.ArrayList;
import java.util.Map;
import java.util.HashMap;
import org.example.Class.*;

@Service
@Transactional
public class TransportService {

    @PersistenceContext
    private EntityManager entityManager;

    @Autowired
    private GarageRepository garageRepository;

    @Autowired
    private TransportRepository transportRepository;

    @Autowired
    private CarRepository carRepository;

    @Autowired
    private AirplaneRepository airplaneRepository;

    @Autowired
    private BicycleRepository bicycleRepository;

    public void update(Transport transport) {
        entityManager.merge(transport);
        entityManager.flush();
    }

    public void create(Transport transport) {
        if (transport.getId() != null && transport.getId() == 0) {
            transport.setId(null);
        }
        entityManager.persist(transport);
        entityManager.flush();
    }

    public void createCar(Car car) {
        if (car.getId() != null && car.getId() == 0) {
            car.setId(null);
        }
        entityManager.persist(car);
        entityManager.flush();
    }

    public void createAirplane(Airplane airplane) {
        if (airplane.getId() != null && airplane.getId() == 0) {
            airplane.setId(null);
        }
        entityManager.persist(airplane);
        entityManager.flush();
    }

    public void createBicycle(Bicycle bicycle) {
        if (bicycle.getId() != null && bicycle.getId() == 0) {
            bicycle.setId(null);
        }
        entityManager.persist(bicycle);
        entityManager.flush();
    }

    public void delete(Long id) {
        Transport transport = entityManager.find(Transport.class, id);
        if (transport != null) {
            entityManager.remove(transport);
            entityManager.flush();
        }
    }

    public void addExistingTransportToGarage(Long garageId, Long transportId) {
        Garage garage = garageRepository.findById(garageId).orElse(null);
        Transport transport = transportRepository.findById(transportId).orElse(null);
        if (garage != null && transport != null) {
            garage.addTransport(transport);
            garageRepository.save(garage);
        }
    }

    public void removeTransportFromGarage(Long garageId, Long transportId) {
        Garage garage = garageRepository.findById(garageId).orElse(null);
        Transport transport = transportRepository.findById(transportId).orElse(null);
        if (garage != null && transport != null) {
            transport.setGarage(null);
            transportRepository.save(transport);
            garage.getTransports().remove(transport);
        }
    }

    public List<Map<String, Object>> getTransportsByGarageId(Long garageId) {
        Garage garage = garageRepository.findById(garageId).orElse(null);
        if (garage == null) return new ArrayList<>();
        List<Map<String, Object>> result = new ArrayList<>();
        for (Transport t : garage.getTransports()) {
            Map<String, Object> item = t.displayInfo();
            item.put("garageName", garage.getName());
            item.put("garageId", garage.getId());
            result.add(item);
        }
        return result;
    }

    public List<Map<String, Object>> getAllTransports() {
        List<Transport> transports = transportRepository.findAll();
        List<Map<String, Object>> result = new ArrayList<>();
        for (Transport t : transports) {
            Map<String, Object> item = t.displayInfo();
            try {
                Garage g = t.getGarage();
                if (g != null) {
                    item.put("garageId", g.getId());
                    item.put("garageName", g.getName());
                }
            } catch (Exception e) {
                // lazy init failed, skip garage info
            }
            result.add(item);
        }
        return result;
    }

    private String getTransportType(Transport t) {
        if (t instanceof Car) return "Car";
        if (t instanceof Airplane) return "Airplane";
        if (t instanceof Bicycle) return "Bicycle";
        return "Transport";
    }

    public EntityManager getEntityManager() {
        return entityManager;
    }

    public GarageRepository getGarageRepository() {
        return garageRepository;
    }

    public TransportRepository getTransportRepository() {
        return transportRepository;
    }

    public CarRepository getCarRepository() {
        return carRepository;
    }

    public AirplaneRepository getAirplaneRepository() {
        return airplaneRepository;
    }

    public BicycleRepository getBicycleRepository() {
        return bicycleRepository;
    }
}