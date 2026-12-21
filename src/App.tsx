import React, { useCallback, useEffect, useMemo, useState } from 'react';
import './styles/theme.css';
import BookingModal from './components/BookingModal';
import BookingsTab from './components/BookingsTab';
import DashboardTab from './components/DashboardTab';
import HistoryModal from './components/HistoryModal';
import HistoryTab from './components/HistoryTab';
import Navbar from './components/Navbar';
import PaginationBar from './components/PaginationBar';
import RoomModal from './components/RoomModal';
import RoomsTab from './components/RoomsTab';
import { bookingsApi, roomsApi } from './services/api';
import {
  ActiveTab,
  Booking,
  BookingFormValues,
  BookingStatus,
  Room,
  RoomFormValues,
  SortOrder,
  StatusFilter,
  ToastMessage,
} from './types';
import { splitHistoryLines, toDateTimeLocalValue } from './utils/format';

const EMPTY_ROOM_FORM: RoomFormValues = {
  name: '',
  capacity: '',
  description: '',
};

const EMPTY_BOOKING_FORM: BookingFormValues = {
  roomId: '',
  borrowerName: '',
  bookingDate: '',
  endTime: '',
};

function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('beranda');

  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [showRoomModal, setShowRoomModal] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState<number | null>(null);
  const [roomForm, setRoomForm] = useState<RoomFormValues>(EMPTY_ROOM_FORM);
  const [savingRoom, setSavingRoom] = useState(false);
  const [roomModalError, setRoomModalError] = useState('');

  const [showBookingModal, setShowBookingModal] = useState(false);
  const [editingBookingId, setEditingBookingId] = useState<number | null>(null);
  const [bookingForm, setBookingForm] =
    useState<BookingFormValues>(EMPTY_BOOKING_FORM);
  const [savingBooking, setSavingBooking] = useState(false);
  const [bookingModalError, setBookingModalError] = useState('');

  const [historyModalBooking, setHistoryModalBooking] =
    useState<Booking | null>(null);
  const [busyBookingId, setBusyBookingId] = useState<number | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const showNotification = useCallback(
    (type: ToastMessage['type'], message: string) => {
      setToast({ type, message });
    },
    []
  );

  const fetchData = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [roomList, bookingList] = await Promise.all([
        roomsApi.list(),
        bookingsApi.list(),
      ]);
      setRooms(Array.isArray(roomList) ? roomList : []);
      setBookings(Array.isArray(bookingList) ? bookingList : []);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Gagal memuat data dari server API.';
      setLoadError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    setSearchQuery('');
    setStatusFilter('ALL');
    setCurrentPage(1);
    setSortOrder('desc');
  }, [activeTab]);

  const stats = useMemo(() => {
    const pendingBookings = bookings.filter((b) => b.status === 'Pending').length;
    const totalHistory = bookings.filter(
      (b) => splitHistoryLines(b.statusHistory).length > 0
    ).length;

    return {
      totalRooms: rooms.length,
      totalBookings: bookings.length,
      pendingBookings,
      totalHistory,
    };
  }, [rooms, bookings]);

  const filteredRooms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...rooms]
      .filter(
        (r) =>
          !q ||
          r.name.toLowerCase().includes(q) ||
          (r.description || '').toLowerCase().includes(q)
      )
      .sort((a, b) =>
        sortOrder === 'asc'
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name)
      );
  }, [rooms, searchQuery, sortOrder]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...bookings]
      .filter((b) => {
        const roomName =
          rooms.find((r) => r.id === b.roomId)?.name.toLowerCase() || '';
        const matchesQuery =
          !q ||
          b.borrowerName.toLowerCase().includes(q) ||
          roomName.includes(q);
        const matchesStatus =
          activeTab !== 'peminjaman' ||
          statusFilter === 'ALL' ||
          b.status === statusFilter;
        return matchesQuery && matchesStatus;
      })
      .sort((a, b) => {
        const timeA = new Date(a.bookingDate).getTime() || 0;
        const timeB = new Date(b.bookingDate).getTime() || 0;
        return sortOrder === 'desc' ? timeB - timeA : timeA - timeB;
      });
  }, [bookings, rooms, searchQuery, statusFilter, sortOrder, activeTab]);

  const totalPagesRooms = Math.ceil(filteredRooms.length / itemsPerPage);
  const paginatedRooms = filteredRooms.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPagesBookings = Math.ceil(filteredBookings.length / itemsPerPage);
  const paginatedBookings = filteredBookings.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // --- HANDLER RUANGAN ---
  const handleOpenCreateRoom = () => {
    setEditingRoomId(null);
    setRoomForm(EMPTY_ROOM_FORM);
    setRoomModalError('');
    setShowRoomModal(true);
  };

  const handleOpenEditRoom = (room: Room) => {
    setEditingRoomId(room.id);
    setRoomForm({
      name: room.name,
      capacity: String(room.capacity),
      description: room.description || '',
    });
    setRoomModalError('');
    setShowRoomModal(true);
  };

  const handleSaveRoom = async (values: RoomFormValues) => {
    setSavingRoom(true);
    setRoomModalError('');
    try {
      const payload = {
        name: values.name,
        capacity: Number.parseInt(values.capacity, 10),
        description: values.description,
      };

      if (editingRoomId !== null) {
        await roomsApi.update(editingRoomId, payload);
        showNotification('success', `Ruangan "${values.name}" berhasil diperbarui.`);
      } else {
        await roomsApi.create(payload);
        showNotification('success', `Ruangan "${values.name}" berhasil ditambahkan.`);
      }

      setShowRoomModal(false);
      setEditingRoomId(null);
      setRoomForm(EMPTY_ROOM_FORM);
      await fetchData();
    } catch (err) {
      setRoomModalError(
        err instanceof Error ? err.message : 'Gagal menyimpan data ruangan.'
      );
    } finally {
      setSavingRoom(false);
    }
  };

  const handleDeleteRoom = async (id: number) => {
    const target = rooms.find((r) => r.id === id);
    if (
      !window.confirm(
        `Hapus ruangan "${target?.name || `#${id}`}" secara permanen?`
      )
    ) {
      return;
    }

    try {
      await roomsApi.remove(id);
      showNotification('success', 'Ruangan berhasil dihapus.');
      await fetchData();
    } catch (err) {
      showNotification(
        'error',
        err instanceof Error ? err.message : 'Gagal menghapus ruangan.'
      );
    }
  };

  // --- HANDLER PEMINJAMAN ---
  const handleOpenCreateBooking = () => {
    setEditingBookingId(null);
    setBookingForm(EMPTY_BOOKING_FORM);
    setBookingModalError('');
    setShowBookingModal(true);
  };

  const handleOpenEditBooking = (booking: Booking) => {
    setEditingBookingId(booking.id);
    setBookingForm({
      roomId: String(booking.roomId),
      borrowerName: booking.borrowerName,
      bookingDate: toDateTimeLocalValue(booking.bookingDate),
      endTime: toDateTimeLocalValue(booking.endTime),
    });
    setBookingModalError('');
    setShowBookingModal(true);
  };

  const handleSaveBooking = async (values: BookingFormValues) => {
    setSavingBooking(true);
    setBookingModalError('');
    try {
      const payload = {
        roomId: Number.parseInt(values.roomId, 10),
        borrowerName: values.borrowerName,
        bookingDate: values.bookingDate,
        endTime: values.endTime,
      };

      if (editingBookingId !== null) {
        await bookingsApi.update(editingBookingId, payload);
        showNotification('success', 'Data pengajuan berhasil diperbarui.');
      } else {
        await bookingsApi.create(payload);
        showNotification(
          'success',
          'Pengajuan peminjaman berhasil diajukan (status: Pending).'
        );
      }

      setShowBookingModal(false);
      setEditingBookingId(null);
      setBookingForm(EMPTY_BOOKING_FORM);
      await fetchData();
      if (activeTab === 'beranda') {
        setActiveTab('peminjaman');
      }
    } catch (err) {
      setBookingModalError(
        err instanceof Error ? err.message : 'Gagal menyimpan pengajuan.'
      );
    } finally {
      setSavingBooking(false);
    }
  };

  const handleUpdateBookingStatus = async (
    id: number,
    status: BookingStatus
  ) => {
    setBusyBookingId(id);
    try {
      await bookingsApi.updateStatus(id, status);
      showNotification(
        'success',
        `Status pengajuan berhasil diubah menjadi ${status}.`
      );
      await fetchData();
    } catch (err) {
      showNotification(
        'error',
        err instanceof Error ? err.message : 'Gagal mengubah status pengajuan.'
      );
    } finally {
      setBusyBookingId(null);
    }
  };

  const handleDeleteBooking = async (id: number) => {
    if (!window.confirm('Hapus data peminjaman ini secara permanen?')) {
      return;
    }

    setBusyBookingId(id);
    try {
      await bookingsApi.remove(id);
      showNotification('success', 'Data peminjaman berhasil dihapus.');
      await fetchData();
    } catch (err) {
      showNotification(
        'error',
        err instanceof Error ? err.message : 'Gagal menghapus peminjaman.'
      );
    } finally {
      setBusyBookingId(null);
    }
  };

  const activeSectionTitle =
    activeTab === 'ruangan'
      ? 'Data Prasarana'
      : activeTab === 'peminjaman'
        ? 'Data Pengajuan'
        : 'Riwayat Status';

  return (
    <div className="archtka-shell">
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />

      <main className="layout-container px-4">
        {loadError && (
          <div
            className="alert alert-danger d-flex flex-wrap justify-content-between align-items-center gap-2 rounded-4 shadow-sm mb-4"
            role="alert"
          >
            <span>{loadError}</span>
            <button
              type="button"
              className="btn btn-sm btn-outline-danger rounded-pill px-3 fw-bold"
              onClick={fetchData}
            >
              Coba Lagi
            </button>
          </div>
        )}

        {toast && (
          <div
            className={`alert ${
              toast.type === 'success' ? 'alert-success' : 'alert-danger'
            } d-flex justify-content-between align-items-center rounded-4 shadow-sm mb-4`}
            role={toast.type === 'error' ? 'alert' : 'status'}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              className="btn-close"
              aria-label="Tutup notifikasi"
              onClick={() => setToast(null)}
            />
          </div>
        )}

        {activeTab !== 'beranda' && (
          <div className="mb-3">
            <button
              type="button"
              className="btn btn-sm bg-white shadow-sm rounded-pill px-3 fw-bold archtka-text-muted"
              style={{ border: '1px solid var(--archtka-border)' }}
              onClick={() => setActiveTab('beranda')}
            >
              ⬅ Kembali ke Beranda
            </button>
          </div>
        )}

        {loading && rooms.length === 0 && bookings.length === 0 ? (
          <div
            className="bg-white rounded-4 shadow-sm p-5 text-center archtka-text-muted"
            role="status"
          >
            <div className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
            <span>Memuat data peminjaman ruangan...</span>
          </div>
        ) : (
          <>
            {activeTab === 'beranda' && (
              <DashboardTab
                totalRooms={stats.totalRooms}
                totalBookings={stats.totalBookings}
                pendingBookings={stats.pendingBookings}
                totalHistory={stats.totalHistory}
                onNavigateTab={setActiveTab}
                onCreateBooking={handleOpenCreateBooking}
              />
            )}

            {activeTab !== 'beranda' && (
              <div className="d-flex flex-wrap justify-content-between align-items-end gap-2 mb-3">
                <h2 className="h4 fw-bold mb-0">{activeSectionTitle}</h2>

                <div className="d-flex flex-wrap gap-2">
                  <input
                    type="search"
                    aria-label="Cari data"
                    className="form-control rounded-pill soft-input px-3"
                    placeholder="🔍 Cari data..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    style={{ width: '210px' }}
                  />

                  {activeTab === 'peminjaman' && (
                    <select
                      aria-label="Filter status pengajuan"
                      className="form-select rounded-pill soft-input px-3"
                      value={statusFilter}
                      onChange={(e) => {
                        setStatusFilter(e.target.value as StatusFilter);
                        setCurrentPage(1);
                      }}
                      style={{ width: '160px' }}
                    >
                      <option value="ALL">Semua Status</option>
                      <option value="Pending">Pending</option>
                      <option value="Approved">Approved</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  )}

                  <select
                    aria-label="Urutkan data"
                    className="form-select rounded-pill soft-input px-3"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                    style={{ width: '150px' }}
                  >
                    <option value="desc">⬇️ Terbaru</option>
                    <option value="asc">⬆️ Terlama</option>
                  </select>

                  {activeTab === 'ruangan' && (
                    <button
                      type="button"
                      className="btn btn-pastel-primary rounded-pill px-4 shadow-sm"
                      onClick={handleOpenCreateRoom}
                    >
                      + Tambah Ruangan
                    </button>
                  )}

                  {activeTab === 'peminjaman' && (
                    <button
                      type="button"
                      className="btn btn-pastel-primary rounded-pill px-4 shadow-sm"
                      onClick={handleOpenCreateBooking}
                    >
                      + Input Pengajuan
                    </button>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'ruangan' && (
              <RoomsTab
                rooms={paginatedRooms}
                currentPage={currentPage}
                itemsPerPage={itemsPerPage}
                onEdit={handleOpenEditRoom}
                onDelete={handleDeleteRoom}
              />
            )}

            {activeTab === 'peminjaman' && (
              <BookingsTab
                bookings={paginatedBookings}
                rooms={rooms}
                currentPage={currentPage}
                itemsPerPage={itemsPerPage}
                busyBookingId={busyBookingId}
                onUpdateStatus={handleUpdateBookingStatus}
                onEdit={handleOpenEditBooking}
                onDelete={handleDeleteBooking}
              />
            )}

            {activeTab === 'riwayat' && (
              <HistoryTab
                bookings={paginatedBookings}
                rooms={rooms}
                currentPage={currentPage}
                itemsPerPage={itemsPerPage}
                onViewHistory={setHistoryModalBooking}
              />
            )}

            {activeTab !== 'beranda' && (
              <PaginationBar
                currentPage={currentPage}
                totalPages={
                  activeTab === 'ruangan' ? totalPagesRooms : totalPagesBookings
                }
                itemsPerPage={itemsPerPage}
                totalItems={
                  activeTab === 'ruangan'
                    ? filteredRooms.length
                    : filteredBookings.length
                }
                onPageChange={setCurrentPage}
                onItemsPerPageChange={(count) => {
                  setItemsPerPage(count);
                  setCurrentPage(1);
                }}
              />
            )}
          </>
        )}
      </main>

      {showRoomModal && (
        <RoomModal
          isEditing={editingRoomId !== null}
          initialValues={roomForm}
          submitting={savingRoom}
          serverError={roomModalError}
          onClose={() => setShowRoomModal(false)}
          onSubmit={handleSaveRoom}
        />
      )}

      {showBookingModal && (
        <BookingModal
          isEditing={editingBookingId !== null}
          rooms={rooms}
          initialValues={bookingForm}
          submitting={savingBooking}
          serverError={bookingModalError}
          onClose={() => setShowBookingModal(false)}
          onSubmit={handleSaveBooking}
        />
      )}

      {historyModalBooking && (
        <HistoryModal
          booking={historyModalBooking}
          roomName={
            rooms.find((r) => r.id === historyModalBooking.roomId)?.name ||
            `Ruang #${historyModalBooking.roomId}`
          }
          onClose={() => setHistoryModalBooking(null)}
        />
      )}
    </div>
  );
}

export default App;
