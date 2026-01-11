import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ticketService } from '../services/ticket.service';
import { Ticket, TicketFilters, TicketFormData } from '../types';
import { TicketCard } from '../components/TicketCard';
import { TicketModal } from '../components/TicketModal';
import { TicketForm } from '../components/TicketForm';
import { FilterBar } from '../components/FilterBar';

export const Tickets: React.FC = () => {
  const { user, logout, isAdmin } = useAuth();
  const [allTickets, setAllTickets] = useState<Ticket[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);
  const [filters, setFilters] = useState<TicketFilters>({
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const loadTickets = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await ticketService.getAll(isAdmin ? filters : undefined);
      setAllTickets(data);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || 'Talepler yüklenirken bir hata oluştu');
      } else {
        setError('Talepler yüklenirken bir hata oluştu');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, isAdmin ? filters.status : null, isAdmin ? filters.sortBy : null, isAdmin ? filters.sortOrder : null]);

  useEffect(() => {
    const applyFilters = () => {
      let filtered = [...allTickets];

      // Client-side filtering for regular users (admin uses server-side filtering)
      if (!isAdmin && filters.status) {
        filtered = filtered.filter((ticket) => ticket.status === filters.status);
      }

      // Client-side sorting for regular users (admin uses server-side sorting)
      if (!isAdmin) {
        filtered.sort((a, b) => {
          const aValue = filters.sortBy === 'updatedAt' ? a.updatedAt : a.createdAt;
          const bValue = filters.sortBy === 'updatedAt' ? b.updatedAt : b.createdAt;
          
          if (filters.sortOrder === 'asc') {
            return aValue.localeCompare(bValue);
          } else {
            return bValue.localeCompare(aValue);
          }
        });
      }

      setTickets(filtered);
    };

    applyFilters();
  }, [filters, allTickets, isAdmin]);

  const handleCreateTicket = async (formData: TicketFormData) => {
    try {
      await ticketService.create(formData);
      setShowCreateForm(false);
      await loadTickets();
    } catch (err: unknown) {
      if (err instanceof Error) {
        alert(err.message || 'Talep oluşturulurken bir hata oluştu');
      } else {
        alert('Talep oluşturulurken bir hata oluştu');
      }
    }
  };

  const handleUpdateTicket = async (formData: TicketFormData) => {
    if (!editingTicket) return;

    try {
      // Kullanıcı sadece kendi talebini düzenleyebilir ve status değiştiremez
      const updateData: TicketFormData = {
        title: formData.title,
        description: formData.description,
      };
      
      // Sadece admin status değiştirebilir
      if (isAdmin && formData.status) {
        updateData.status = formData.status;
      }
      
      await ticketService.update(editingTicket.id, updateData);
      setEditingTicket(null);
      await loadTickets();
      if (selectedTicket?.id === editingTicket.id) {
        const updated = await ticketService.getById(editingTicket.id);
        setSelectedTicket(updated);
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        alert(err.message || 'Talep güncellenirken bir hata oluştu');
      } else {
        alert('Talep güncellenirken bir hata oluştu');
      }
    }
  };

  const handleDeleteTicket = async (ticketId: string) => {
    if (!confirm('Bu talebi silmek istediğinizden emin misiniz?')) {
      return;
    }

    try {
      await ticketService.delete(ticketId);
      if (selectedTicket?.id === ticketId) {
        setSelectedTicket(null);
      }
      await loadTickets();
    } catch (err: unknown) {
      if (err instanceof Error) {
        alert(err.message || 'Talep silinirken bir hata oluştu');
      } 
      else {
        alert('Talep silinirken bir hata oluştu');
      }
    }
  };

  const handleTicketClick = async (ticket: Ticket) => {
    try {
      const fullTicket = await ticketService.getById(ticket.id);
      setSelectedTicket(fullTicket);
    } catch (err: unknown) {
      if (err instanceof Error) {
        alert(err.message || 'Talep detayları yüklenirken bir hata oluştu');
      } else {
        alert('Talep detayları yüklenirken bir hata oluştu');
      }
    }
  };

  const canEditTicket = (ticket: Ticket) => {
    return isAdmin || ticket.userId === user?.id;
  };

  const canDeleteTicket = (ticket: Ticket) => {
    return isAdmin || ticket.userId === user?.id;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      <nav className="bg-white/80 backdrop-blur-md shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Destek Talepleri
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-100">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                  {user?.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">{user?.name}</p>
                  <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
                </div>
              </div>
              <button
                onClick={logout}
                className="px-4 py-2 text-sm font-semibold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm hover:shadow-md flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Çıkış Yap
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
              {isAdmin ? 'Tüm Talepler' : 'Taleplerim'}
            </h2>
            <p className="text-gray-600 mt-1">Destek taleplerinizi yönetin ve takip edin</p>
          </div>
          <button
            onClick={() => setShowCreateForm(true)}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 font-semibold flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Yeni Talep Oluştur
          </button>
        </div>

        <FilterBar
          filters={filters}
          onFilterChange={setFilters}
          isAdmin={isAdmin}
        />

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-lg mb-4 shadow-sm animate-slide-up">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="font-medium">{error}</span>
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-4 animate-pulse">
              <svg className="w-8 h-8 text-white animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
            <p className="text-gray-600 font-medium">Talepler yükleniyor...</p>
          </div>
        ) : tickets.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-gray-100 to-gray-200 rounded-full mb-4">
              <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Talep bulunamadı</h3>
            <p className="text-gray-500 mb-6">İlk destek talebinizi oluşturarak başlayın</p>
            <button
              onClick={() => setShowCreateForm(true)}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold inline-flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              İlk Talebinizi Oluşturun
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                onClick={() => handleTicketClick(ticket)}
                onEdit={
                  canEditTicket(ticket)
                    ? () => setEditingTicket(ticket)
                    : undefined
                }
                onDelete={
                  canDeleteTicket(ticket)
                    ? () => handleDeleteTicket(ticket.id)
                    : undefined
                }
                canEdit={canEditTicket(ticket)}
                canDelete={canDeleteTicket(ticket)}
              />
            ))}
          </div>
        )}
      </main>

      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8 border border-gray-100 animate-scale">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Yeni Talep Oluştur
              </h2>
            </div>
            <TicketForm
              onSubmit={handleCreateTicket}
              onCancel={() => setShowCreateForm(false)}
            />
          </div>
        </div>
      )}

      {editingTicket && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8 border border-gray-100 animate-scale">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Talebi Düzenle
              </h2>
            </div>
            <TicketForm
              ticket={editingTicket}
              onSubmit={handleUpdateTicket}
              onCancel={() => setEditingTicket(null)}
            />
          </div>
        </div>
      )}

      {selectedTicket && (
        <TicketModal
          ticket={selectedTicket}
          onClose={() => setSelectedTicket(null)}
          onEdit={
            canEditTicket(selectedTicket)
              ? () => {
                  setSelectedTicket(null);
                  setEditingTicket(selectedTicket);
                }
              : undefined
          }
          onDelete={
            canDeleteTicket(selectedTicket)
              ? () => handleDeleteTicket(selectedTicket.id)
              : undefined
          }
          canEdit={canEditTicket(selectedTicket)}
          canDelete={canDeleteTicket(selectedTicket)}
        />
      )}
    </div>
  );
};

