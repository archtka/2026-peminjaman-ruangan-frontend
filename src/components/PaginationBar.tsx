import React from 'react';

interface PaginationBarProps {
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange: (count: number) => void;
}

export default function PaginationBar({
  currentPage,
  totalPages,
  itemsPerPage,
  totalItems,
  onPageChange,
  onItemsPerPageChange,
}: PaginationBarProps) {
  const safeTotalPages = Math.max(1, totalPages);

  return (
    <div className="d-flex flex-wrap justify-content-between align-items-center mt-3 bg-white p-3 shadow-sm rounded-4 gap-2">
      <div className="small fw-bold archtka-text-muted d-flex align-items-center flex-wrap gap-1">
        <label htmlFor="items-per-page-select" className="mb-0">
          Tampilkan
        </label>
        <select
          id="items-per-page-select"
          className="mx-1 rounded soft-input px-2 py-1"
          value={itemsPerPage}
          onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={15}>15</option>
        </select>
        <span>baris per halaman ({totalItems} total data)</span>
      </div>

      <div className="d-flex align-items-center gap-2">
        <button
          type="button"
          className="page-btn"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          Prev
        </button>
        <span className="fw-bold mx-2">
          {currentPage} / {safeTotalPages}
        </span>
        <button
          type="button"
          className="page-btn"
          disabled={currentPage >= safeTotalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
