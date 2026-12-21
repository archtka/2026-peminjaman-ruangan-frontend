import React from 'react';
import { ActiveTab } from '../types';

interface DashboardTabProps {
  totalRooms: number;
  totalBookings: number;
  pendingBookings: number;
  totalHistory: number;
  onNavigateTab: (tab: ActiveTab) => void;
  onCreateBooking: () => void;
}

export default function DashboardTab({
  totalRooms,
  totalBookings,
  pendingBookings,
  totalHistory,
  onNavigateTab,
  onCreateBooking,
}: DashboardTabProps) {
  return (
    <section aria-label="Ringkasan Dashboard">
      <div className="card border-0 mb-5 overflow-hidden hero-banner">
        <div className="card-body p-4 p-md-5 d-flex flex-column-reverse flex-md-row justify-content-between align-items-center">
          <div
            className="text-center text-md-start ps-md-4 mt-4 mt-md-0"
            style={{ maxWidth: '650px' }}
          >
            <h1
              className="h2 fw-bold mb-3"
              style={{ lineHeight: '1.25' }}
            >
              Selamat Datang di <br className="d-none d-md-block" />
              Aplikasi Peminjaman Ruangan
            </h1>
            <p
              className="mb-0"
              style={{ color: '#4a5568', fontSize: '1.05rem', lineHeight: '1.6' }}
            >
              Kelola ketersediaan prasarana, pantau seluruh pengajuan masuk, serta
              periksa riwayat aktivitas dengan antarmuka yang lebih cerdas, rapi,
              dan elegan.
            </p>
          </div>

          <div
            className="display-1 pe-md-4"
            aria-hidden="true"
            style={{ textShadow: '3px 3px 6px rgba(0,0,0,0.08)' }}
          >
            📅🗝️
          </div>
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-3 col-sm-6">
          <button
            type="button"
            className="card stat-card h-100 p-4 d-flex flex-column justify-content-between"
            onClick={() => onNavigateTab('ruangan')}
          >
            <div className="d-flex align-items-center mb-3 w-100">
              <div
                className="rounded-circle stat-icon d-flex align-items-center justify-content-center me-3"
                style={{ backgroundColor: 'var(--archtka-primary)' }}
                aria-hidden="true"
              >
                🏢
              </div>
              <div>
                <h2 className="text-muted mb-0 small fw-bold">Total Ruangan</h2>
                <p className="h3 fw-bold mb-0">{totalRooms}</p>
              </div>
            </div>
            <div className="border-top pt-2 mt-2 text-end small fw-bold w-100 archtka-text-muted">
              Lihat Detail ➔
            </div>
          </button>
        </div>

        <div className="col-md-3 col-sm-6">
          <button
            type="button"
            className="card stat-card h-100 p-4 d-flex flex-column justify-content-between"
            onClick={onCreateBooking}
          >
            <div className="d-flex align-items-center mb-3 w-100">
              <div
                className="rounded-circle stat-icon d-flex align-items-center justify-content-center me-3"
                style={{ backgroundColor: '#f1f5f9' }}
                aria-hidden="true"
              >
                📝
              </div>
              <div>
                <h2 className="text-muted mb-0 small fw-bold">Total Pengajuan</h2>
                <p className="h3 fw-bold mb-0">{totalBookings}</p>
              </div>
            </div>
            <div className="border-top pt-2 mt-2 text-end small fw-bold w-100 archtka-text-muted">
              Buat Baru ➔
            </div>
          </button>
        </div>

        <div className="col-md-3 col-sm-6">
          <button
            type="button"
            className="card stat-card h-100 p-4 d-flex flex-column justify-content-between"
            onClick={() => onNavigateTab('peminjaman')}
          >
            <div className="d-flex align-items-center mb-3 w-100">
              <div
                className="rounded-circle stat-icon d-flex align-items-center justify-content-center me-3"
                style={{ backgroundColor: 'var(--archtka-warning)' }}
                aria-hidden="true"
              >
                ⏳
              </div>
              <div>
                <h2 className="text-muted mb-0 small fw-bold">Menunggu ACC</h2>
                <p className="h3 fw-bold mb-0">{pendingBookings}</p>
              </div>
            </div>
            <div className="border-top pt-2 mt-2 text-end small fw-bold w-100 archtka-text-muted">
              Verifikasi ➔
            </div>
          </button>
        </div>

        <div className="col-md-3 col-sm-6">
          <button
            type="button"
            className="card stat-card h-100 p-4 d-flex flex-column justify-content-between"
            onClick={() => onNavigateTab('riwayat')}
          >
            <div className="d-flex align-items-center mb-3 w-100">
              <div
                className="rounded-circle stat-icon d-flex align-items-center justify-content-center me-3"
                style={{ backgroundColor: 'var(--archtka-danger)' }}
                aria-hidden="true"
              >
                📜
              </div>
              <div>
                <h2 className="text-muted mb-0 small fw-bold">Total Riwayat</h2>
                <p className="h3 fw-bold mb-0">{totalHistory}</p>
              </div>
            </div>
            <div className="border-top pt-2 mt-2 text-end small fw-bold w-100 archtka-text-muted">
              Buka Log ➔
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}
