export type ActiveTab = 'beranda' | 'ruangan' | 'peminjaman' | 'riwayat';

export type BookingStatus = 'Pending' | 'Approved' | 'Rejected';

export type SortOrder = 'asc' | 'desc';

export type StatusFilter = 'ALL' | BookingStatus;

export interface Room {
  id: number;
  name: string;
  description: string;
  capacity: number;
  isAvailable?: boolean;
}

export interface Booking {
  id: number;
  roomId: number;
  borrowerName: string;
  bookingDate: string;
  endTime?: string | null;
  status: BookingStatus | string;
  statusHistory?: string | null;
}

export interface RoomFormValues {
  name: string;
  capacity: string;
  description: string;
}

export interface BookingFormValues {
  roomId: string;
  borrowerName: string;
  bookingDate: string;
  endTime: string;
}

export interface ToastMessage {
  type: 'success' | 'error';
  message: string;
}
