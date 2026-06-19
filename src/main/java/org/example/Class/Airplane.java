package org.example.Class;

import jakarta.persistence.*;
import lombok.*;
import java.util.Map;

@Entity
@Table(name = "airplane")
@PrimaryKeyJoinColumn(name = "transport_id")
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@ToString(callSuper = true)
public class Airplane extends Transport {

    @Column(name = "engine_type", length = 50)
    private String engineType;

    @Column(name = "year", length = 10)
    private String year;

    @Column(name = "flight_range")
    private int flightRange;

    @Column(name = "fuel_capacity", length = 20)
    private String fuelCapacity;

    public Airplane(String name, String engineType, int flightRange, Garage garage) {
        super(name, garage);
        this.engineType = engineType;
        this.flightRange = flightRange;
        this.year = "2024";
        this.fuelCapacity = "50000";
        this.setEnabled(false);
    }

    public Airplane(String name, int maxSpeed, boolean enabled, String engineType, String year, int flightRange, String fuelCapacity, Garage garage) {
        super(name, maxSpeed, enabled, garage);
        this.engineType = engineType;
        this.year = year;
        this.flightRange = flightRange;
        this.fuelCapacity = fuelCapacity;
    }

    public void takeoff() {
        System.out.println("Самолёт " + getName() + " взлетает");
    }

    public void land() {
        System.out.println("Самолёт " + getName() + " приземляется");
    }

    public boolean extendFlightRange(int additionalRange) {
        int newRange = this.flightRange + additionalRange;
        if (newRange < 0) {
            System.out.println("Ошибка: дальность полёта не может быть отрицательной");
            return false;
        }
        if (newRange > 20000) {
            System.out.println("Ошибка: дальность полёта не может превышать 20000 км");
            return false;
        }
        System.out.println("Дальность полёта изменена с " + this.flightRange + " км на " + newRange + " км");
        this.flightRange = newRange;
        return true;
    }

    @Override
    public Map<String, Object> displayInfo() {
        Map<String, Object> result = super.displayInfo();
        result.put("engineType", engineType);
        result.put("year", year);
        result.put("flightRange", flightRange);
        result.put("fuelCapacity", fuelCapacity);
        result.put("type", "Airplane");
        return result;
    }

    @Override
    public double calculateFuelConsumption() {
        return isEnabled() ? 2500 : 0;
    }
}
