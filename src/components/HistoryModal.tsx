import React, { useEffect } from 'react';
import { Booking } from '../types';
import { formatDateTime, splitHistoryLines } from '../utils/format';

interface HistoryModalProps {
  booking: Booking;
  roomName: string;
  onClose: () => void;
}

export default function HistoryModal({
  booking,
  roomName,
  onClose,
}: HistoryModalProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const historyLines = splitHistoryLines(booking.statusHistory);

  return (
    <div
      className="archtka-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-modal-title"
    >
      <div
        className="archtka-modal-dialog overflow-hidden"
        style={{ maxWidth: '500px' }}
      >
        <div
          className="px-4 py-3 d-flex justify-content-between align-items-center border-bottom"
          style={{ backgroundColor: 'var(--archtka-primary)' }}
        >
          <h5 id="history-modal-title" className="fw-bold mb-0">
            Riwayat Sistem
          </h5>
          <button
            type="button"
            className="btn-close"
            aria-label="Tutup log riwayat"
            onClick={onClose}
          />
        </div>

        <div className="p-4 bg-white" style={{ maxHeight: '55vh', overflowY: 'auto' }}>
          <div className="mb-3">
            <h6 className="fw-bold mb-0">{booking.borrowerName}</h6>
            <small className="archtka-text-muted d-block">{roomName}</small>
            <small className="archtka-text-muted">
              {formatDateTime(booking.bookingDate)}
              {booking.endTime ? ` s.d ${formatDateTime(booking.endTime)}` : ''}
            </small>
          </div>

          <div
            className="rounded-3 p-3 border shadow-sm small"
            style={{ backgroundColor: 'var(--archtka-bg)' }}
          >
            {historyLines.length > 0 ? (
              historyLines.map((historyItem, index) => (
                <div
                  key={`${booking.id}-log-${index}`}
                  className="mb-2 pb-2 border-bottom border-white fw-medium text-secondary"
                >
                  {historyItem}
                </div>
              ))
            ) : (
              <div className="text-muted">Belum ada log sistem.</div>
            )}
          </div>
        </div>

        <div
          className="p-3 text-end border-top"
          style={{ backgroundColor: 'var(--archtka-bg)' }}
        >
          <button
            type="button"
            className="btn btn-light rounded-pill px-4 fw-bold shadow-sm"
            onClick={onClose}
          >
            Tutup Log
          </button>
        </div>
      </div>
    </div>
  );
}
