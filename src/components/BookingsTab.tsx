import React from 'react';
import { Booking, BookingStatus, Room } from '../types';
import { formatDateTime, getStatusBadgeClass } from '../utils/format';

interface BookingsTabProps {
  bookings: Booking[];
  rooms: Room[];
  currentPage: number;
  itemsPerPage: number;
  busyBookingId: number | null;
  onUpdateStatus: (id: number, status: BookingStatus) => void;
  onEdit: (booking: Booking) => void;
  onDelete: (id: number) => void;
}

export default function BookingsTab({
  bookings,
  rooms,
  currentPage,
  itemsPerPage,
  busyBookingId,
  onUpdateStatus,
  onEdit,
  onDelete,
}: BookingsTabProps) {
  return (
    <div className="card border-0 shadow-sm table-card">
      <div className="card-body p-0 table-responsive">
        <table className="table-custom" style={{ minWidth: '850px' }}>
          <thead>
            <tr>
              <th className="ps-4">No.</th>
              <th>Pengaju</th>
              <th>Ruangan</th>
              <th>Jadwal Pelaksanaan</th>
              <th className="text-center">Verifikasi</th>
              <th className="text-center">Status</th>
              <th className="text-center pe-4">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking, index) => {
              const roomName =
                rooms.find((r) => r.id === booking.roomId)?.name ||
                `Ruang #${booking.roomId}`;
              const isBusy = busyBookingId === booking.id;

              return (
                <tr key={booking.id}>
                  <td className="ps-4 fw-bold archtka-text-muted">
                    {(currentPage - 1) * itemsPerPage + index + 1}
                  </td>
                  <td className="fw-bold">{booking.borrowerName}</td>
                  <td className="fw-medium">{roomName}</td>
                  <td>
                    <div>{formatDateTime(booking.bookingDate)}</div>
                    {booking.endTime && (
                      <div className="small archtka-text-muted">
                        s.d {formatDateTime(booking.endTime)}
                      </div>
                    )}
                  </td>
                  <td className="text-center">
                    {booking.status === 'Pending' ? (
                      <div className="d-flex justify-content-center gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          className="btn badge rounded-pill badge-approved px-3 py-2 border-0 fw-bold shadow-sm"
                          onClick={() => onUpdateStatus(booking.id, 'Approved')}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          className="btn badge rounded-pill badge-rejected px-3 py-2 border-0 fw-bold shadow-sm"
                          onClick={() => onUpdateStatus(booking.id, 'Rejected')}
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="small text-muted">- Selesai -</span>
                    )}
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
                  <td className="text-center pe-4">
                    <button
                      type="button"
                      disabled={isBusy}
                      className="emoji-btn me-1"
                      title={`Edit pengajuan ${booking.borrowerName}`}
                      aria-label={`Edit pengajuan ${booking.borrowerName}`}
                      onClick={() => onEdit(booking)}
                    >
                      ✏️
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      className="emoji-btn"
                      title={`Hapus pengajuan ${booking.borrowerName}`}
                      aria-label={`Hapus pengajuan ${booking.borrowerName}`}
                      onClick={() => onDelete(booking.id)}
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              );
            })}

            {bookings.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-5 text-muted bg-white">
                  Tidak ada pengajuan ditemukan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
