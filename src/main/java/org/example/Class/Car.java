package org.example.Class;

import jakarta.persistence.*;
import lombok.*;
import java.util.Map;

@Entity
@Table(name = "car")
@PrimaryKeyJoinColumn(name = "transport_id")
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@ToString(callSuper = true)
public class Car extends Transport {

    @Column(name = "engine_type", length = 50)
    private String engineType;

    @Column(name = "year", length = 10)
    private String year;

    @Column(name = "doors")
    private int doors;

    @Column(name = "country", length = 50)
    private String country;

    public Car(String name, String engineType, int doors, Garage garage) {
        super(name, garage);
        this.engineType = engineType;
        this.doors = doors;
        this.year = "2024";
        this.country = "Germany";
        this.setEnabled(false);
    }

    public Car(String name, int maxSpeed, boolean enabled, String engineType, String year, int doors, String country, Garage garage) {
        super(name, maxSpeed, enabled, garage);
        this.engineType = engineType;
        this.year = year;
        this.doors = doors;
        this.country = country;
    }

    public void openDoors() {
        System.out.println("Открытие " + doors + " дверей " + getName());
    }

    public void playMusic() {
        System.out.println("Воспроизведение музыки в " + getName());
    }

    public boolean upgradeEngine(String newEngineType) {
        if (newEngineType == null || newEngineType.trim().isEmpty()) {
            System.out.println("Ошибка: тип двигателя не может быть пустым");
            return false;
        }
        String oldEngine = this.engineType;
        this.engineType = newEngineType;
        System.out.println("Двигатель обновлён с " + oldEngine + " на " + newEngineType);
        return true;
    }

    @Override
    public Map<String, Object> displayInfo() {
        Map<String, Object> result = super.displayInfo();
        result.put("engineType", engineType);
        result.put("year", year);
        result.put("doors", doors);
        result.put("country", country);
        result.put("type", "Car");
        return result;
    }

    @Override
    public double calculateFuelConsumption() {
        return isEnabled() ? 8.5 : 0;
    }
}
