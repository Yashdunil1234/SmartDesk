
package com.yash.smartdesk.repository;

import com.yash.smartdesk.entity.Ticket;
import com.yash.smartdesk.enums.TicketPriority;
import com.yash.smartdesk.enums.TicketStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

    List<Ticket> findByCreatedById(Long userId);

    List<Ticket> findByAssignedAgentId(Long agentId);

    List<Ticket> findByStatus(TicketStatus status);

    // Find tickets by priority
    List<Ticket> findByPriority(TicketPriority priority);
}
