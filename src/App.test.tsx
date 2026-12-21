import React from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from './App';
import { bookingsApi, roomsApi } from './services/api';
import { Booking, Room } from './types';

jest.mock('./services/api', () => ({
  roomsApi: {
    list: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  },
  bookingsApi: {
    list: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateStatus: jest.fn(),
    remove: jest.fn(),
  },
}));

const mockedRoomsApi = roomsApi as jest.Mocked<typeof roomsApi>;
const mockedBookingsApi = bookingsApi as jest.Mocked<typeof bookingsApi>;

const SAMPLE_ROOMS: Room[] = [
  {
    id: 1,
    name: 'Lab Komputer Dasar',
    description: 'Lab Praktikum Semester 1',
    capacity: 30,
  },
  {
    id: 2,
    name: 'Aula Serbaguna',
    description: 'Untuk seminar dan rapat umum',
    capacity: 100,
  },
];

const SAMPLE_BOOKINGS: Booking[] = [
  {
    id: 10,
    roomId: 1,
    borrowerName: 'Nabila Tajdida',
    bookingDate: '2026-12-22T09:00:00',
    endTime: '2026-12-22T11:00:00',
    status: 'Pending',
    statusHistory: '[21/12/2026 09:00] Pengajuan dibuat (Status: Pending).',
  },
  {
    id: 11,
    roomId: 2,
    borrowerName: 'Budi Santoso',
    bookingDate: '2026-12-23T13:00:00',
    endTime: '2026-12-23T15:00:00',
    status: 'Approved',
    statusHistory:
      '[21/12/2026 08:00] Pengajuan dibuat (Status: Pending).\n[21/12/2026 10:00] Status diubah oleh Admin: Pending -> Approved.',
  },
];

describe('Archtka Room Booking App', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedRoomsApi.list.mockResolvedValue(SAMPLE_ROOMS);
    mockedBookingsApi.list.mockResolvedValue(SAMPLE_BOOKINGS);
  });

  test('renders dashboard summary counts fetched from REST API', async () => {
    render(<App />);

    expect(
      await screen.findByText(/Aplikasi Peminjaman Ruangan/i)
    ).toBeInTheDocument();
    expect(screen.getByText('Total Ruangan')).toBeInTheDocument();
    expect(screen.getByText('Menunggu ACC')).toBeInTheDocument();

    expect(mockedRoomsApi.list).toHaveBeenCalledTimes(1);
    expect(mockedBookingsApi.list).toHaveBeenCalledTimes(1);
  });

  test('navigates across tabs and filters bookings by status', async () => {
    render(<App />);
    await screen.findByText(/Aplikasi Peminjaman Ruangan/i);

    // Go to Data Ruangan tab
    fireEvent.click(screen.getByRole('button', { name: 'Data Ruangan' }));
    expect(screen.getByText('Lab Komputer Dasar')).toBeInTheDocument();
    expect(screen.getByText('Aula Serbaguna')).toBeInTheDocument();

    // Go to Data Peminjaman tab
    fireEvent.click(screen.getByRole('button', { name: 'Data Peminjaman' }));
    expect(screen.getByText('Nabila Tajdida')).toBeInTheDocument();
    expect(screen.getByText('Budi Santoso')).toBeInTheDocument();

    // Filter to Approved only
    fireEvent.change(screen.getByLabelText('Filter status pengajuan'), {
      target: { value: 'Approved' },
    });
    expect(screen.getByText('Budi Santoso')).toBeInTheDocument();
    expect(screen.queryByText('Nabila Tajdida')).not.toBeInTheDocument();
  });

  test('validates end time must be after start time in BookingModal', async () => {
    render(<App />);
    await screen.findByText(/Aplikasi Peminjaman Ruangan/i);

    fireEvent.click(screen.getByRole('button', { name: 'Data Peminjaman' }));
    fireEvent.click(screen.getByRole('button', { name: '+ Input Pengajuan' }));

    fireEvent.change(screen.getByLabelText('Nama Pengaju'), {
      target: { value: 'Siti Aminah' },
    });
    fireEvent.change(screen.getByLabelText('Pilihan Prasarana'), {
      target: { value: '1' },
    });
    fireEvent.change(screen.getByLabelText('Waktu Mulai'), {
      target: { value: '2026-12-25T14:00' },
    });
    fireEvent.change(screen.getByLabelText('Waktu Selesai'), {
      target: { value: '2026-12-25T12:00' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Simpan Pengajuan' }));

    expect(
      await screen.findByText(
        'Waktu selesai harus lebih lambat daripada waktu mulai.'
      )
    ).toBeInTheDocument();
    expect(mockedBookingsApi.create).not.toHaveBeenCalled();
  });

  test('opens full history modal in Riwayat tab', async () => {
    render(<App />);
    await screen.findByText(/Aplikasi Peminjaman Ruangan/i);

    fireEvent.click(screen.getByRole('button', { name: 'Riwayat' }));
    const logButtons = screen.getAllByRole('button', {
      name: 'Lihat Log Lengkap',
    });
    fireEvent.click(logButtons[0]);

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('Riwayat Sistem')).toBeInTheDocument();
    expect(
      within(dialog).getByText(/Status diubah oleh Admin: Pending -> Approved/i)
    ).toBeInTheDocument();
  });

  test('displays error alert and retry button when API fails', async () => {
    mockedRoomsApi.list.mockRejectedValueOnce(
      new Error('Tidak dapat terhubung ke server API.')
    );

    render(<App />);

    expect(
      await screen.findByText(/Tidak dapat terhubung ke server API/i)
    ).toBeInTheDocument();

    mockedRoomsApi.list.mockResolvedValueOnce(SAMPLE_ROOMS);
    fireEvent.click(screen.getByRole('button', { name: 'Coba Lagi' }));

    await waitFor(() => {
      expect(mockedRoomsApi.list).toHaveBeenCalledTimes(2);
    });
  });
});
