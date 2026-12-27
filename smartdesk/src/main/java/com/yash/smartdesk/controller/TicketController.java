
package com.yash.smartdesk.controller;

import com.yash.smartdesk.entity.Ticket;
import com.yash.smartdesk.enums.TicketPriority;
import com.yash.smartdesk.enums.TicketStatus;
import com.yash.smartdesk.service.TicketService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    // Convert and validate priority
    private TicketPriority parsePriority(String priority) {

        if (priority == null || priority.isBlank()) {
            throw new IllegalArgumentException(
                    "Ticket priority is required!"
            );
        }

        try {
            return TicketPriority.valueOf(
                    priority.trim().toUpperCase()
            );
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException(
                    "Invalid priority! Allowed values: LOW, MEDIUM, HIGH, CRITICAL"
            );
        }
    }

    // Convert and validate ticket status
    private TicketStatus parseStatus(String status) {

        if (status == null || status.isBlank()) {
            throw new IllegalArgumentException(
                    "Ticket status is required!"
            );
        }

        try {
            return TicketStatus.valueOf(
                    status.trim().toUpperCase()
            );
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException(
                    "Invalid status! Please provide a valid ticket status."
            );
        }
    }

    // Create a new ticket
    @PostMapping
    public ResponseEntity<TicketResponse> createTicket(
            @RequestBody CreateTicketRequest request) {

        if (request.title() == null ||
                request.title().isBlank() ||
                request.description() == null ||
                request.description().isBlank() ||
                request.priority() == null ||
                request.priority().isBlank() ||
                request.userId() == null ||
                request.categoryId() == null) {

            throw new IllegalArgumentException(
                    "All ticket fields are required!"
            );
        }

        TicketPriority priority = parsePriority(
                request.priority()
        );

        Ticket ticket = ticketService.createTicket(
                request.title(),
                request.description(),
                priority,
                request.userId(),
                request.categoryId()
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(toResponse(ticket));
    }

    // Get all tickets
    @GetMapping
    public ResponseEntity<List<TicketResponse>> getAllTickets() {

        List<TicketResponse> tickets =
                ticketService.getAllTickets()
                        .stream()
                        .map(this::toResponse)
                        .toList();

        return ResponseEntity.ok(tickets);
    }

    // Get ticket by ID
    @GetMapping("/{id}")
    public ResponseEntity<TicketResponse> getTicketById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                toResponse(ticketService.getTicketById(id))
        );
    }

    // Get tickets created by an employee
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<TicketResponse>> getTicketsByUser(
            @PathVariable Long userId) {

        List<TicketResponse> tickets =
                ticketService.getTicketsByUser(userId)
                        .stream()
                        .map(this::toResponse)
                        .toList();

        return ResponseEntity.ok(tickets);
    }

    // Get tickets assigned to an agent
    @GetMapping("/agent/{agentId}")
    public ResponseEntity<List<TicketResponse>> getTicketsByAgent(
            @PathVariable Long agentId) {

        List<TicketResponse> tickets =
                ticketService.getTicketsByAgent(agentId)
                        .stream()
                        .map(this::toResponse)
                        .toList();

        return ResponseEntity.ok(tickets);
    }

    // Get tickets by status - ADMIN ONLY
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/status/{status}")
    public ResponseEntity<List<TicketResponse>> getTicketsByStatus(
            @PathVariable String status) {

        TicketStatus ticketStatus = parseStatus(status);

        List<TicketResponse> tickets =
                ticketService.getTicketsByStatus(ticketStatus)
                        .stream()
                        .map(this::toResponse)
                        .toList();

        return ResponseEntity.ok(tickets);
    }

    // Get tickets by priority - ADMIN ONLY
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/priority/{priority}")
    public ResponseEntity<List<TicketResponse>> getTicketsByPriority(
            @PathVariable String priority) {

        TicketPriority ticketPriority = parsePriority(priority);

        List<TicketResponse> tickets =
                ticketService.getTicketsByPriority(ticketPriority)
                        .stream()
                        .map(this::toResponse)
                        .toList();

        return ResponseEntity.ok(tickets);
    }

    // Assign ticket to an agent
    @PutMapping("/{ticketId}/assign/{agentId}")
    public ResponseEntity<TicketResponse> assignTicket(
            @PathVariable Long ticketId,
            @PathVariable Long agentId) {

        Ticket ticket = ticketService.assignTicket(
                ticketId,
                agentId
        );

        return ResponseEntity.ok(toResponse(ticket));
    }

    // Update ticket status
    @PutMapping("/{id}/status")
    public ResponseEntity<TicketResponse> updateTicketStatus(
            @PathVariable Long id,
            @RequestBody UpdateStatusRequest request) {

        TicketStatus status = parseStatus(
                request.status()
        );

        Ticket ticket = ticketService.updateTicketStatus(
                id,
                status
        );

        return ResponseEntity.ok(toResponse(ticket));
    }

    // Update ticket priority
    @PutMapping("/{id}/priority")
    public ResponseEntity<TicketResponse> updateTicketPriority(
            @PathVariable Long id,
            @RequestBody UpdatePriorityRequest request) {

        TicketPriority priority = parsePriority(
                request.priority()
        );

        Ticket ticket = ticketService.updateTicketPriority(
                id,
                priority
        );

        return ResponseEntity.ok(toResponse(ticket));
    }

    // Delete ticket
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTicket(
            @PathVariable Long id) {

        ticketService.deleteTicket(id);

        return ResponseEntity.noContent().build();
    }

    // Convert entity into a safe API response
    private TicketResponse toResponse(Ticket ticket) {

        return new TicketResponse(
                ticket.getId(),
                ticket.getTitle(),
                ticket.getDescription(),
                ticket.getStatus(),
                ticket.getPriority(),
                ticket.getCreatedBy().getId(),
                ticket.getAssignedAgent() != null
                        ? ticket.getAssignedAgent().getId()
                        : null,
                ticket.getCategory().getId(),
                ticket.getCreatedAt(),
                ticket.getUpdatedAt()
        );
    }

    // Request DTOs
    public record CreateTicketRequest(
            String title,
            String description,
            String priority,
            Long userId,
            Long categoryId
    ) {}

    public record UpdateStatusRequest(
            String status
    ) {}

    public record UpdatePriorityRequest(
            String priority
    ) {}

    // Response DTO
    public record TicketResponse(
            Long id,
            String title,
            String description,
            TicketStatus status,
            TicketPriority priority,
            Long createdById,
            Long assignedAgentId,
            Long categoryId,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {}
}
