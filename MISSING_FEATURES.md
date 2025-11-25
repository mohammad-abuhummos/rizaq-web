# Missing Features on Web App

This document lists all features available in the mobile app (`rizaq-app`) that are **not yet implemented** on the web app (`rizaq-web`).

---

## 🔴 High Priority - Core User Features

### Account & Profile

| Feature | Mobile App Path |
|---------|-----------------|
| Account Page (profile, settings, logout) | `rizaq-app/app/(tabs)/account.tsx` |
| My Activity Dashboard | `rizaq-app/app/my-activity.tsx` |
| Profile Page | `rizaq-app/app/profile.tsx` |

### Joined Items (User Participation)

| Feature | Mobile App Path |
|---------|-----------------|
| Joined Auctions List | `rizaq-app/app/auctions/joined.tsx` |
| Joined Tenders List | `rizaq-app/app/tenders/joined.tsx` |

### Direct Selling - Orders

| Feature | Mobile App Path |
|---------|-----------------|
| My Orders List (Buyer) | `rizaq-app/app/direct/orders.tsx` |
| Order Details | `rizaq-app/app/direct/orders/[id].tsx` |
| Buy Product Flow | `rizaq-app/app/direct/buy.tsx` |

### Farms Management

| Feature | Mobile App Path |
|---------|-----------------|
| Farms List | `rizaq-app/app/farms/index.tsx` |
| Create Farm | `rizaq-app/app/farms/create.tsx` |
| Farm Details | `rizaq-app/app/farms/details/[id].tsx` |
| Edit Farm | `rizaq-app/app/farms/edit/[id].tsx` |

### Crops Management

| Feature | Mobile App Path |
|---------|-----------------|
| Create Crop | `rizaq-app/app/crops/create.tsx` |

---

## 🟡 Medium Priority - Business Features

### Transport Providers

| Feature | Mobile App Path |
|---------|-----------------|
| Transport Providers List | `rizaq-app/app/transport/index.tsx` |
| Create Transport Provider | `rizaq-app/app/transport/create.tsx` |
| Transport Provider Details | `rizaq-app/app/transport/[id].tsx` |
| Provider Vehicles List | `rizaq-app/app/transport/[id]/vehicles.tsx` |
| Create Vehicle | `rizaq-app/app/transport/[id]/create-vehicle.tsx` |

### Transport Prices

| Feature | Mobile App Path |
|---------|-----------------|
| Transport Prices Calculator | `rizaq-app/app/transport-prices/index.tsx` |
| Cheapest Price | `rizaq-app/app/transport-prices/cheapest.tsx` |
| Official Price | `rizaq-app/app/transport-prices/official.tsx` |
| Price Negotiation | `rizaq-app/app/transport-prices/negotiation.tsx` |

### Transport Requests

| Feature | Mobile App Path |
|---------|-----------------|
| Transport Requests List | `rizaq-app/app/requests/index.tsx` |
| Create Transport Request | `rizaq-app/app/requests/create.tsx` |
| Request Details | `rizaq-app/app/requests/[id].tsx` |

### Offers

| Feature | Mobile App Path |
|---------|-----------------|
| Create Transport Offer | `rizaq-app/app/offers/create.tsx` |

---

## 🟢 Lower Priority - Enhancements

### Analytics & Discovery

| Feature | Mobile App Path |
|---------|-----------------|
| Market Analysis | `rizaq-app/app/market-analysis.tsx` |
| Explore Tab | `rizaq-app/app/(tabs)/explore.tsx` |

### Prices

| Feature | Mobile App Path |
|---------|-----------------|
| Price Regions | `rizaq-app/app/prices/regions.tsx` |

---

## Summary

| Priority | Count |
|----------|-------|
| 🔴 High Priority | 11 features |
| 🟡 Medium Priority | 12 features |
| 🟢 Lower Priority | 3 features |
| **Total** | **26 features** |

---

## Notes

- Most API services for these features already exist in `rizaq-web/app/lib/services/`
- Implementation is primarily UI/routing work
- Mobile app uses Expo Router, Web uses React Router

