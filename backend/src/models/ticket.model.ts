import { z } from 'zod';

export const TicketStatus = z.enum(['open', 'in-progress', 'closed']);

export const TicketSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1),
  description: z.string(),
  userId: z.string().uuid(),
  status: TicketStatus,
  createdAt: z.string(),
  updatedAt: z.string(),
  deletedAt: z.string().nullable(),
});

export const CreateTicketSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  // Status is not allowed in creation - always defaults to 'open'
});

export const UpdateTicketSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  status: TicketStatus.optional(),
});

export type Ticket = z.infer<typeof TicketSchema>;
export type TicketStatus = z.infer<typeof TicketStatus>;
export type CreateTicketInput = z.infer<typeof CreateTicketSchema>;
export type UpdateTicketInput = z.infer<typeof UpdateTicketSchema>;

