package org.example.Class;

import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.io.Serializable;
import java.util.*;

@Entity
@Table(name = "garage")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Garage implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "address", length = 200)
    private String address;

    @OneToMany(mappedBy = "garage", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @JsonIgnore
    @ToString.Exclude
    private List<Transport> transports = new ArrayList<>();

    public Garage(String name) {
        this.name = name;
        this.address = "";
    }

    public Garage(String name, String address) {
        this.name = name;
        this.address = address;
    }

    public void addTransport(Transport transport) {
        transports.add(transport);
        transport.setGarage(this);
    }

    public void removeTransport(Transport transport) {
        transport.setGarage(null);
        transports.remove(transport);
    }

    public void removeTransportById(Long id) {
        transports.removeIf(t -> t.getId().equals(id));
    }

    public List<Map<String, Object>> getTransportsWithDetails() {
        List<Map<String, Object>> result = new ArrayList<>();
        for (Transport t : transports) {
            Map<String, Object> item = new HashMap<>();
            item.put("name", t.getName());
            item.put("enabled", t.isEnabled());

            if (t instanceof Car) {
                item.put("type", "car");
            } else if (t instanceof Airplane) {
                item.put("type", "airplane");
            } else if (t instanceof Bicycle) {
                item.put("type", "bicycle");
            }
            result.add(item);
        }
        return result;
    }
    
}
