# Web App Missing Features - Implementation TODO

This document tracks the implementation progress of all missing features from the mobile app.

---

## 🔴 HIGH PRIORITY - Core User Features

### Account & Profile
- [ ] **Account Page** - Profile, settings, logout functionality
  - Mobile: `rizaq-app/app/(tabs)/account.tsx`
  - Web Route: `/account`
  - Features: User profile display, contact info, logout, navigation to activity/orders/farms

- [ ] **My Activity Dashboard** - User's created tenders, auctions, listings
  - Mobile: `rizaq-app/app/my-activity.tsx`
  - Web Route: `/my-activity`
  - Features: Tabs for My Tenders, My Auctions, My Listings, Buyer Orders, Seller Orders

- [ ] **Profile Page** - Detailed profile view with activity center
  - Mobile: `rizaq-app/app/profile.tsx`
  - Web Route: `/profile`

### Joined Items (User Participation)
- [ ] **Joined Auctions List** - Auctions user has joined/bid on
  - Mobile: `rizaq-app/app/auctions/joined.tsx`
  - Web Route: `/auctions/joined`
  - API: `listJoinedAuctionsByUser(userId)`

- [ ] **Joined Tenders List** - Tenders user has submitted offers to
  - Mobile: `rizaq-app/app/tenders/joined.tsx`
  - Web Route: `/tenders/joined`
  - API: `listJoinedTendersByUser(userId)`

### Direct Selling - Orders
- [ ] **My Orders List (Buyer)** - Orders placed by user
  - Mobile: `rizaq-app/app/direct/orders.tsx`
  - Web Route: `/direct-selling/orders`
  - API: `listBuyerOrders(buyerUserId)`

- [ ] **Order Details** - Individual order view
  - Mobile: `rizaq-app/app/direct/orders/[id].tsx`
  - Web Route: `/direct-selling/orders/:id`
  - API: `getDirectOrder(id)`

- [ ] **Buy Product Flow** - Purchase flow for direct listings
  - Mobile: `rizaq-app/app/direct/buy.tsx`
  - Web Route: `/direct-selling/:id/buy`
  - API: `createDirectOrder(dto)`

### Farms Management
- [ ] **Farms List** - User's farms
  - Mobile: `rizaq-app/app/farms/index.tsx`
  - Web Route: `/farms`
  - API: `listFarmsByUser(userId)`

- [ ] **Create Farm** - Add new farm
  - Mobile: `rizaq-app/app/farms/create.tsx`
  - Web Route: `/farms/new`
  - API: `createFarm(userId, dto)`

- [ ] **Farm Details** - View farm details
  - Mobile: `rizaq-app/app/farms/details/[id].tsx`
  - Web Route: `/farms/:id`
  - API: `getFarmById(farmId)`

- [ ] **Edit Farm** - Modify existing farm
  - Mobile: `rizaq-app/app/farms/edit/[id].tsx`
  - Web Route: `/farms/:id/edit`
  - API: `updateFarm(farmId, userId, dto)`

### Crops Management
- [ ] **Create Crop** - Add crop to farm
  - Mobile: `rizaq-app/app/crops/create.tsx`
  - Web Route: `/crops/new`
  - API: `createCrop(dto)`

---

## 🟡 MEDIUM PRIORITY - Business Features

### Transport Providers
- [ ] **Transport Providers List** - Browse providers
  - Mobile: `rizaq-app/app/transport/index.tsx`
  - Web Route: `/transport`
  - API: `getTransportProviders()`

- [ ] **Create Transport Provider** - Register as provider
  - Mobile: `rizaq-app/app/transport/create.tsx`
  - Web Route: `/transport/new`
  - API: `createTransportProvider(dto)`

- [ ] **Transport Provider Details** - Provider info
  - Mobile: `rizaq-app/app/transport/[id].tsx`
  - Web Route: `/transport/:id`
  - API: `getTransportProviderById(id)`

- [ ] **Provider Vehicles List** - Vehicles owned
  - Mobile: `rizaq-app/app/transport/[id]/vehicles.tsx`
  - Web Route: `/transport/:id/vehicles`
  - API: `getProviderVehicles(id)`

- [ ] **Create Vehicle** - Add vehicle to provider
  - Mobile: `rizaq-app/app/transport/[id]/create-vehicle.tsx`
  - Web Route: `/transport/:id/vehicles/new`
  - API: `addVehicleToProvider(id, dto)`

### Transport Prices
- [ ] **Transport Prices Calculator** - Price lookup
  - Mobile: `rizaq-app/app/transport-prices/index.tsx`
  - Web Route: `/transport-prices`

- [ ] **Cheapest Price** - Find cheapest option
  - Mobile: `rizaq-app/app/transport-prices/cheapest.tsx`
  - Web Route: `/transport-prices/cheapest`
  - API: `getCheapestTransportPrice(dto)`

- [ ] **Official Price** - Government rates
  - Mobile: `rizaq-app/app/transport-prices/official.tsx`
  - Web Route: `/transport-prices/official`
  - API: `getOfficialTransportPrice(dto)`

- [ ] **Price Negotiation** - Negotiate with provider
  - Mobile: `rizaq-app/app/transport-prices/negotiation.tsx`
  - Web Route: `/transport-prices/negotiation`
  - API: `negotiateTransportPrice(dto)`

### Transport Requests
- [ ] **Transport Requests List** - View all requests
  - Mobile: `rizaq-app/app/requests/index.tsx`
  - Web Route: `/transport-requests`
  - API: `getTransportRequests()`

- [ ] **Create Transport Request** - New request
  - Mobile: `rizaq-app/app/requests/create.tsx`
  - Web Route: `/transport-requests/new`
  - API: `createTransportRequest(dto)`

- [ ] **Request Details** - View request
  - Mobile: `rizaq-app/app/requests/[id].tsx`
  - Web Route: `/transport-requests/:id`
  - API: `getTransportRequestById(id)`

### Offers
- [ ] **Create Transport Offer** - Submit offer
  - Mobile: `rizaq-app/app/offers/create.tsx`
  - Web Route: `/offers/new`
  - API: `createTransportOffer(dto)`

---

## 🟢 LOWER PRIORITY - Enhancements

### Analytics & Discovery
- [ ] **Market Analysis** - Price trends, insights
  - Mobile: `rizaq-app/app/market-analysis.tsx`
  - Web Route: `/market-analysis`

- [ ] **Explore Tab** - Discovery/browse section
  - Mobile: `rizaq-app/app/(tabs)/explore.tsx`
  - Web Route: `/explore`

### Prices
- [ ] **Price Regions** - Regional pricing data
  - Mobile: `rizaq-app/app/prices/regions.tsx`
  - Web Route: `/prices/regions`
  - API: `getTransportRegions()`

---

## Implementation Progress

| Category | Total | Completed | Progress |
|----------|-------|-----------|----------|
| 🔴 High Priority | 13 | 11 | 85% |
| 🟡 Medium Priority | 12 | 1 | 8% |
| 🟢 Lower Priority | 3 | 0 | 0% |
| **Total** | **28** | **12** | **43%** |

### ✅ Completed Features (November 25, 2025)
- Account Page with profile, contact info, logout
- My Activity Dashboard (5 tabs: tenders, auctions, listings, orders)
- Joined Auctions List
- Joined Tenders List
- My Orders List (Buyer)
- Order Details Page
- Buy Product Flow
- Farms List Page
- Create Farm Page
- Farm Details Page
- Transport Providers List

---

## API Services Status

All API services are already available in `rizaq-web/app/lib/services/`:
- ✅ `auth.ts` - Authentication & profile
- ✅ `auction.ts` - Auction operations (needs joined auctions)
- ✅ `tender.ts` - Tender operations (needs joined tenders)
- ✅ `direct.ts` - Direct selling & orders
- ✅ `farm.ts` - Farm management
- ✅ `crop.ts` - Crop management
- ✅ `transport.ts` - Transport providers & vehicles
- ✅ `transport-prices.ts` - Pricing APIs

---

## Notes

- Mobile app uses Expo Router, Web uses React Router
- Web app uses Tailwind CSS for styling
- Keep UI identity consistent with mobile but improve for web
- RTL (Arabic) layout support required
- All services use the same API endpoints

---

*Last Updated: November 25, 2025*

