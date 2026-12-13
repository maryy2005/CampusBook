
package com.campusbook.resourceservice.controller;

import com.campusbook.resourceservice.entity.Resource;
import com.campusbook.resourceservice.entity.ResourceCategory;
import com.campusbook.resourceservice.entity.ResourceSpec;
import com.campusbook.resourceservice.service.ResourceService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/resources")
public class ResourceController {

    private final ResourceService resourceService;

    public ResourceController(ResourceService resourceService) {
        this.resourceService = resourceService;
    }

    // ========== USER ==========

    @GetMapping
    public List<ResourceResponse> getAllResources(
            @RequestParam(required = false) LocalDate date) {

        return resourceService.getAllResources()
                .stream()
                .filter(r -> Boolean.TRUE.equals(r.getActive()))
                .map(this::toResponse)
                .toList();
    }

    @GetMapping("/{id}")
    public ResourceResponse getResourceById(
            @PathVariable String id,
            @RequestParam(required = false) LocalDate date) {

        Resource resource = findResource(id);

        if (!Boolean.TRUE.equals(resource.getActive())) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Active resource not found: " + id
            );
        }

        return toResponse(resource);
    }

    // ========== ADMIN ==========

    @GetMapping("/admin")
    public List<ResourceResponse> getAllResourcesForAdmin(
            @RequestParam(required = false) ResourceCategory category,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Boolean active) {

        return resourceService.getAllResources()
                .stream()
                .filter(r -> category == null || r.getCategory() == category)
                .filter(r -> matchesSearch(r, search))
                .filter(r -> active == null || active.equals(r.getActive()))
                .map(this::toResponse)
                .toList();
    }

    @PostMapping("/admin")
    @ResponseStatus(HttpStatus.CREATED)
    public ResourceResponse createResource(
            @RequestBody ResourceRequest request) {

        if (request.id() == null || request.id().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Resource ID is required"
            );
        }

        if (resourceService.existsById(request.id())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Resource already exists: " + request.id()
            );
        }

        validateRequest(request);

        Resource resource = new Resource();
        resource.setId(request.id());
        applyRequest(resource, request);

        if (request.active() == null) {
            resource.setActive(true);
        }

        return toResponse(resourceService.saveResource(resource));
    }

    @PutMapping("/admin/{id}")
    public ResourceResponse updateResource(
            @PathVariable String id,
            @RequestBody ResourceRequest request) {

        Resource resource = findResource(id);
        validateRequest(request);

        applyRequest(resource, request);

        return toResponse(resourceService.saveResource(resource));
    }

    @PatchMapping("/admin/{id}/status")
    public ResourceResponse updateResourceStatus(
            @PathVariable String id,
            @RequestBody StatusRequest request) {

        if (request.active() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "The active field is required"
            );
        }

        Resource resource = findResource(id);
        resource.setActive(request.active());

        return toResponse(resourceService.saveResource(resource));
    }

    @DeleteMapping("/admin/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteResource(@PathVariable String id) {

        if (!resourceService.existsById(id)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Resource not found: " + id
            );
        }

        resourceService.deleteResource(id);
    }

    // ========== HELPERS ==========

    private Resource findResource(String id) {
        return resourceService.getResourceById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Resource not found: " + id
                ));
    }

    private boolean matchesSearch(Resource resource, String search) {
        if (search == null || search.isBlank()) {
            return true;
        }

        String value = search.toLowerCase(Locale.ROOT);

        return (resource.getName() != null &&
                resource.getName().toLowerCase(Locale.ROOT).contains(value))
                || (resource.getLocation() != null &&
                resource.getLocation().toLowerCase(Locale.ROOT).contains(value));
    }

    private void validateRequest(ResourceRequest request) {
        if (request.name() == null || request.name().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Resource name is required"
            );
        }

        if (request.category() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Resource category is required"
            );
        }

        if (request.capacity() != null && request.capacity() <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Capacity must be greater than zero"
            );
        }

        if (request.opening() != null && request.closing() != null
                && request.opening() >= request.closing()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Opening time must be before closing time"
            );
        }

        if (request.maxHours() != null && request.maxHours() <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Maximum duration must be greater than zero"
            );
        }
    }

    private void applyRequest(Resource resource, ResourceRequest request) {
        resource.setName(request.name());
        resource.setCategory(request.category());
        resource.setLocation(request.location());
        resource.setSummary(request.summary());
        resource.setOpening(request.opening());
        resource.setClosing(request.closing());
        resource.setMaxHours(request.maxHours());
        resource.setCapacity(request.capacity());
        resource.setAccess(request.access());
        resource.setMasculine(request.masculine());

        if (request.active() != null) {
            resource.setActive(request.active());
        }

        resource.getSpecs().clear();

        if (request.specs() != null) {
            for (SpecRequest specRequest : request.specs()) {
                ResourceSpec spec = new ResourceSpec();
                spec.setLabel(specRequest.label());
                spec.setValue(specRequest.value());
                spec.setResource(resource);
                resource.getSpecs().add(spec);
            }
        }
    }

    private ResourceResponse toResponse(Resource resource) {
        List<List<String>> specs = resource.getSpecs()
                .stream()
                .map(spec -> List.of(spec.getLabel(), spec.getValue()))
                .toList();

        return new ResourceResponse(
                resource.getId(),
                resource.getCategory(),
                resource.getName(),
                resource.getLocation(),
                resource.getSummary(),
                resource.getOpening(),
                resource.getClosing(),
                resource.getMaxHours(),
                resource.getCapacity(),
                resource.getActive(),
                resource.getAccess(),
                specs,
                List.of(),
                resource.getMasculine()
        );
    }

    // ========== REQUEST / RESPONSE ==========

    public record ResourceRequest(
            String id,
            String name,
            ResourceCategory category,
            String location,
            String summary,
            Integer opening,
            Integer closing,
            Integer maxHours,
            Integer capacity,
            Boolean active,
            String access,
            Boolean masculine,
            List<SpecRequest> specs
    ) {}

    public record SpecRequest(String label, String value) {}

    public record StatusRequest(Boolean active) {}

    public record ResourceResponse(
            String id,
            Object category,
            String name,
            String location,
            String summary,
            Integer opening,
            Integer closing,
            Integer maxHours,
            Integer capacity,
            Boolean active,
            String access,
            List<List<String>> specs,
            List<Object> booked,
            Boolean masculine
    ) {}
}
