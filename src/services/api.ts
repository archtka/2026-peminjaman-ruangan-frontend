import { Booking, BookingStatus, Room } from '../types';

const DEFAULT_API_BASE_URL = 'http://localhost:5157/api';

export const API_BASE_URL = (
  process.env.REACT_APP_API_URL || DEFAULT_API_BASE_URL
).replace(/\/+$/, '');

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function parseErrorMessage(response: Response): Promise<string> {
  const raw = await response.text();
  if (!raw) {
    return `Permintaan gagal (HTTP ${response.status}).`;
  }

  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed === 'string') return parsed;
    if (parsed.message) return String(parsed.message);
    if (parsed.title) return String(parsed.title);
    if (parsed.errors && typeof parsed.errors === 'object') {
      const firstKey = Object.keys(parsed.errors)[0];
      const firstErr = parsed.errors[firstKey];
      if (Array.isArray(firstErr) && firstErr.length > 0) {
        return String(firstErr[0]);
      }
    }
  } catch {
    // Plain text error body from ASP.NET Core BadRequest("...") / NotFound("...")
  }

  return raw.replace(/^"|"$/g, '');
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new ApiError(
      `Tidak dapat terhubung ke server API (${API_BASE_URL}). Pastikan backend ASP.NET Core sedang berjalan.`,
      0
    );
  }

  if (!response.ok) {
    const message = await parseErrorMessage(response);
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}

export interface RoomPayload {
  name: string;
  capacity: number;
  description: string;
}

export interface BookingPayload {
  roomId: number;
  borrowerName: string;
  bookingDate: string;
  endTime: string;
}

export const roomsApi = {
  list: () => apiRequest<Room[]>('/Rooms'),
  create: (payload: RoomPayload) =>
    apiRequest<Room>('/Rooms', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: number, payload: RoomPayload) =>
    apiRequest<void>(`/Rooms/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (id: number) =>
    apiRequest<void>(`/Rooms/${id}`, {
      method: 'DELETE',
    }),
};

export const bookingsApi = {
  list: () => apiRequest<Booking[]>('/Bookings'),
  create: (payload: BookingPayload) =>
    apiRequest<Booking>('/Bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id: number, payload: BookingPayload) =>
    apiRequest<{ message: string; booking: Booking }>(`/Bookings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  updateStatus: (id: number, status: BookingStatus) =>
    apiRequest<{ message: string; booking: Booking }>(`/Bookings/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    }),
  remove: (id: number) =>
    apiRequest<{ message: string }>(`/Bookings/${id}`, {
      method: 'DELETE',
    }),
};
