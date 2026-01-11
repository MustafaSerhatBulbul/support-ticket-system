import { api, ApiError } from './api';
import type { Ticket, TicketFormData, TicketFilters } from '../types';

export const ticketService = {
  async getAll(filters?: TicketFilters): Promise<Ticket[]> {
    try {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.sortBy) params.append('sortBy', filters.sortBy);
      if (filters?.sortOrder) params.append('sortOrder', filters.sortOrder);
      
      const queryString = params.toString();
      const endpoint = queryString ? `/tickets?${queryString}` : '/tickets';
      
      return await api.get<Ticket[]>(endpoint);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new Error('Talepler yüklenirken bir hata oluştu');
    }
  },

  async getById(id: string): Promise<Ticket> {
    try {
      return await api.get<Ticket>(`/tickets/${id}`);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new Error('Talep yüklenirken bir hata oluştu');
    }
  },

  async create(data: TicketFormData): Promise<Ticket> {
    try {
      return await api.post<Ticket>('/tickets', {
        title: data.title,
        description: data.description,
      });
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new Error('Talep oluşturulurken bir hata oluştu');
    }
  },

  async update(id: string, data: TicketFormData): Promise<Ticket> {
    try {
      return await api.put<Ticket>(`/tickets/${id}`, data);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new Error('Talep güncellenirken bir hata oluştu');
    }
  },

  async delete(id: string): Promise<void> {
    try {
      await api.delete(`/tickets/${id}`);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new Error('Talep silinirken bir hata oluştu');
    }
  },
};

