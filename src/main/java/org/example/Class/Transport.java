package org.example.Class;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonBackReference;
import java.io.Serializable;
import java.util.Map;
import java.util.HashMap;

@Entity
@Table(name = "transport")
@Inheritance(strategy = InheritanceType.JOINED)
@Data
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public abstract class Transport implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long id;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "max_speed")
    private int maxSpeed;

    @Column(name = "enabled")
    private boolean enabled;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "garage_id")
    @JsonBackReference
    @ToString.Exclude
    private Garage garage;

    public Transport(String name, Garage garage) {
        this.name = name;
        this.maxSpeed = 0;
        this.enabled = false;
        this.garage = garage;
    }

    public Transport(String name, int maxSpeed, boolean enabled, Garage garage) {
        this.name = name;
        this.maxSpeed = maxSpeed;
        this.enabled = enabled;
        this.garage = garage;
    }

    public void switchDevice() {
        setEnabled(!isEnabled());
    }
    public void setEnabled(boolean enabled) {
		this.enabled = enabled;
	}
    public void move() {
        System.out.println(name + " движется");
    }

    public void stop() {
        System.out.println(name + " остановился");
    }

    public Map<String, Object> displayInfo() {
        Map<String, Object> data = new HashMap<>();
        data.put("type", "Transport");
        data.put("name", name);
        data.put("id", id);
        data.put("maxSpeed", maxSpeed);
        data.put("enabled", enabled);
        return data;
    }

    public double calculateFuelConsumption() {
        return 0;
    }
    public boolean isEnabled() {
		return enabled;
	}
}
