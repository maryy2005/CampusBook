
package com.campusbook.resourceservice.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "resources")
public class Resource {

    @Id
    @Column(length = 100)
    private String id;

    @Column(nullable = false, length = 150)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ResourceCategory category;

    @Column(length = 200)
    private String location;

    @Column(columnDefinition = "TEXT")
    private String summary;

    private Integer opening;

    private Integer closing;

    private Integer maxHours;

    // Nouvelle information : capacité ou quantité disponible
    private Integer capacity;

    // Nouveau statut : true = Active, false = Inactive
    private Boolean active = true;

    @Column(name = "access_description")
    private String access;

    private Boolean masculine;

    @OneToMany(
        mappedBy = "resource",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    private List<ResourceSpec> specs = new ArrayList<>();

    public Resource() {
    }

    @PrePersist
    public void setDefaultValues() {
        if (active == null) {
            active = true;
        }
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public ResourceCategory getCategory() {
        return category;
    }

    public void setCategory(ResourceCategory category) {
        this.category = category;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public String getSummary() {
        return summary;
    }

    public void setSummary(String summary) {
        this.summary = summary;
    }

    public Integer getOpening() {
        return opening;
    }

    public void setOpening(Integer opening) {
        this.opening = opening;
    }

    public Integer getClosing() {
        return closing;
    }

    public void setClosing(Integer closing) {
        this.closing = closing;
    }

    public Integer getMaxHours() {
        return maxHours;
    }

    public void setMaxHours(Integer maxHours) {
        this.maxHours = maxHours;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }

    public String getAccess() {
        return access;
    }

    public void setAccess(String access) {
        this.access = access;
    }

    public Boolean getMasculine() {
        return masculine;
    }

    public void setMasculine(Boolean masculine) {
        this.masculine = masculine;
    }

    public List<ResourceSpec> getSpecs() {
        return specs;
    }

    public void setSpecs(List<ResourceSpec> specs) {
        this.specs = specs;
    }
}
