# 🎫 Ticketing System - Complete Documentation

## Table of Contents

1. [Overview](#overview)
2. [System Architecture](#system-architecture)
3. [Core Features](#core-features)
4. [Data Models](#data-models)
5. [API Endpoints](#api-endpoints)
6. [Workflow & Status Flow](#workflow--status-flow)
7. [Use Cases & Examples](#use-cases--examples)
8. [Integration Points](#integration-points)
9. [Best Practices](#best-practices)
10. [Error Handling](#error-handling)

---

## Overview

The Ticketing System is a comprehensive customer support solution integrated into SouqAlHal. It allows users to create support tickets for various issues, enables support staff to manage and respond to tickets, and tracks the complete lifecycle from creation to resolution.

### Key Capabilities

- ✅ **Ticket Creation**: Users can create tickets with categories, priorities, and detailed descriptions
- ✅ **Ticket Assignment**: Support staff can be assigned to tickets
- ✅ **Threaded Conversations**: Multiple messages per ticket with attachment support
- ✅ **Internal Notes**: Staff-only messages for internal communication
- ✅ **Status Tracking**: Complete lifecycle management (open → in_progress → resolved → closed)
- ✅ **Context Linking**: Tickets can be linked to conversations, orders, auctions, or tenders
- ✅ **Satisfaction Rating**: Customers can rate their experience after resolution
- ✅ **Unread Tracking**: Track unread messages per user
- ✅ **Filtering & Pagination**: Advanced filtering for support staff dashboards

---

## System Architecture

### Components

```
┌─────────────────────────────────────────────────────────────┐
│                    TicketingController                      │
│                  (API Endpoints Layer)                       │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                    SupportService                            │
│              (Business Logic Layer)                          │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                  SupportRepository                           │
│              (Data Access Layer)                             │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                    Database (MySQL)                          │
│              - Tickets                                       │
│              - TicketMessages                                │
└─────────────────────────────────────────────────────────────┘
```

### File Structure

```
SouqAlHal.Api/
  └── Controllers/
      └── TicketingController.cs          # API endpoints

SouqAlHal.Application/
  ├── Services/Support/
  │   ├── ISupportService.cs            # Service interface
  │   └── SupportService.cs              # Service implementation
  ├── DTOs/
  │   └── SupportDtos.cs                 # Data transfer objects
  └── Abstractions/Repositories/
      └── ISupportRepository.cs          # Repository interface

SouqAlHal.Infrastructure/
  └── Repositories/
      └── SupportRepository.cs           # Repository implementation

SouqAlHal.Domain/
  └── Entities/Support/
      ├── Ticket.cs                      # Ticket entity
      └── TicketMessage.cs               # Ticket message entity
```

---

## Core Features

### 1. Ticket Categories

Tickets are organized into categories for better organization:

| Category | Description | Use Case |
|----------|-------------|----------|
| `technical` | Technical issues or bugs | App crashes, payment failures, feature not working |
| `billing` | Payment or billing questions | Refund requests, payment issues, invoice questions |
| `account` | Account-related issues | Login problems, account verification, profile updates |
| `general` | General inquiries | Questions about features, how-to guides |
| `complaint` | Complaints or grievances | Service complaints, dispute resolution |

### 2. Priority Levels

Priority determines how urgently a ticket should be handled:

| Priority | Description | Response Time Target |
|----------|-------------|---------------------|
| `low` | Non-urgent issues | 48-72 hours |
| `medium` | Standard priority (default) | 24-48 hours |
| `high` | Important issues | 4-12 hours |
| `urgent` | Critical issues requiring immediate attention | 1-4 hours |

### 3. Ticket Status Flow

```
┌─────────┐
│  open   │  ← Newly created ticket
└────┬────┘
     │
     ▼
┌─────────────────┐
│  in_progress    │  ← Support staff is working on it
└────┬────────────┘
     │
     ▼
┌─────────────────────┐
│  waiting_customer   │  ← Waiting for customer response
└────┬─────────────────┘
     │
     ▼
┌──────────┐
│ resolved │  ← Issue resolved
└────┬─────┘
     │
     ▼
┌─────────┐
│ closed  │  ← Ticket closed (final state)
└─────────┘
```

**Status Descriptions:**

- **`open`**: Ticket created, awaiting assignment
- **`in_progress`**: Support staff is actively working on the ticket
- **`waiting_customer`**: Waiting for customer to provide more information or respond
- **`resolved`**: Issue has been resolved, waiting for customer confirmation
- **`closed`**: Ticket is closed (final state)

### 4. Message Types

**Public Messages**: Visible to both customer and support staff
- Customer messages
- Support staff responses

**Internal Notes** (`IsInternal = true`): Visible only to support staff
- Internal discussions
- Escalation notes
- Resolution strategies

---

## Data Models

### Ticket Entity

```csharp
public class Ticket
{
    public long TicketId { get; set; }                    // Primary key
    public long CreatedByUserId { get; set; }             // User who created the ticket
    public long? AssignedToUserId { get; set; }          // Support staff assigned (nullable)
    
    public string Category { get; set; }                 // technical, billing, account, general, complaint
    public string Priority { get; set; }                 // low, medium, high, urgent
    public string Status { get; set; }                   // open, in_progress, waiting_customer, resolved, closed
    
    public string Subject { get; set; }                  // Ticket subject/title
    public string Description { get; set; }              // Detailed description
    
    // Context linking - can link to related entities
    public long? RelatedConversationId { get; set; }     // Link to chat conversation
    public long? RelatedOrderId { get; set; }            // Link to order
    public long? RelatedAuctionId { get; set; }           // Link to auction
    public long? RelatedTenderId { get; set; }           // Link to tender
    
    // Timestamps
    public DateTime CreatedAt { get; set; }
    public DateTime? UpdatedAt { get; set; }
    public DateTime? ResolvedAt { get; set; }
    public DateTime? ClosedAt { get; set; }
    
    // Resolution
    public string? ResolutionNotes { get; set; }         // How it was resolved
    public int? CustomerSatisfactionRating { get; set; } // 1-5 rating after resolution
}
```

### TicketMessage Entity

```csharp
public class TicketMessage
{
    public long TicketMessageId { get; set; }            // Primary key
    public long TicketId { get; set; }                   // Foreign key to Ticket
    public long SenderUserId { get; set; }                // User who sent the message
    
    public bool IsInternal { get; set; }                 // Internal notes (staff only)
    public string Body { get; set; }                     // Message content
    public string? AttachmentUrls { get; set; }         // JSON array of file URLs
    
    public DateTime SentAt { get; set; }                 // When message was sent
    public bool IsRead { get; set; }                     // Read status
    public DateTime? ReadAt { get; set; }                // When message was read
}
```

### Database Schema

```sql
CREATE TABLE Tickets (
    TicketId BIGINT AUTO_INCREMENT PRIMARY KEY,
    CreatedByUserId BIGINT NOT NULL,
    AssignedToUserId BIGINT NULL,
    Category VARCHAR(50) NOT NULL,
    Priority VARCHAR(50) NOT NULL DEFAULT 'medium',
    Status VARCHAR(50) NOT NULL DEFAULT 'open',
    Subject VARCHAR(200) NOT NULL,
    Description VARCHAR(2000) NOT NULL,
    RelatedConversationId BIGINT NULL,
    RelatedOrderId BIGINT NULL,
    RelatedAuctionId BIGINT NULL,
    RelatedTenderId BIGINT NULL,
    CreatedAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    UpdatedAt DATETIME(6) NULL,
    ResolvedAt DATETIME(6) NULL,
    ClosedAt DATETIME(6) NULL,
    ResolutionNotes TEXT NULL,
    CustomerSatisfactionRating INT NULL,
    INDEX IX_Tickets_CreatedByUserId (CreatedByUserId),
    INDEX IX_Tickets_AssignedToUserId (AssignedToUserId),
    INDEX IX_Tickets_Status (Status),
    INDEX IX_Tickets_Priority (Priority)
);

CREATE TABLE TicketMessages (
    TicketMessageId BIGINT AUTO_INCREMENT PRIMARY KEY,
    TicketId BIGINT NOT NULL,
    SenderUserId BIGINT NOT NULL,
    IsInternal TINYINT(1) NOT NULL DEFAULT 0,
    Body VARCHAR(2000) NOT NULL,
    AttachmentUrls TEXT NULL,
    SentAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    IsRead TINYINT(1) NOT NULL DEFAULT 0,
    ReadAt DATETIME(6) NULL,
    INDEX IX_TicketMessages_TicketId (TicketId),
    INDEX IX_TicketMessages_SenderUserId (SenderUserId),
    INDEX IX_TicketMessages_SentAt (SentAt)
);
```

---

## API Endpoints

### Base URL
```
/api/ticketing
```

### 1. Create Ticket

**Endpoint:** `POST /api/ticketing/tickets`

**Request Body:**
```json
{
    "createdByUserId": 123,
    "category": "technical",
    "priority": "high",
    "subject": "Payment button not working",
    "description": "When I try to complete payment, the button doesn't respond. I've tried multiple times and cleared my cache.",
    "relatedConversationId": 456,
    "relatedOrderId": 789
}
```

**Response:**
```json
{
    "success": true,
    "data": {
        "ticketId": 1001,
        "createdByUserId": 123,
        "assignedToUserId": null,
        "category": "technical",
        "priority": "high",
        "status": "open",
        "subject": "Payment button not working",
        "description": "When I try to complete payment, the button doesn't respond...",
        "relatedConversationId": 456,
        "relatedOrderId": 789,
        "relatedAuctionId": null,
        "relatedTenderId": null,
        "createdAt": "2025-11-15T10:30:00Z",
        "updatedAt": null,
        "resolvedAt": null,
        "closedAt": null,
        "resolutionNotes": null,
        "customerSatisfactionRating": null,
        "messageCount": 0
    },
    "message": "Ticket created successfully"
}
```

**Example Request (cURL):**
```bash
curl -X POST "https://api.souqalhal.com/api/ticketing/tickets" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "createdByUserId": 123,
    "category": "technical",
    "priority": "high",
    "subject": "Payment button not working",
    "description": "When I try to complete payment, the button doesn't respond.",
    "relatedOrderId": 789
  }'
```

---

### 2. Get Ticket

**Endpoint:** `GET /api/ticketing/tickets/{id}`

**Response:**
```json
{
    "success": true,
    "data": {
        "ticketId": 1001,
        "createdByUserId": 123,
        "assignedToUserId": 10,
        "category": "technical",
        "priority": "high",
        "status": "in_progress",
        "subject": "Payment button not working",
        "description": "When I try to complete payment...",
        "relatedConversationId": 456,
        "relatedOrderId": 789,
        "createdAt": "2025-11-15T10:30:00Z",
        "updatedAt": "2025-11-15T11:00:00Z",
        "resolvedAt": null,
        "closedAt": null,
        "resolutionNotes": null,
        "customerSatisfactionRating": null,
        "messageCount": 3
    }
}
```

---

### 3. Get User Tickets

**Endpoint:** `GET /api/ticketing/users/{userId}/tickets`

**Response:**
```json
{
    "success": true,
    "data": [
        {
            "ticketId": 1001,
            "subject": "Payment button not working",
            "status": "in_progress",
            "priority": "high",
            "category": "technical",
            "createdAt": "2025-11-15T10:30:00Z",
            "updatedAt": "2025-11-15T11:00:00Z",
            "unreadMessageCount": 1,
            "assignedToUserId": 10
        },
        {
            "ticketId": 1002,
            "subject": "Account verification issue",
            "status": "resolved",
            "priority": "medium",
            "category": "account",
            "createdAt": "2025-11-10T08:00:00Z",
            "updatedAt": "2025-11-12T14:30:00Z",
            "unreadMessageCount": 0,
            "assignedToUserId": 10
        }
    ]
}
```

---

### 4. Get All Tickets (Admin/Staff)

**Endpoint:** `GET /api/ticketing/tickets?status=open&priority=high&assignedToUserId=10&page=1&pageSize=20`

**Query Parameters:**
- `status` (optional): Filter by status (open, in_progress, waiting_customer, resolved, closed)
- `priority` (optional): Filter by priority (low, medium, high, urgent)
- `assignedToUserId` (optional): Filter by assigned staff member
- `page` (default: 1): Page number
- `pageSize` (default: 20): Items per page

**Response:**
```json
{
    "success": true,
    "data": [
        {
            "ticketId": 1001,
            "subject": "Payment button not working",
            "status": "open",
            "priority": "high",
            "category": "technical",
            "createdAt": "2025-11-15T10:30:00Z",
            "updatedAt": "2025-11-15T10:30:00Z",
            "unreadMessageCount": 0,
            "assignedToUserId": null
        }
    ],
    "meta": {
        "page": 1,
        "pageSize": 20,
        "total": 45,
        "totalPages": 3
    }
}
```

---

### 5. Update Ticket

**Endpoint:** `PUT /api/ticketing/tickets/{id}`

**Request Body:**
```json
{
    "ticketId": 1001,
    "status": "in_progress",
    "priority": "urgent",
    "assignedToUserId": 10,
    "resolutionNotes": null
}
```

**Response:**
```json
{
    "success": true,
    "data": {
        "ticketId": 1001,
        "status": "in_progress",
        "priority": "urgent",
        "assignedToUserId": 10,
        ...
    },
    "message": "Ticket updated"
}
```

**Example: Resolve Ticket**
```json
{
    "ticketId": 1001,
    "status": "resolved",
    "resolutionNotes": "Fixed payment gateway integration issue. User can now complete payments successfully."
}
```

**Example: Close Ticket**
```json
{
    "ticketId": 1001,
    "status": "closed"
}
```

---

### 6. Add Ticket Message

**Endpoint:** `POST /api/ticketing/tickets/{ticketId}/messages`

**Request Body (Public Message):**
```json
{
    "ticketId": 1001,
    "senderUserId": 123,
    "body": "I've tried clearing cache and using a different browser, but the issue persists.",
    "isInternal": false,
    "attachmentUrls": "[\"https://example.com/screenshot.png\"]"
}
```

**Request Body (Internal Note):**
```json
{
    "ticketId": 1001,
    "senderUserId": 10,
    "body": "Escalating to payment team. Issue appears to be with gateway integration.",
    "isInternal": true,
    "attachmentUrls": null
}
```

**Response:**
```json
{
    "success": true,
    "data": {
        "ticketMessageId": 5001,
        "ticketId": 1001,
        "senderUserId": 123,
        "senderName": "Ahmed Mohamed",
        "isInternal": false,
        "body": "I've tried clearing cache...",
        "attachmentUrls": "[\"https://example.com/screenshot.png\"]",
        "sentAt": "2025-11-15T11:15:00Z",
        "isRead": false,
        "readAt": null
    },
    "message": "Message added"
}
```

---

### 7. Get Ticket Messages

**Endpoint:** `GET /api/ticketing/tickets/{ticketId}/messages`

**Response:**
```json
{
    "success": true,
    "data": [
        {
            "ticketMessageId": 5001,
            "ticketId": 1001,
            "senderUserId": 123,
            "senderName": "Ahmed Mohamed",
            "isInternal": false,
            "body": "Payment button not working",
            "attachmentUrls": null,
            "sentAt": "2025-11-15T10:30:00Z",
            "isRead": true,
            "readAt": "2025-11-15T10:35:00Z"
        },
        {
            "ticketMessageId": 5002,
            "ticketId": 1001,
            "senderUserId": 10,
            "senderName": "Support Staff",
            "isInternal": true,
            "body": "Investigating payment gateway issue",
            "attachmentUrls": null,
            "sentAt": "2025-11-15T10:45:00Z",
            "isRead": false,
            "readAt": null
        },
        {
            "ticketMessageId": 5003,
            "ticketId": 1001,
            "senderUserId": 10,
            "senderName": "Support Staff",
            "isInternal": false,
            "body": "We've identified the issue and are working on a fix. We'll update you shortly.",
            "attachmentUrls": null,
            "sentAt": "2025-11-15T11:00:00Z",
            "isRead": false,
            "readAt": null
        }
    ]
}
```

**Note:** Internal messages (`isInternal: true`) should only be shown to support staff, not to customers.

---

### 8. Mark Messages as Read

**Endpoint:** `POST /api/ticketing/tickets/{ticketId}/messages/read?userId=123`

**Response:**
```json
{
    "success": true,
    "data": null,
    "message": "Messages marked as read"
}
```

---

## Workflow & Status Flow

### Complete Ticket Lifecycle

#### Step 1: Customer Creates Ticket
```http
POST /api/ticketing/tickets
{
    "createdByUserId": 123,
    "category": "technical",
    "priority": "high",
    "subject": "Payment issue",
    "description": "..."
}
```
**Result:** Ticket created with status `open`

---

#### Step 2: Support Staff Assigns Ticket
```http
PUT /api/ticketing/tickets/1001
{
    "ticketId": 1001,
    "assignedToUserId": 10,
    "status": "in_progress"
}
```
**Result:** Ticket assigned and status changed to `in_progress`

---

#### Step 3: Support Staff Responds
```http
POST /api/ticketing/tickets/1001/messages
{
    "ticketId": 1001,
    "senderUserId": 10,
    "body": "We're investigating the issue...",
    "isInternal": false
}
```
**Result:** Message added to ticket

---

#### Step 4: Customer Responds
```http
POST /api/ticketing/tickets/1001/messages
{
    "ticketId": 1001,
    "senderUserId": 123,
    "body": "I've tried the suggested solution but it still doesn't work.",
    "isInternal": false
}
```
**Result:** Customer message added

---

#### Step 5: Support Staff Updates Status
```http
PUT /api/ticketing/tickets/1001
{
    "ticketId": 1001,
    "status": "waiting_customer"
}
```
**Result:** Status changed to `waiting_customer` (waiting for customer response)

---

#### Step 6: Issue Resolved
```http
PUT /api/ticketing/tickets/1001
{
    "ticketId": 1001,
    "status": "resolved",
    "resolutionNotes": "Fixed payment gateway integration. User can now complete payments."
}
```
**Result:** Status changed to `resolved`, `ResolvedAt` timestamp set

---

#### Step 7: Customer Rates Satisfaction
```http
PUT /api/ticketing/tickets/1001
{
    "ticketId": 1001,
    "customerSatisfactionRating": 5
}
```
**Result:** Satisfaction rating recorded

---

#### Step 8: Ticket Closed
```http
PUT /api/ticketing/tickets/1001
{
    "ticketId": 1001,
    "status": "closed"
}
```
**Result:** Status changed to `closed`, `ClosedAt` timestamp set

---

## Use Cases & Examples

### Use Case 1: Customer Reports Payment Issue

**Scenario:** Customer cannot complete payment for an order.

**Step-by-Step:**

1. **Customer creates ticket:**
```json
POST /api/ticketing/tickets
{
    "createdByUserId": 123,
    "category": "billing",
    "priority": "high",
    "subject": "Cannot complete payment for order #789",
    "description": "Payment button is not responding. I've tried multiple times.",
    "relatedOrderId": 789
}
```

2. **Support staff assigns and responds:**
```json
PUT /api/ticketing/tickets/1001
{
    "ticketId": 1001,
    "assignedToUserId": 10,
    "status": "in_progress"
}

POST /api/ticketing/tickets/1001/messages
{
    "ticketId": 1001,
    "senderUserId": 10,
    "body": "We're investigating the payment issue. Can you try using a different payment method?",
    "isInternal": false
}
```

3. **Customer provides more info:**
```json
POST /api/ticketing/tickets/1001/messages
{
    "ticketId": 1001,
    "senderUserId": 123,
    "body": "I tried credit card and bank transfer, both failed. Here's a screenshot.",
    "isInternal": false,
    "attachmentUrls": "[\"https://example.com/screenshot.png\"]"
}
```

4. **Support resolves:**
```json
PUT /api/ticketing/tickets/1001
{
    "ticketId": 1001,
    "status": "resolved",
    "resolutionNotes": "Fixed payment gateway timeout issue. User can now complete payment."
}
```

---

### Use Case 2: Technical Issue with Screenshots

**Scenario:** User reports app crash with evidence.

1. **Create ticket with attachments:**
```json
POST /api/ticketing/tickets
{
    "createdByUserId": 456,
    "category": "technical",
    "priority": "urgent",
    "subject": "App crashes when viewing auction",
    "description": "App crashes immediately when I try to view auction #123",
    "relatedAuctionId": 123
}
```

2. **Add message with screenshots:**
```json
POST /api/ticketing/tickets/1002/messages
{
    "ticketId": 1002,
    "senderUserId": 456,
    "body": "Here are screenshots of the error",
    "isInternal": false,
    "attachmentUrls": "[\"https://example.com/error1.png\", \"https://example.com/error2.png\"]"
}
```

---

### Use Case 3: Internal Escalation

**Scenario:** Support staff needs to escalate to technical team.

1. **Add internal note:**
```json
POST /api/ticketing/tickets/1002/messages
{
    "ticketId": 1002,
    "senderUserId": 10,
    "body": "Escalating to technical team. Issue appears to be with auction rendering on iOS devices.",
    "isInternal": true
}
```

2. **Update priority:**
```json
PUT /api/ticketing/tickets/1002
{
    "ticketId": 1002,
    "priority": "urgent"
}
```

---

### Use Case 4: Account Verification Issue

**Scenario:** User cannot verify their account.

1. **Create ticket:**
```json
POST /api/ticketing/tickets
{
    "createdByUserId": 789,
    "category": "account",
    "priority": "medium",
    "subject": "Account verification email not received",
    "description": "I registered 3 days ago but haven't received verification email.",
    "relatedConversationId": 999
}
```

2. **Support responds:**
```json
POST /api/ticketing/tickets/1003/messages
{
    "ticketId": 1003,
    "senderUserId": 10,
    "body": "We've resent the verification email. Please check your spam folder.",
    "isInternal": false
}
```

3. **Customer confirms:**
```json
POST /api/ticketing/tickets/1003/messages
{
    "ticketId": 1003,
    "senderUserId": 789,
    "body": "Found it in spam! Account verified. Thank you!",
    "isInternal": false
}
```

4. **Resolve and rate:**
```json
PUT /api/ticketing/tickets/1003
{
    "ticketId": 1003,
    "status": "resolved",
    "resolutionNotes": "Verification email resent. User confirmed receipt and verification.",
    "customerSatisfactionRating": 5
}
```

---

## Integration Points

### 1. Chat System Integration

Tickets can be created from chat conversations:

```json
{
    "relatedConversationId": 456  // Links ticket to chat
}
```

**Use Case:** User clicks "Get Help" in chat → Ticket created with conversation context.

---

### 2. Order Integration

Link tickets to orders for billing issues:

```json
{
    "relatedOrderId": 789  // Links ticket to order
}
```

**Use Case:** Payment issue for specific order → Ticket linked to order for context.

---

### 3. Auction/Tender Integration

Link tickets to auctions or tenders:

```json
{
    "relatedAuctionId": 123,  // Links ticket to auction
    "relatedTenderId": 456     // Or tender
}
```

**Use Case:** Issue with auction/tender → Ticket linked for context.

---

## Best Practices

### For Customers

1. **Provide Clear Subject**: Use descriptive subjects (e.g., "Payment button not working" not "Help")
2. **Include Details**: Provide step-by-step description of the issue
3. **Attach Evidence**: Include screenshots, error messages, or logs when possible
4. **Link Context**: Always link to related orders, auctions, or conversations
5. **Set Appropriate Priority**: Use `high` or `urgent` only for critical issues
6. **Respond Promptly**: Respond to support messages quickly to speed up resolution

### For Support Staff

1. **Assign Quickly**: Assign tickets to appropriate staff members promptly
2. **Update Status**: Keep ticket status updated throughout the lifecycle
3. **Use Internal Notes**: Use internal notes for team communication
4. **Provide Clear Responses**: Write clear, helpful responses to customers
5. **Add Resolution Notes**: Always add resolution notes when resolving tickets
6. **Request Ratings**: Ask for customer satisfaction ratings after resolution
7. **Close Tickets**: Close tickets after resolution and rating

### For Developers

1. **Validate Input**: Ensure category, priority, and status values are valid
2. **Handle Errors**: Provide clear error messages for invalid requests
3. **Filter Internal Messages**: Never expose internal messages to customers
4. **Track Unread**: Implement unread message tracking for better UX
5. **Index Database**: Ensure proper database indexes for performance
6. **Pagination**: Always use pagination for list endpoints
7. **Authorization**: Implement proper authorization (customers can only see their tickets)

---

## Error Handling

### Common Errors

#### 1. Ticket Not Found
```json
{
    "success": false,
    "error": {
        "code": "not_found",
        "title": "Ticket not found",
        "detail": "",
        "status": 404
    }
}
```

#### 2. Validation Error
```json
{
    "success": false,
    "error": {
        "code": "validation_error",
        "title": "Validation failed",
        "detail": "Category must be one of: technical, billing, account, general, complaint",
        "status": 400
    }
}
```

#### 3. Ticket ID Mismatch
```json
{
    "success": false,
    "error": {
        "code": "validation",
        "title": "Ticket ID mismatch",
        "detail": "",
        "status": 400
    }
}
```

---

## Response Format

All endpoints follow the standard `ApiResponse` format:

**Success Response:**
```json
{
    "success": true,
    "data": { ... },
    "message": "Operation successful",
    "meta": { ... },  // For paginated responses
    "traceId": "...",
    "error": null
}
```

**Error Response:**
```json
{
    "success": false,
    "data": null,
    "message": null,
    "meta": null,
    "traceId": "...",
    "error": {
        "code": "error_code",
        "title": "Error Title",
        "detail": "Error details",
        "status": 400
    }
}
```

---

## Security Considerations

1. **Authorization**: 
   - Customers can only view/update their own tickets
   - Support staff can view all tickets
   - Internal messages are only visible to staff

2. **Input Validation**:
   - Validate category, priority, and status values
   - Sanitize message content
   - Validate attachment URLs

3. **Rate Limiting**:
   - Implement rate limiting to prevent spam
   - Limit ticket creation per user per day

4. **Data Privacy**:
   - Don't expose internal notes to customers
   - Protect sensitive information in messages

---

## Future Enhancements

Potential improvements:

- ✅ **Email Notifications**: Send email notifications for ticket updates
- ✅ **Real-time Updates**: SignalR integration for live ticket updates
- ✅ **Ticket Templates**: Pre-defined templates for common issues
- ✅ **Automated Assignment**: Auto-assign tickets based on category
- ✅ **SLA Tracking**: Track response and resolution times
- ✅ **Ticket Analytics**: Dashboard for ticket metrics
- ✅ **Knowledge Base**: Link tickets to knowledge base articles
- ✅ **Multi-language Support**: Support for multiple languages
- ✅ **File Upload**: Direct file upload instead of URLs
- ✅ **Ticket Merging**: Merge duplicate tickets

---

## Summary

The Ticketing System provides a complete customer support solution with:

- ✅ Full ticket lifecycle management
- ✅ Threaded conversations with attachments
- ✅ Internal notes for staff communication
- ✅ Context linking to orders, auctions, tenders, and conversations
- ✅ Priority and status tracking
- ✅ Customer satisfaction ratings
- ✅ Unread message tracking
- ✅ Advanced filtering and pagination

**Key Endpoints:**
- `POST /api/ticketing/tickets` - Create ticket
- `GET /api/ticketing/tickets/{id}` - Get ticket
- `GET /api/ticketing/users/{userId}/tickets` - Get user tickets
- `GET /api/ticketing/tickets` - Get all tickets (admin/staff)
- `PUT /api/ticketing/tickets/{id}` - Update ticket
- `POST /api/ticketing/tickets/{id}/messages` - Add message
- `GET /api/ticketing/tickets/{id}/messages` - Get messages
- `POST /api/ticketing/tickets/{id}/messages/read` - Mark as read

---

**Last Updated:** November 15, 2025  
**Version:** 1.0  
**Compatible with:** SouqAlHal API v1.0
