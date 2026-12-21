import React from 'react';
import { Booking, Room } from '../types';
import { getStatusBadgeClass, splitHistoryLines } from '../utils/format';

interface HistoryTabProps {
  bookings: Booking[];
  rooms: Room[];
  currentPage: number;
  itemsPerPage: number;
  onViewHistory: (booking: Booking) => void;
}

export default function HistoryTab({
  bookings,
  rooms,
  currentPage,
  itemsPerPage,
  onViewHistory,
}: HistoryTabProps) {
  return (
    <div className="card border-0 shadow-sm table-card">
      <div className="card-body p-0 table-responsive">
        <table className="table-custom">
          <thead>
            <tr>
              <th className="ps-4">No.</th>
              <th>Peminjam &amp; Ruang</th>
              <th className="text-center">Status Akhir</th>
              <th>Riwayat Terakhir</th>
              <th className="text-center pe-4">Detail</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking, index) => {
              const roomName =
                rooms.find((r) => r.id === booking.roomId)?.name ||
                `Ruang #${booking.roomId}`;
              const historyLines = splitHistoryLines(booking.statusHistory);
              const lastHistory =
                historyLines.length > 0
                  ? historyLines[historyLines.length - 1]
                  : 'Belum ada catatan riwayat.';

              return (
                <tr key={booking.id}>
                  <td className="ps-4 fw-bold archtka-text-muted">
                    {(currentPage - 1) * itemsPerPage + index + 1}
                  </td>
                  <td>
                    <div className="fw-bold">{booking.borrowerName}</div>
                    <div className="small archtka-text-muted">{roomName}</div>
                  </td>
                  <td className="text-center">
                    <span
                      className={`badge rounded-pill px-3 py-2 shadow-sm ${getStatusBadgeClass(
                        booking.status
                      )}`}
                    >
                      {booking.status}
                    </span>
                  </td>
                  <td style={{ maxWidth: '320px' }}>
                    <span className="text-truncate d-inline-block w-100">
                      {lastHistory}
                    </span>
                  </td>
                  <td className="text-center pe-4">
                    <button
                      type="button"
                      className="btn badge rounded-pill badge-approved px-3 py-2 border-0 fw-bold shadow-sm"
                      onClick={() => onViewHistory(booking)}
                    >
                      Lihat Log Lengkap
                    </button>
                  </td>
                </tr>
              );
            })}

            {bookings.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center py-5 text-muted bg-white">
                  Belum ada riwayat yang tercatat.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
