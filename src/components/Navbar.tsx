import React from 'react';
import { ActiveTab } from '../types';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
}

const NAV_ITEMS: Array<{ key: ActiveTab; label: string }> = [
  { key: 'beranda', label: 'Beranda' },
  { key: 'ruangan', label: 'Data Ruangan' },
  { key: 'peminjaman', label: 'Data Peminjaman' },
  { key: 'riwayat', label: 'Riwayat' },
];

export default function Navbar({ activeTab, onTabChange }: NavbarProps) {
  return (
    <header className="bg-white shadow-sm sticky-top mb-4">
      <div className="layout-container px-4 py-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
        <button
          type="button"
          className="brand-btn d-flex align-items-center"
          onClick={() => onTabChange('beranda')}
        >
          <span className="fs-3 me-2" aria-hidden="true">
            🏛️
          </span>
          <span
            className="h4 mb-0 fw-bold"
            style={{ letterSpacing: '-0.5px' }}
          >
            Archtka
          </span>
        </button>

        <nav
          aria-label="Navigasi utama"
          className="d-flex flex-wrap gap-1 justify-content-end"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                className={`custom-tab ${isActive ? 'active' : ''}`}
                onClick={() => onTabChange(item.key)}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
