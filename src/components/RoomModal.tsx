import React, { useEffect, useState } from 'react';
import { RoomFormValues } from '../types';

interface RoomModalProps {
  isEditing: boolean;
  initialValues: RoomFormValues;
  submitting: boolean;
  serverError: string;
  onClose: () => void;
  onSubmit: (values: RoomFormValues) => Promise<void>;
}

export default function RoomModal({
  isEditing,
  initialValues,
  submitting,
  serverError,
  onClose,
  onSubmit,
}: RoomModalProps) {
  const [values, setValues] = useState<RoomFormValues>(initialValues);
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

    const trimmedName = values.name.trim();
    const capacityNum = Number.parseInt(values.capacity, 10);

    if (!trimmedName) {
      setValidationError('Nama ruangan wajib diisi.');
      return;
    }
    if (Number.isNaN(capacityNum) || capacityNum < 1 || capacityNum > 1000) {
      setValidationError('Kapasitas ruangan harus berupa angka antara 1 sampai 1000.');
      return;
    }

    await onSubmit({
      name: trimmedName,
      capacity: String(capacityNum),
      description: values.description.trim() || 'Ruangan Kampus',
    });
  };

  const displayError = validationError || serverError;

  return (
    <div
      className="archtka-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-modal-title"
    >
      <div className="archtka-modal-dialog p-4" style={{ maxWidth: '420px' }}>
        <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
          <h5 id="room-modal-title" className="fw-bold mb-0">
            🏢 {isEditing ? 'Edit Ruangan' : 'Tambah Ruangan'}
          </h5>
          <button
            type="button"
            className="btn-close"
            aria-label="Tutup modal ruangan"
            disabled={submitting}
            onClick={onClose}
          />
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-3">
            <label
              htmlFor="room-name-input"
              className="form-label small fw-bold archtka-text-muted"
            >
              Nama Ruangan
            </label>
            <input
              id="room-name-input"
              type="text"
              className="form-control rounded-3 py-2 soft-input"
              placeholder="Misal: Aula Utama"
              required
              value={values.name}
              onChange={(e) => setValues({ ...values, name: e.target.value })}
            />
          </div>

          <div className="mb-3">
            <label
              htmlFor="room-capacity-input"
              className="form-label small fw-bold archtka-text-muted"
            >
              Kapasitas (Orang)
            </label>
            <input
              id="room-capacity-input"
              type="number"
              min={1}
              max={1000}
              className="form-control rounded-3 py-2 soft-input"
              placeholder="Misal: 100"
              required
              value={values.capacity}
              onChange={(e) =>
                setValues({ ...values, capacity: e.target.value })
              }
            />
          </div>

          <div className="mb-4">
            <label
              htmlFor="room-description-input"
              className="form-label small fw-bold archtka-text-muted"
            >
              Keterangan / Fasilitas
            </label>
            <input
              id="room-description-input"
              type="text"
              className="form-control rounded-3 py-2 soft-input"
              placeholder="Misal: Proyektor, AC, Gedung D4 Lt. 2"
              value={values.description}
              onChange={(e) =>
                setValues({ ...values, description: e.target.value })
              }
            />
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
                : 'Simpan Ruangan'}
          </button>
        </form>
      </div>
    </div>
  );
}
