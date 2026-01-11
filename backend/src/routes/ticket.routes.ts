import { Router } from "express";
import {
  CreateTicketSchema,
  UpdateTicketSchema,
  TicketStatus,
} from "../models/ticket.model";
import { validateBody } from "../middleware/validation.middleware";
import { authenticate, AuthRequest } from "../middleware/auth.middleware";
import {
  createTicket,
  getTicketById,
  getUserTickets,
  getAllTickets,
  updateTicket,
  deleteTicket,
} from "../services/ticket.service";

const router = Router();

// All ticket routes require authentication
router.use(authenticate);

// Create a ticket
router.post("/", validateBody(CreateTicketSchema), (req: AuthRequest, res) => {
  try {
    const ticket = createTicket(req.user!.userId, req.body);
    res.status(201).json(ticket);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'An error occurred';
    res.status(400).json({ error: message });
  }
});

// Get tickets (user's own or all if admin)
router.get("/", (req: AuthRequest, res) => {
  try {
    const { sortBy, sortOrder, status } = req.query;

    // Admins can see all tickets with filtering and sorting
    if (req.user!.isAdmin) {
      const options: {
        sortBy?: "createdAt" | "updatedAt";
        sortOrder?: "asc" | "desc";
        status?: TicketStatus;
      } = {};

      if (sortBy && (sortBy === "createdAt" || sortBy === "updatedAt")) {
        options.sortBy = sortBy;
      }

      if (sortOrder && (sortOrder === "asc" || sortOrder === "desc")) {
        options.sortOrder = sortOrder;
      }

      if (
        status &&
        ["open", "in-progress", "closed"].includes(status as string)
      ) {
        options.status = status as TicketStatus;
      }

      const tickets = getAllTickets(options);
      return res.json(tickets);
    }

    // Regular users only see their own tickets
    const tickets = getUserTickets(req.user!.userId);
    res.json(tickets);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'An error occurred';
    res.status(400).json({ error: message });
  }
});

// Get a specific ticket
router.get("/:id", (req: AuthRequest, res) => {
  try {
    const ticket = getTicketById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ error: "Ticket not found" });
    }

    // Check permissions
    if (!req.user!.isAdmin && ticket.userId !== req.user!.userId) {
      return res
        .status(403)
        .json({ error: "You do not have permission to view this ticket" });
    }

    res.json(ticket);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'An error occurred';
    res.status(400).json({ error: message });
  }
});

// Update a ticket
router.put(
  "/:id",
  validateBody(UpdateTicketSchema),
  (req: AuthRequest, res) => {
    try {
      const ticket = updateTicket(
        req.params.id,
        req.user!.userId,
        req.user!.isAdmin,
        req.body
      );
      res.json(ticket);
    } catch (error: any) {
      if (error.message === "Ticket not found") {
        return res.status(404).json({ error: error.message });
      }
      if (error.message.includes("permission")) {
        return res.status(403).json({ error: error.message });
      }
      res.status(400).json({ error: error.message });
    }
  }
);

// Delete a ticket
router.delete("/:id", (req: AuthRequest, res) => {
  try {
    deleteTicket(req.params.id, req.user!.userId, req.user!.isAdmin);
    res.status(204).send();
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "Ticket not found") {
        return res.status(404).json({ error: error.message });
      }
      if (error.message.includes("permission")) {
        return res.status(403).json({ error: error.message });
      }
      return res.status(400).json({ error: error.message });
    }
    res.status(400).json({ error: 'An error occurred' });
  }
});

export default router;
