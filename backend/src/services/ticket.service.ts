import { v4 as uuidv4 } from "uuid";
import dbase from "../config/database";
import {
  Ticket,
  CreateTicketInput,
  UpdateTicketInput,
  TicketStatus,
} from "../models/ticket.model";

export const createTicket = (
  userId: string,
  input: CreateTicketInput
): Ticket => {
  const id = uuidv4();
  const { title, description } = input;
  const now = new Date().toISOString();
  // All tickets are created with 'open' status by default
  const status = "open";

  dbase
    .prepare(
      `
    INSERT INTO tickets (id, title, description, userId, status, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `
    )
    .run(id, title, description, userId, status, now, now);

  const ticket = dbase
    .prepare("SELECT * FROM tickets WHERE id = ?")
    .get(id) as Ticket;
  return ticket;
};

export const getTicketById = (id: string): Ticket | undefined => {
  const ticket = dbase
    .prepare("SELECT * FROM tickets WHERE id = ? AND deletedAt IS NULL")
    .get(id) as Ticket | undefined;
  return ticket;
};

export const getUserTickets = (userId: string): Ticket[] => {
  const tickets = dbase
    .prepare(
      "SELECT id, title, description, userId, status, createdAt, updatedAt, deletedAt FROM tickets WHERE userId = ? AND deletedAt IS NULL ORDER BY createdAt DESC"
    )
    .all(userId) as Ticket[];
  return tickets;
};

export interface ListTicketsOptions {
  sortBy?: "createdAt" | "updatedAt";
  sortOrder?: "asc" | "desc";
  status?: TicketStatus;
}

export const getAllTickets = (
  options: ListTicketsOptions = {}
): Ticket[] => {
  const { sortBy = "createdAt", sortOrder = "desc", status } = options;

  let query =
    "SELECT id, title, description, userId, status, createdAt, updatedAt, deletedAt FROM tickets WHERE deletedAt IS NULL";
  const params: string[] = [];

  if (status) {
    query += " AND status = ?";
    params.push(status);
  }

  query += ` ORDER BY ${sortBy} ${sortOrder.toUpperCase()}`;

  const tickets = dbase.prepare(query).all(...params) as Ticket[];
  return tickets;
};

export const updateTicket = (
  id: string,
  userId: string,
  isAdmin: boolean,
  input: UpdateTicketInput
): Ticket => {
  const ticket = getTicketById(id);

  if (!ticket) {
    throw new Error("Ticket not found");
  }

  // Check permissions
  if (!isAdmin && ticket.userId !== userId) {
    throw new Error("You do not have permission to update this ticket");
  }

  // Only admins can change the status
  if (input.status !== undefined && !isAdmin) {
    throw new Error("Only admins can change ticket status");
  }

  const updates: string[] = [];
  const params: (string | number)[] = [];

  if (input.title !== undefined) {
    updates.push("title = ?");
    params.push(input.title);
  }

  if (input.description !== undefined) {
    updates.push("description = ?");
    params.push(input.description);
  }

  if (input.status !== undefined) {
    updates.push("status = ?");
    params.push(input.status);
  }

  updates.push("updatedAt = ?");
  params.push(new Date().toISOString());

  params.push(id);

  dbase
    .prepare(`UPDATE tickets SET ${updates.join(", ")} WHERE id = ?`)
    .run(...params);

  const updatedTicket = getTicketById(id);
  return updatedTicket!;
};

export const deleteTicket = (
  id: string,
  userId: string,
  isAdmin: boolean
): void => {
  const ticket = getTicketById(id);

  if (!ticket) {
    throw new Error("Ticket not found");
  }

  // Check permissions
  if (!isAdmin && ticket.userId !== userId) {
    throw new Error("You do not have permission to delete this ticket");
  }

  // Soft delete
  dbase
    .prepare("UPDATE tickets SET deletedAt = ? WHERE id = ?")
    .run(new Date().toISOString(), id);
};
