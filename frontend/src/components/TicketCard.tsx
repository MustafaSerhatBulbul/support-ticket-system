import React from 'react';
import { Ticket } from '../types';

interface TicketCardProps {
  ticket: Ticket;
  onClick: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  canEdit?: boolean;
  canDelete?: boolean;
}

export const TicketCard: React.FC<TicketCardProps> = ({
  ticket,
  onClick,
  onEdit,
  onDelete,
  canEdit = false,
  canDelete = false,
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-blue-200';
      case 'in-progress':
        return 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-amber-200';
      case 'closed':
        return 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-green-200';
      default:
        return 'bg-gradient-to-r from-gray-400 to-gray-500 text-white shadow-gray-200';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div
      className="group bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 p-6 cursor-pointer border border-gray-100 hover:border-blue-200 hover:-translate-y-1 animate-fade-in relative overflow-hidden"
      onClick={onClick}
    >
      {/* Decorative gradient bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-lg font-bold text-gray-800 flex-1 pr-2 group-hover:text-blue-600 transition-colors">
          {ticket.title}
        </h3>
        <span
          className={`px-3 py-1.5 rounded-full text-xs font-semibold shadow-md ${getStatusColor(
            ticket.status
          )} whitespace-nowrap`}
        >
          {ticket.status === 'open' ? 'Açık' : ticket.status === 'in-progress' ? 'Devam Ediyor' : 'Kapalı'}
        </span>
      </div>

      {ticket.description && (
        <div className="mb-4">
          <p className="text-sm text-gray-600 leading-relaxed line-clamp-2">
            {ticket.description}
          </p>
        </div>
      )}

      <div className="text-sm text-gray-600 mb-4 space-y-1">
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span className="text-gray-500">Oluşturulma: {formatDate(ticket.createdAt)}</span>
        </div>
        {ticket.updatedAt !== ticket.createdAt && (
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span className="text-gray-500">Güncelleme: {formatDate(ticket.updatedAt)}</span>
          </div>
        )}
      </div>

      {(canEdit || canDelete) && (
        <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100" onClick={(e) => e.stopPropagation()}>
          {canEdit && (
            <button
              onClick={onEdit}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 text-sm font-medium shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95"
            >
              Düzenle
            </button>
          )}
          {canDelete && (
            <button
              onClick={onDelete}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-200 text-sm font-medium shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95"
            >
              Sil
            </button>
          )}
        </div>
      )}
    </div>
  );
};

