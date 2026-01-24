// Ticketing types per TICKETING_SYSTEM_COMPLETE_DOCUMENTATION.md

export type TicketCategory = 'technical' | 'billing' | 'account' | 'general' | 'complaint';
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TicketStatus =
  | 'open'
  | 'in_progress'
  | 'waiting_customer'
  | 'resolved'
  | 'closed';

export interface CreateTicketDto {
  createdByUserId: number;
  category: TicketCategory;
  priority: TicketPriority;
  subject: string;
  description: string;
  relatedConversationId?: number | null;
  relatedOrderId?: number | null;
  relatedAuctionId?: number | null;
  relatedTenderId?: number | null;
}

export interface Ticket {
  ticketId: number;
  createdByUserId: number;
  assignedToUserId?: number | null;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  subject: string;
  description: string;
  relatedConversationId?: number | null;
  relatedOrderId?: number | null;
  relatedAuctionId?: number | null;
  relatedTenderId?: number | null;
  createdAt: string;
  updatedAt?: string | null;
  resolvedAt?: string | null;
  closedAt?: string | null;
  resolutionNotes?: string | null;
  customerSatisfactionRating?: number | null;
  messageCount?: number;
}

export interface TicketSummary {
  ticketId: number;
  subject: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: TicketCategory;
  createdAt: string;
  updatedAt?: string | null;
  unreadMessageCount?: number;
  assignedToUserId?: number | null;
}

export interface TicketMessage {
  ticketMessageId: number;
  ticketId: number;
  senderUserId: number;
  senderName?: string | null;
  isInternal: boolean;
  body: string;
  attachmentUrls?: string | null;
  sentAt: string;
  isRead: boolean;
  readAt?: string | null;
}

export interface AddTicketMessageDto {
  ticketId: number;
  senderUserId: number;
  body: string;
  isInternal?: boolean;
  attachmentUrls?: string | null;
}

export interface TicketsPageMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}
