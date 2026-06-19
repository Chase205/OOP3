package org.example.Class;

import jakarta.persistence.*;
import lombok.*;
import java.util.Map;

@Entity
@Table(name = "bicycle")
@PrimaryKeyJoinColumn(name = "transport_id")
@Data
@EqualsAndHashCode(callSuper = true)
@NoArgsConstructor
@ToString(callSuper = true)
public class Bicycle extends Transport {

    @Column(name = "human_powered")
    private boolean humanPowered;

    @Column(name = "bicycle_type", length = 50)
    private String bicycleType;

    @Column(name = "gear_count")
    private int gearCount;

    @Column(name = "country", length = 50)
    private String country;

    public Bicycle(String name, String bicycleType, int gearCount, Garage garage) {
        super(name, garage);
        this.bicycleType = bicycleType;
        this.gearCount = gearCount;
        this.humanPowered = true;
        this.country = "China";
        this.setEnabled(false);
    }

    public Bicycle(String name, int maxSpeed, boolean enabled, boolean humanPowered, String bicycleType, int gearCount, String country, Garage garage) {
        super(name, maxSpeed, enabled, garage);
        this.humanPowered = humanPowered;
        this.bicycleType = bicycleType;
        this.gearCount = gearCount;
        this.country = country;
    }

    public void ringBell() {
        System.out.println("Дзынь-дзынь! " + getName());
    }

    public boolean adjustGears(int newGearCount) {
        if (newGearCount < 1) {
            System.out.println("Ошибка: количество передач не может быть меньше 1");
            return false;
        }
        if (newGearCount > 30) {
            System.out.println("Ошибка: количество передач не может превышать 30");
            return false;
        }
        System.out.println("Количество передач изменено с " + this.gearCount + " на " + newGearCount);
        this.gearCount = newGearCount;
        return true;
    }

    @Override
    public Map<String, Object> displayInfo() {
        Map<String, Object> result = super.displayInfo();
        result.put("humanPowered", humanPowered);
        result.put("bicycleType", bicycleType);
        result.put("gearCount", gearCount);
        result.put("country", country);
        result.put("type", "Bicycle");
        return result;
    }

    @Override
    public double calculateFuelConsumption() {
        return 0;
    }
}
