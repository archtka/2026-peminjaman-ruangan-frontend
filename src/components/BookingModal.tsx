import React, { useEffect, useState } from 'react';
import { BookingFormValues, Room } from '../types';

interface BookingModalProps {
  isEditing: boolean;
  rooms: Room[];
  initialValues: BookingFormValues;
  submitting: boolean;
  serverError: string;
  onClose: () => void;
  onSubmit: (values: BookingFormValues) => Promise<void>;
}

export default function BookingModal({
  isEditing,
  rooms,
  initialValues,
  submitting,
  serverError,
  onClose,
  onSubmit,
}: BookingModalProps) {
  const [values, setValues] = useState<BookingFormValues>(initialValues);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    setValues(initialValues);
    setValidationError('');
  }, [initialValues]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, submitting]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    const trimmedBorrower = values.borrowerName.trim();
    if (!trimmedBorrower) {
      setValidationError('Nama pengaju wajib diisi.');
      return;
    }
    if (!values.roomId) {
      setValidationError('Silakan pilih ruangan terlebih dahulu.');
      return;
    }
    if (!values.bookingDate || !values.endTime) {
      setValidationError('Waktu mulai dan waktu selesai wajib diisi.');
      return;
    }

    const startMs = new Date(values.bookingDate).getTime();
    const endMs = new Date(values.endTime).getTime();
    if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
      setValidationError('Format tanggal atau waktu tidak valid.');
      return;
    }
    if (endMs <= startMs) {
      setValidationError('Waktu selesai harus lebih lambat daripada waktu mulai.');
      return;
    }

    await onSubmit({
      ...values,
      borrowerName: trimmedBorrower,
    });
  };

  const displayError = validationError || serverError;

  return (
    <div
      className="archtka-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="archtka-modal-dialog p-4" style={{ maxWidth: '460px' }}>
        <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
          <h5 id="booking-modal-title" className="fw-bold mb-0">
            {isEditing ? '✏️ Edit Data Pengajuan' : '📝 Input Pengajuan'}
          </h5>
          <button
            type="button"
            className="btn-close"
            aria-label="Tutup modal pengajuan"
            disabled={submitting}
            onClick={onClose}
          />
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label
              htmlFor="booking-borrower-input"
              className="form-label small fw-bold archtka-text-muted"
            >
              Nama Pengaju
            </label>
            <input
              id="booking-borrower-input"
              type="text"
              className="form-control rounded-3 py-2 soft-input"
              placeholder="Ketik nama lengkap..."
              required
              value={values.borrowerName}
              onChange={(e) =>
                setValues({ ...values, borrowerName: e.target.value })
              }
            />
          </div>

          <div className="mb-3">
            <label
              htmlFor="booking-room-select"
              className="form-label small fw-bold archtka-text-muted"
            >
              Pilihan Prasarana
            </label>
            <select
              id="booking-room-select"
              className="form-select rounded-3 py-2 soft-input"
              required
              value={values.roomId}
              onChange={(e) => setValues({ ...values, roomId: e.target.value })}
            >
              <option value="" disabled>
                -- Silakan Pilih Ruangan --
              </option>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.name} (Max: {room.capacity} orang)
                </option>
              ))}
            </select>
          </div>

          <div className="row mb-4">
            <div className="col-sm-6 mb-3 mb-sm-0">
              <label
                htmlFor="booking-start-input"
                className="form-label small fw-bold archtka-text-muted"
              >
                Waktu Mulai
              </label>
              <input
                id="booking-start-input"
                type="datetime-local"
                className="form-control rounded-3 py-2 soft-input"
                required
                value={values.bookingDate}
                onChange={(e) =>
                  setValues({ ...values, bookingDate: e.target.value })
                }
              />
            </div>
            <div className="col-sm-6">
              <label
                htmlFor="booking-end-input"
                className="form-label small fw-bold archtka-text-muted"
              >
                Waktu Selesai
              </label>
              <input
                id="booking-end-input"
                type="datetime-local"
                className="form-control rounded-3 py-2 soft-input"
                required
                value={values.endTime}
                onChange={(e) =>
                  setValues({ ...values, endTime: e.target.value })
                }
              />
            </div>
          </div>

          {displayError && (
            <div className="alert alert-danger py-2 px-3 small" role="alert">
              {displayError}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-pastel-primary w-100 rounded-pill py-2 shadow-sm"
          >
            {submitting
              ? 'Menyimpan...'
              : isEditing
                ? 'Simpan Perubahan'
                : 'Simpan Pengajuan'}
          </button>
        </form>
      </div>
    </div>
  );
}
