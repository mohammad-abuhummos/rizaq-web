import { http } from '../utils/http';
import type {
  CreateTicketDto,
  Ticket,
  TicketSummary,
  TicketMessage,
  AddTicketMessageDto,
  TicketsPageMeta,
} from '../types/ticketing';

const BASE = '/api/ticketing';

function parseData<T>(res: any): T | null {
  if (!res) return null;
  if (res?.data?.data !== undefined) return res.data.data as T;
  if (res?.data !== undefined) return res.data as T;
  return res as T;
}

/** Create a new support ticket */
export async function createTicket(dto: CreateTicketDto) {
  const res = await http.post<{ ticketId: number } & Ticket>(`${BASE}/tickets`, dto);
  return parseData<Ticket>(res) ?? (res as any);
}

/** Get a single ticket by ID */
export async function getTicket(ticketId: number) {
  const res = await http.get<Ticket>(`${BASE}/tickets/${ticketId}`);
  return parseData<Ticket>(res) ?? (res as any);
}

/** Get all tickets for a user */
export async function getUserTickets(userId: number) {
  const res = await http.get<TicketSummary[]>(`${BASE}/users/${userId}/tickets`);
  const raw = (res as any)?.data ?? res;
  const nested = (raw as any)?.data ?? raw;
  return (Array.isArray(nested) ? nested : Array.isArray(raw) ? raw : []) as TicketSummary[];
}

/** Get all tickets (staff/admin) with optional filters */
export async function getAllTickets(params?: {
  status?: string;
  priority?: string;
  assignedToUserId?: number;
  page?: number;
  pageSize?: number;
}) {
  const q = new URLSearchParams();
  if (params?.status) q.set('status', params.status);
  if (params?.priority) q.set('priority', params.priority);
  if (params?.assignedToUserId != null) q.set('assignedToUserId', String(params.assignedToUserId));
  if (params?.page != null) q.set('page', String(params.page));
  if (params?.pageSize != null) q.set('pageSize', String(params.pageSize));
  const query = q.toString();
  const url = query ? `${BASE}/tickets?${query}` : `${BASE}/tickets`;
  const res = await http.get<TicketSummary[]>(url);
  const raw = (res as any)?.data ?? res;
  const nested = (raw as any)?.data ?? raw;
  const items = Array.isArray(nested) ? nested : Array.isArray(raw) ? raw : [];
  const meta = (res as any)?.meta as TicketsPageMeta | undefined;
  return { items: items as TicketSummary[], meta };
}

/** Update ticket (status, priority, assignment, resolution notes, etc.) */
export async function updateTicket(
  ticketId: number,
  payload: Partial<{
    status: string;
    priority: string;
    assignedToUserId: number | null;
    resolutionNotes: string | null;
    customerSatisfactionRating: number | null;
  }>
) {
  const res = await http.put<Ticket>(`${BASE}/tickets/${ticketId}`, { ticketId, ...payload });
  return parseData<Ticket>(res) ?? (res as any);
}

/** Add a message to a ticket */
export async function addTicketMessage(dto: AddTicketMessageDto) {
  const res = await http.post<TicketMessage>(
    `${BASE}/tickets/${dto.ticketId}/messages`,
    dto
  );
  return parseData<TicketMessage>(res) ?? (res as any);
}

/** Get messages for a ticket (internal messages filtered by API for non-staff) */
export async function getTicketMessages(ticketId: number) {
  const res = await http.get<TicketMessage[]>(`${BASE}/tickets/${ticketId}/messages`);
  const raw = (res as any)?.data ?? res;
  const nested = (raw as any)?.data ?? raw;
  return (Array.isArray(nested) ? nested : Array.isArray(raw) ? raw : []) as TicketMessage[];
}

/** Mark ticket messages as read for a user */
export async function markTicketMessagesRead(ticketId: number, userId: number) {
  await http.post<void>(
    `${BASE}/tickets/${ticketId}/messages/read?userId=${encodeURIComponent(String(userId))}`
  );
}
