
package com.yash.smartdesk.service;

import com.yash.smartdesk.entity.Category;
import com.yash.smartdesk.entity.Ticket;
import com.yash.smartdesk.entity.User;
import com.yash.smartdesk.enums.Role;
import com.yash.smartdesk.enums.TicketPriority;
import com.yash.smartdesk.enums.TicketStatus;
import com.yash.smartdesk.exception.ResourceNotFoundException;
import com.yash.smartdesk.repository.TicketRepository;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

@Service
public class TicketService {

    private final TicketRepository ticketRepository;
    private final UserService userService;
    private final CategoryService categoryService;

    public TicketService(
            TicketRepository ticketRepository,
            UserService userService,
            CategoryService categoryService) {

        this.ticketRepository = ticketRepository;
        this.userService = userService;
        this.categoryService = categoryService;
    }

    // Get the currently logged-in user
    private User getCurrentUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                "anonymousUser".equals(authentication.getPrincipal())) {

            throw new AccessDeniedException("Authentication required!");
        }

        return userService.getUserByEmail(authentication.getName());
    }

    // Check whether the logged-in user is ADMIN
    private void requireAdmin() {

        User currentUser = getCurrentUser();

        if (currentUser.getRole() != Role.ADMIN) {
            throw new AccessDeniedException(
                    "Only ADMIN can perform this operation!"
            );
        }
    }

    // Check whether the logged-in user can access a ticket
    private boolean canAccessTicket(User user, Ticket ticket) {

        if (user.getRole() == Role.ADMIN) {
            return true;
        }

        if (user.getRole() == Role.AGENT) {

            return ticket.getAssignedAgent() != null &&
                    Objects.equals(
                            ticket.getAssignedAgent().getId(),
                            user.getId()
                    );
        }

        if (user.getRole() == Role.EMPLOYEE) {

            return Objects.equals(
                    ticket.getCreatedBy().getId(),
                    user.getId()
            );
        }

        return false;
    }

    // Create a new support ticket
    @Transactional
    public Ticket createTicket(
            String title,
            String description,
            TicketPriority priority,
            Long userId,
            Long categoryId) {

        User currentUser = getCurrentUser();

        if (currentUser.getRole() != Role.ADMIN &&
                currentUser.getRole() != Role.EMPLOYEE) {

            throw new AccessDeniedException(
                    "Only ADMIN or EMPLOYEE can create tickets!"
            );
        }

        // Employees can create tickets only for themselves
        if (currentUser.getRole() == Role.EMPLOYEE &&
                !Objects.equals(currentUser.getId(), userId)) {

            throw new AccessDeniedException(
                    "You can create tickets only for your own account!"
            );
        }

        User createdBy = userService.getUserById(userId);

        Category category =
                categoryService.getCategoryById(categoryId);

        Ticket ticket = new Ticket();

        ticket.setTitle(title);
        ticket.setDescription(description);
        ticket.setPriority(priority);
        ticket.setStatus(TicketStatus.OPEN);
        ticket.setCreatedBy(createdBy);
        ticket.setCategory(category);

        return ticketRepository.save(ticket);
    }

    // Get ticket by ID with access control
    @Transactional(readOnly = true)
    public Ticket getTicketById(Long id) {

        Ticket ticket = ticketRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Ticket not found with ID: " + id
                        )
                );

        User currentUser = getCurrentUser();

        if (!canAccessTicket(currentUser, ticket)) {
            throw new AccessDeniedException(
                    "You do not have permission to view this ticket!"
            );
        }

        return ticket;
    }

    // ADMIN can view all tickets
    @Transactional(readOnly = true)
    public List<Ticket> getAllTickets() {

        requireAdmin();

        return ticketRepository.findAll();
    }

    // Get tickets created by an employee
    @Transactional(readOnly = true)
    public List<Ticket> getTicketsByUser(Long userId) {

        User currentUser = getCurrentUser();

        if (currentUser.getRole() != Role.ADMIN &&
                !(currentUser.getRole() == Role.EMPLOYEE &&
                        Objects.equals(currentUser.getId(), userId))) {

            throw new AccessDeniedException(
                    "You cannot view another employee's tickets!"
            );
        }

        return ticketRepository.findByCreatedById(userId);
    }

    // Get tickets assigned to an agent
    @Transactional(readOnly = true)
    public List<Ticket> getTicketsByAgent(Long agentId) {

        User currentUser = getCurrentUser();

        if (currentUser.getRole() != Role.ADMIN &&
                !(currentUser.getRole() == Role.AGENT &&
                        Objects.equals(currentUser.getId(), agentId))) {

            throw new AccessDeniedException(
                    "You cannot view another agent's tickets!"
            );
        }

        return ticketRepository.findByAssignedAgentId(agentId);
    }

    // Get tickets by status, filtered according to role
    @Transactional(readOnly = true)
    public List<Ticket> getTicketsByStatus(TicketStatus status) {

        User currentUser = getCurrentUser();

        List<Ticket> tickets = ticketRepository.findByStatus(status);

        return tickets.stream()
                .filter(ticket -> canAccessTicket(currentUser, ticket))
                .toList();
    }

    // Get tickets by priority, filtered according to role
    @Transactional(readOnly = true)
    public List<Ticket> getTicketsByPriority(TicketPriority priority) {

        User currentUser = getCurrentUser();

        List<Ticket> tickets = ticketRepository.findByPriority(priority);

        return tickets.stream()
                .filter(ticket -> canAccessTicket(currentUser, ticket))
                .toList();
    }

    // Assign ticket to an agent - ADMIN only
    @Transactional
    public Ticket assignTicket(Long ticketId, Long agentId) {

        requireAdmin();

        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Ticket not found with ID: " + ticketId
                        )
                );

        User agent = userService.getUserById(agentId);

        if (agent.getRole() != Role.AGENT) {
            throw new IllegalArgumentException(
                    "Only users with AGENT role can be assigned tickets!"
            );
        }

        if (!agent.isEnabled()) {
            throw new IllegalArgumentException(
                    "Cannot assign ticket to a disabled agent!"
            );
        }

        ticket.setAssignedAgent(agent);

        return ticketRepository.save(ticket);
    }

    // Update ticket status
    @Transactional
    public Ticket updateTicketStatus(
            Long ticketId,
            TicketStatus status) {

        Ticket ticket = getTicketById(ticketId);

        User currentUser = getCurrentUser();

        if (currentUser.getRole() == Role.EMPLOYEE) {
            throw new AccessDeniedException(
                    "Employees are not allowed to update ticket status!"
            );
        }

        ticket.setStatus(status);

        return ticketRepository.save(ticket);
    }

    // Update ticket priority
    @Transactional
    public Ticket updateTicketPriority(
            Long ticketId,
            TicketPriority priority) {

        Ticket ticket = getTicketById(ticketId);

        User currentUser = getCurrentUser();

        if (currentUser.getRole() == Role.EMPLOYEE) {
            throw new AccessDeniedException(
                    "Employees are not allowed to update ticket priority!"
            );
        }

        ticket.setPriority(priority);

        return ticketRepository.save(ticket);
    }

    // Delete ticket - ADMIN only
    @Transactional
    public void deleteTicket(Long ticketId) {

        requireAdmin();

        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Ticket not found with ID: " + ticketId
                        )
                );

        ticketRepository.delete(ticket);
    }
}
