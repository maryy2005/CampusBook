
package com.campusbook.resourceservice.service;

import com.campusbook.resourceservice.entity.Resource;
import com.campusbook.resourceservice.repository.ResourceRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ResourceService {

    private final ResourceRepository resourceRepository;

    public ResourceService(ResourceRepository resourceRepository) {
        this.resourceRepository = resourceRepository;
    }

    // Get all resources
    public List<Resource> getAllResources() {
        return resourceRepository.findAll();
    }

    // Get a resource by ID
    public Optional<Resource> getResourceById(String id) {
        return resourceRepository.findById(id);
    }

    // Add or update a resource
    public Resource saveResource(Resource resource) {
        return resourceRepository.save(resource);
    }

    // Delete a resource
    public void deleteResource(String id) {
        resourceRepository.deleteById(id);
    }

    // Check if a resource exists
    public boolean existsById(String id) {
        return resourceRepository.existsById(id);
    }
}
