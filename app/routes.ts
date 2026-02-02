import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("login", "routes/login.tsx"),
  route("register", "routes/register.tsx"),
  route("register/step1", "routes/register/step1.tsx"),
  route("register/otp", "routes/register/otp.tsx"),
  route("register/role", "routes/register/role.tsx"),
  route("register/details", "routes/register/details.tsx"),
  route("register/documents", "routes/register/documents.tsx"),
  route("register/payout", "routes/register/payout.tsx"),
  
  // Auction Routes
  route("auctions", "routes/auctions._index.tsx"),
  route("auctions/new", "routes/auctions.new.tsx"),
  route("auctions/:auctionId", "routes/auctions.$auctionId.tsx"),
  route("auctions/:auctionId/join", "routes/auctions.$auctionId.join.tsx"),
  route("auctions/:auctionId/edit", "routes/auctions.$auctionId.edit.tsx"),

  // Direct Selling (Listings) Routes
  route("direct-selling", "routes/direct-selling._index.tsx"),
  route("direct-selling/new", "routes/direct-selling.new.tsx"),
  route("direct-selling/:id", "routes/direct-selling.$id.tsx"),

  // Tender Routes
  route("tenders", "routes/tenders._index.tsx"),
  route("tenders/new", "routes/tenders.new.tsx"),
  route("tenders/:id", "routes/tenders.$id.tsx"),

  // Chat & Messages Routes
  route("messages", "routes/messages.tsx"),
  route("chat/:conversationId", "routes/chat.$conversationId.tsx"),

  // Ticketing Routes
  route("tickets", "routes/tickets._index.tsx"),
  route("tickets/:ticketId", "routes/tickets.$ticketId.tsx"),

  // Transport Route
  route("transport", "routes/transport._index.tsx"),

  // Notifications Route
  route("notifications", "routes/notifications.tsx"),

  // Market Analysis Routes
  route("market-analysis", "routes/market-analysis._index.tsx"),
  route("market-analysis/comprehensive", "routes/market-analysis.comprehensive.tsx"),
  route("market-analysis/:productId", "routes/market-analysis.$productId.tsx"),

  // My Activity Route
  route("my-activity", "routes/my-activity.tsx"),

  // API Reference Route
  route("api-reference", "routes/api-reference.tsx"),

  // Dashboard Route
  route("dashboard", "routes/dashboard.tsx"),

  // Reports Route
  route("reports", "routes/reports.tsx"),

  // Favorites Route
  route("favorites", "routes/favorites.tsx"),

  // Legal Pages
  route("privacy-policy", "routes/privacy-policy.tsx"),
  route("terms", "routes/terms.tsx"),
] satisfies RouteConfig;
