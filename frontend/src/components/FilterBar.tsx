import React from 'react';
import { TicketFilters } from '../types';

interface FilterBarProps {
  filters: TicketFilters;
  onFilterChange: (filters: TicketFilters) => void;
  isAdmin: boolean;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onFilterChange,
}) => {
  const handleStatusChange = (status: string) => {
    onFilterChange({
      ...filters,
      status: status === 'all' ? undefined : (status as TicketFilters['status']),
    });
  };

  const handleSortByChange = (sortBy: string) => {
    onFilterChange({
      ...filters,
      sortBy: sortBy as 'createdAt' | 'updatedAt',
    });
  };

  const handleSortOrderChange = (sortOrder: string) => {
    onFilterChange({
      ...filters,
      sortOrder: sortOrder as 'asc' | 'desc',
    });
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm p-5 rounded-xl shadow-lg mb-6 border border-gray-100">
      <div className="flex items-center gap-2 mb-4">
        <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
        </svg>
        <h3 className="text-sm font-semibold text-gray-700">Filtreleme ve Sıralama</h3>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Durum
          </label>
          <select
            value={filters.status || 'all'}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm hover:shadow-md bg-white"
          >
            <option value="all">Tüm Durumlar</option>
            <option value="open">Açık</option>
            <option value="in-progress">Devam Ediyor</option>
            <option value="closed">Kapalı</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Sırala
          </label>
          <select
            value={filters.sortBy || 'createdAt'}
            onChange={(e) => handleSortByChange(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm hover:shadow-md bg-white"
          >
            <option value="createdAt">Oluşturulma Tarihi</option>
            <option value="updatedAt">Güncelleme Tarihi</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Sıralama
          </label>
          <select
            value={filters.sortOrder || 'desc'}
            onChange={(e) => handleSortOrderChange(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all shadow-sm hover:shadow-md bg-white"
          >
            <option value="desc">Azalan</option>
            <option value="asc">Artan</option>
          </select>
        </div>
      </div>
    </div>
  );
};

