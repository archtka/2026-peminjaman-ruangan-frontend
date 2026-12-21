import React from 'react';
import { Room } from '../types';

interface RoomsTabProps {
  rooms: Room[];
  currentPage: number;
  itemsPerPage: number;
  onEdit: (room: Room) => void;
  onDelete: (id: number) => void;
}

export default function RoomsTab({
  rooms,
  currentPage,
  itemsPerPage,
  onEdit,
  onDelete,
}: RoomsTabProps) {
  return (
    <div className="card border-0 shadow-sm table-card">
      <div className="card-body p-0 table-responsive">
        <table className="table-custom">
          <thead>
            <tr>
              <th className="ps-4">No.</th>
              <th>Nama Ruangan</th>
              <th>Kapasitas</th>
              <th>Keterangan</th>
              <th className="text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {rooms.map((room, index) => (
              <tr key={room.id}>
                <td className="ps-4 fw-bold archtka-text-muted">
                  {(currentPage - 1) * itemsPerPage + index + 1}
                </td>
                <td className="fw-bold">{room.name}</td>
                <td>{room.capacity} Orang</td>
                <td>
                  <span className="small text-muted">
                    {room.description || 'Prasarana Terdaftar'}
                  </span>
                </td>
                <td className="text-center">
                  <button
                    type="button"
                    className="emoji-btn me-2"
                    title={`Edit ${room.name}`}
                    aria-label={`Edit ruangan ${room.name}`}
                    onClick={() => onEdit(room)}
                  >
                    ✏️
                  </button>
                  <button
                    type="button"
                    className="emoji-btn"
                    title={`Hapus ${room.name}`}
                    aria-label={`Hapus ruangan ${room.name}`}
                    onClick={() => onDelete(room.id)}
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            ))}

            {rooms.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-5 text-muted bg-white">
                  Tidak ada data ruangan ditemukan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
