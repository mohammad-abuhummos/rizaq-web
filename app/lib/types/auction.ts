export interface CreateAuctionDto {
    auctionTitle?: string;
    auctionDescription?: string;
    startingPrice: number;
    minIncrement: number;
    startTime: string; // ISO
    endTime: string; // ISO
    secondEndTime?: string | null; // ISO
    cropId: number;
    /**
     * Optional image URLs associated with this auction.
     * When provided, the backend can link these images directly to the auction.
     */
    imageUrls?: string[] | null;
}

export interface Auction {
    auctionId: number;
    auctionTitle?: string | null;
    auctionDescription?: string | null;
    startingPrice: number;
    minIncrement: number;
    startTime: string;
    endTime: string;
    isActive: boolean;
    createdAt: string;
}

export interface OpenAuction {
    auctionId: number;
    auctionTitle: string;
    auctionDescription: string;
    status: string;
    startTime: string;
    endTime: string;
    secondEndTime: string;
    startingPrice: number;
    minIncrement: number;
    currentPrice: number | null;
    cropId: number;
    sellerUserId?: number;
    maxPrice?: number;
    /**
     * Product main image URL
     */
    productMainImage?: string | null;
    productImageUrl?: string | null;
    /**
     * Product card color in hex format (e.g., #FF0000)
     */
    productCardColor?: string | null;
    /**
     * Optional images linked directly to the auction (if the API exposes them).
     */
    imageUrls?: string[] | null;
    /**
     * Actual field used by the backend for auction images.
     * (The API returns `images: string[]` in the payload.)
     */
    images?: string[] | null;

    // Additional fields for UI display
    quantity?: number | string | null;
    unit?: string | null;
    location?: string | null;
    bidCount?: number | null;
}

export interface AuctionDetail {
    auctionId: number;
    auctionTitle: string;
    auctionDescription: string;
    status: string;
    startTime: string;
    endTime: string;
    secondEndTime: string;
    startingPrice: number;
    minIncrement: number;
    currentPrice: number;
    cropId: number;
    /**
     * Optional images linked directly to the auction (if the API exposes them).
     */
    imageUrls?: string[] | null;
    /**
     * Actual field used by the backend for auction images.
     * (The API returns `images: string[]` in the payload.)
     */
    images?: string[] | null;
}

export interface UpdateAuctionDto {
    auctionId: number;
    cropName?: string | null;
    startingPrice?: number | null;
    minIncrement?: number | null;
    startTime?: string | null;
    endTime?: string | null;
    // Optionally support server-side extended fields if accepted
    auctionTitle?: string | null;
    auctionDescription?: string | null;
}

/** Bid item from GET /api/auctions/bids/{auctionId} */
export interface AuctionBid {
    bidId: number;
    auctionId: number;
    bidderUserId: number;
    bidAmount: number;
    createdAt: string;
}

export interface BidWithAuctionDetailsDto {
    bidId: number;
    auctionId: number;
    bidderUserId: number;
    bidAmount: number;
    currentPrice: number;
    createdAt: string;
    auctionTitle: string;
    auctionDescription: string;
    auctionStatus: string;
    auctionStartTime: string;
    auctionEndTime: string;
    auctionStartingPrice: number;
    auctionMinIncrement: number;
    auctionCurrentPrice: number;
    auctionWinnerUserId: number | null;
    productId: number;
    productNameAr: string;
    productNameEn: string;
    productImageUrl: string | null;
    cropId: number;
    cropName: string;
    cropQuantity: number;
    cropUnit: string;
    sellerUserId: number;
    sellerName: string;
    auctionImages: string[];
}


