import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router';
import { Header } from '~/components/Header';
import { CreateTicketModal } from '~/components/ticketing/CreateTicketModal';
import { getAuctionById, listBidsByAuctionId } from '~/lib/services/auction';
import { getCropById } from '~/lib/services/crop';
import { getAuthUser, getAuthToken } from '~/lib/storage/auth-storage';
import { CountdownTimer } from '~/components/CountdownTimer';
import type { AuctionDetail } from '~/lib/types/auction';
import type { CropDetail } from '~/lib/types/crop';
import { HubConnectionBuilder, LogLevel, type HubConnection } from "@microsoft/signalr";

export default function AuctionJoin() {
    const { auctionId } = useParams<{ auctionId: string }>();
    const [searchParams] = useSearchParams();
    const ownerMode = searchParams.get('ownerMode') === 'true';
    const navigate = useNavigate();
    const [checkingAuth, setCheckingAuth] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    
    const connectionRef = useRef<HubConnection | null>(null);
    const [auction, setAuction] = useState<AuctionDetail | null>(null);
    const [crop, setCrop] = useState<CropDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [bids, setBids] = useState<any[]>([]);
    
    const [currentPrice, setCurrentPrice] = useState<number>(0);
    const [minIncrement, setMinIncrement] = useState<number>(0);
    const [auctionStatus, setAuctionStatus] = useState<string>('');
    
    const [connected, setConnected] = useState(false);
    const [joined, setJoined] = useState(false);
    const [bidIncrement, setBidIncrement] = useState<string>('');
    const [submittingBid, setSubmittingBid] = useState(false);
    const [connectionError, setConnectionError] = useState<string | null>(null);
    
    // User ID from local storage
    const [userId, setUserId] = useState<number | null>(null);
    const lastBidRef = useRef<{ price: number; userId: number; auctionId: number; time: string } | null>(null);
    const [ticketModalOpen, setTicketModalOpen] = useState(false);

    // Check Authentication
    useEffect(() => {
        const checkAuth = async () => {
            try {
                const token = await getAuthToken();
                const auth = await getAuthUser();
                
                if (token && auth && (auth?.userId || auth?.id)) {
                    setIsAuthenticated(true);
                    setUserId(Number(auth.userId || auth.id));
                } else {
                    setIsAuthenticated(false);
                    // If not owner mode, redirect to login
                    if (!ownerMode) {
                        const returnUrl = `/auctions/${auctionId}/join`;
                        navigate(`/login?redirect=${encodeURIComponent(returnUrl)}`);
                    }
                }
            } catch (error) {
                console.error('Auth check error:', error);
                setIsAuthenticated(false);
                if (!ownerMode) {
                    const returnUrl = `/auctions/${auctionId}/join`;
                    navigate(`/login?redirect=${encodeURIComponent(returnUrl)}`);
                }
            } finally {
                setCheckingAuth(false);
            }
        };
        
        checkAuth();
    }, [auctionId, ownerMode, navigate]);

    // Fetch Data
    useEffect(() => {
        const fetchData = async () => {
            if (!auctionId) return;
            setLoading(true);
            try {
                const response = await getAuctionById(Number(auctionId));
                setAuction(response.data);
                setCurrentPrice(response.data.currentPrice);
                setMinIncrement(response.data.minIncrement);
                setAuctionStatus(response.data.status);
                setBidIncrement(String(response.data.minIncrement));

                if (response.data.cropId) {
                    try {
                        const cropRes = await getCropById(response.data.cropId);
                        setCrop(cropRes.data);
                    } catch {}
                }

                // Load initial bids
                try {
                    const bidsRes = await listBidsByAuctionId(Number(auctionId));
                    // Handle new API response structure: { success: true, data: { items: [...] } } or { success: true, data: [...] }
                    const resData = (bidsRes as any)?.data;
                    let apiData: any[] = [];
                    
                    if (resData?.items && Array.isArray(resData.items)) {
                        apiData = resData.items;
                    } else if (Array.isArray(resData)) {
                        apiData = resData;
                    }
                    
                    if (Array.isArray(apiData) && apiData.length > 0) {
                        const formatted = apiData.map((b: any) => ({
                            price: b.bidAmount || b.price || 0,
                            userId: b.bidderUserId || b.userId,
                            time: new Date(b.createdAt).toLocaleTimeString('ar-EG', {
                                hour: '2-digit',
                                minute: '2-digit'
                            }),
                        }));
                        // Sort by creation time (newest first)
                        formatted.sort((a, b) => {
                            const timeA = apiData.find((item: any) => 
                                (item.bidAmount || item.price) === a.price && 
                                (item.bidderUserId || item.userId) === a.userId
                            )?.createdAt;
                            const timeB = apiData.find((item: any) => 
                                (item.bidAmount || item.price) === b.price && 
                                (item.bidderUserId || item.userId) === b.userId
                            )?.createdAt;
                            return new Date(timeB || 0).getTime() - new Date(timeA || 0).getTime();
                        });
                        setBids(formatted);
                    }
                } catch (err) {
                    console.warn("Failed to fetch bids:", err);
                }

            } catch (e: any) {
                setError(e.message || "فشل في تحميل البيانات");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [auctionId]);

    // SignalR Connection
    const startConnection = useCallback(async () => {
        if (connectionRef.current || !auction || !userId) return;

        try {
            // Get authentication token
            const token = await getAuthToken();
            const baseUrl = import.meta.env.VITE_API_URL || 'https://alhal.awnak.net';
            const hubUrl = `${baseUrl.replace(/\/$/, '')}/hubs/auctions`;
            
            console.log('🔌 [Socket] Starting connection...', {
                hubUrl,
                auctionId: auction.auctionId,
                userId,
                hasToken: !!token
            });
            
            // Build connection with authentication
            const builder = new HubConnectionBuilder()
                .withUrl(hubUrl, token ? {
                    accessTokenFactory: () => token
                } : undefined)
                .configureLogging(LogLevel.Information)
                .withAutomaticReconnect([0, 2000, 10000, 30000]);
            
            const conn = builder.build();
            
            console.log('🔌 [Socket] Connection builder created, state:', conn.state);

            // Configure timeouts for better reliability
            (conn as any).serverTimeoutInMilliseconds = 60000;
            (conn as any).keepAliveIntervalInMilliseconds = 15000;

            // Remove existing handlers to prevent duplicates
            conn.off("BidPlaced");
            conn.off("PriceTick");
            conn.off("AuctionUpdated");
            conn.off("Error");

            // Handle BidPlaced event
            const handleBidPlaced = (payload: any) => {
                if (!payload || typeof payload.currentPrice !== "number") return;
                if (payload.auctionId !== auction.auctionId) return;

                console.log("🔔 BidPlaced event:", payload);

                // Prevent duplicate bids (same price, same user, within 2 seconds)
                if (
                    lastBidRef.current &&
                    lastBidRef.current.price === payload.currentPrice &&
                    lastBidRef.current.userId === payload.userId &&
                    lastBidRef.current.auctionId === payload.auctionId &&
                    Math.abs(
                        new Date().getTime() -
                        new Date(lastBidRef.current.time || 0).getTime()
                    ) < 2000
                ) {
                    return;
                }

                lastBidRef.current = {
                    auctionId: payload.auctionId,
                    price: payload.currentPrice,
                    userId: payload.userId,
                    time: new Date().toISOString(),
                };

                setCurrentPrice(payload.currentPrice);
                if (payload.minIncrement) setMinIncrement(payload.minIncrement);
                if (payload.status) setAuctionStatus(payload.status);

                setBids(prev => [{
                    price: payload.currentPrice,
                    userId: payload.userId,
                    time: new Date().toLocaleTimeString('ar-EG', {
                        hour: '2-digit',
                        minute: '2-digit'
                    }),
                }, ...prev]);
            };

            // Handle PriceTick event
            const handlePriceTick = (payload: any) => {
                if (!payload || typeof payload.currentPrice !== "number") return;
                console.log("📊 PriceTick event:", payload);
                
                if (payload.currentPrice) setCurrentPrice(payload.currentPrice);
                if (payload.minIncrement) setMinIncrement(payload.minIncrement);
                if (payload.status) setAuctionStatus(payload.status);
            };

            conn.on("BidPlaced", handleBidPlaced);
            conn.on("PriceTick", handlePriceTick);

            conn.on("AuctionUpdated", (payload: any) => {
                console.log("🔄 AuctionUpdated:", payload);
                if (payload.status) setAuctionStatus(payload.status);
            });

            conn.on("Error", (err: any) => {
                console.error("❌ WebSocket error:", err);
                let message = "حدث خطأ في الاتصال";
                
                if (typeof err === "string") {
                    if (err.trim().startsWith("{")) {
                        try {
                            const parsed = JSON.parse(err);
                            message = parsed.message || parsed.code || err;
                        } catch {
                            message = err;
                        }
                    } else {
                        message = err;
                    }
                } else if (err?.message) {
                    message = err.message;
                }
                
                setConnectionError(message);
            });

            conn.onclose((error) => {
                console.log("🔌 [Socket] Connection closed", {
                    error: error?.message || error,
                    state: conn.state,
                    auctionId: auction.auctionId
                });
                setConnected(false);
                setJoined(false);
                if (error) {
                    setConnectionError("انقطع الاتصال بالخادم");
                }
            });

            conn.onreconnecting((error) => {
                console.log("🔄 [Socket] Reconnecting...", {
                    error: error?.message || error,
                    state: conn.state,
                    auctionId: auction.auctionId
                });
                setConnected(false);
                setJoined(false);
            });

            conn.onreconnected((connectionId) => {
                console.log("✅ [Socket] Reconnected:", {
                    connectionId,
                    state: conn.state,
                    auctionId: auction.auctionId
                });
                setConnectionError(null);
                setConnected(true);
                // Rejoin auction after reconnection
                if (auction && userId) {
                    console.log('🔄 [Socket] Rejoining auction after reconnection...');
                    conn.invoke("JoinAuction", auction.auctionId, userId, null)
                        .then(() => {
                            console.log('✅ [Socket] Successfully rejoined auction');
                            setJoined(true);
                        })
                        .catch((err) => {
                            console.error('❌ [Socket] Failed to rejoin auction:', err);
                        });
                }
            });

            // Start connection
            console.log('🚀 [Socket] Starting connection...');
            await conn.start();
            console.log('✅ [Socket] Connection started successfully', {
                state: conn.state,
                connectionId: (conn as any).connectionId,
                hubUrl
            });
            
            connectionRef.current = conn;
            setConnected(true);
            setConnectionError(null);
            
            // Join auction
            console.log('🎯 [Socket] Joining auction...', {
                auctionId: auction.auctionId,
                userId
            });
            await conn.invoke("JoinAuction", auction.auctionId, userId, null);
            setJoined(true);
            console.log("✅ [Socket] Connected and joined auction successfully:", {
                auctionId: auction.auctionId,
                state: conn.state
            });
        } catch (e: any) {
            console.error("❌ [Socket] SignalR Connection Error", {
                error: e.message || e,
                stack: e.stack,
                auctionId: auction?.auctionId,
                userId,
                hubUrl: `${import.meta.env.VITE_API_URL || 'https://alhal.awnak.net'}/hubs/auctions`
            });
            setConnectionError(e.message || "فشل الاتصال بالخادم");
            setConnected(false);
            setJoined(false);
        }
    }, [auction, userId]);

    useEffect(() => {
        if (auction && userId && !ownerMode) {
            startConnection();
        }
        return () => {
            if (connectionRef.current) {
                console.log('🔌 [Socket] Cleaning up connection...', {
                    state: connectionRef.current.state,
                    auctionId: auction?.auctionId
                });
                connectionRef.current.stop()
                    .then(() => {
                        console.log('✅ [Socket] Connection stopped successfully');
                    })
                    .catch((err) => {
                        console.error('❌ [Socket] Error stopping connection:', err);
                    });
                connectionRef.current = null;
            }
            setConnected(false);
            setJoined(false);
        };
    }, [auction, userId, ownerMode, startConnection]);


    const handlePlaceBid = async () => {
        if (!auction || !userId || !connectionRef.current) {
            alert("غير متصل بالخادم. يرجى المحاولة مرة أخرى.");
            return;
        }

        if (connectionRef.current.state !== "Connected") {
            alert("الاتصال غير مستقر. يرجى الانتظار...");
            return;
        }
        
        const inc = parseFloat(bidIncrement);
        if (isNaN(inc) || inc < minIncrement) {
            alert(`الحد الأدنى للزيادة هو ${minIncrement} ل.س`);
            return;
        }

        const finalBidAmount = currentPrice + inc;
        
        setSubmittingBid(true);
        try {
            await connectionRef.current.invoke("PlaceBid", {
                AuctionId: auction.auctionId,
                BidderUserId: userId,
                bidAmount: finalBidAmount
            });
            
            // Reset to minimum increment after successful bid
            setBidIncrement(String(minIncrement));
            
            // Refresh bids list to ensure consistency
            try {
                const bidsRes = await listBidsByAuctionId(Number(auctionId));
                const apiData = (bidsRes as any)?.data?.data ?? (bidsRes as any)?.data ?? [];
                if (Array.isArray(apiData)) {
                    setBids(apiData.map((b: any) => ({
                        price: b.bidAmount || b.price || 0,
                        userId: b.bidderUserId || b.userId,
                        time: new Date(b.createdAt).toLocaleTimeString('ar-EG'),
                    })).reverse());
                }
            } catch (refreshErr) {
                console.warn("Failed to refresh bids:", refreshErr);
            }
        } catch (e: any) {
            console.error("Bid error:", e);
            let errorMessage = "فشل تقديم العرض";
            
            if (typeof e === "string") {
                errorMessage = e;
            } else if (e?.message) {
                errorMessage = e.message;
            } else if (e?.error) {
                errorMessage = typeof e.error === "string" ? e.error : e.error.message || errorMessage;
            }
            
            // Handle specific error messages
            if (errorMessage.includes("government price") || errorMessage.includes("سعر الحكومة")) {
                errorMessage = "لا يمكن تجاوز سعر الحكومة";
            } else if (errorMessage.includes("insufficient") || errorMessage.includes("غير كافي")) {
                errorMessage = "رصيدك غير كافي";
            } else if (errorMessage.includes("closed") || errorMessage.includes("مغلق")) {
                errorMessage = "المزاد مغلق";
            }
            
            alert(errorMessage);
        } finally {
            setSubmittingBid(false);
        }
    };

    const isAuctionOpen = auctionStatus === "open";
    const canBid = connected && joined && isAuctionOpen && !submittingBid && !ownerMode && isAuthenticated;

    // Show loading while checking auth
    if (checkingAuth) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Header />
                <div className="flex justify-center items-center h-[calc(100vh-80px)]">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
                </div>
            </div>
        );
    }

    // Show login prompt if not authenticated and not in owner mode
    if (!isAuthenticated && !ownerMode) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Header />
                <div className="max-w-2xl mx-auto px-4 py-20">
                    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 text-center">
                        <div className="w-20 h-20 rounded-full bg-yellow-100 flex items-center justify-center mx-auto mb-6">
                            <svg className="w-10 h-10 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-3">يجب تسجيل الدخول</h2>
                        <p className="text-gray-600 mb-8">يجب عليك تسجيل الدخول للانضمام إلى المزاد والمزايدة</p>
                        <div className="flex gap-4 justify-center">
                            <button
                                onClick={() => navigate(`/login?redirect=${encodeURIComponent(`/auctions/${auctionId}/join`)}`)}
                                className="px-6 py-3 bg-green-600 text-white rounded-xl font-bold hover:bg-green-700 transition-colors"
                            >
                                تسجيل الدخول
                            </button>
                            <button
                                onClick={() => navigate(`/register?redirect=${encodeURIComponent(`/auctions/${auctionId}/join`)}`)}
                                className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors"
                            >
                                إنشاء حساب
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (loading) return <div className="p-10 text-center">جاري التحميل...</div>;
    if (error || !auction) return <div className="p-10 text-center text-red-600">{error || "خطأ"}</div>;

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <Header />
            <div className="max-w-5xl mx-auto px-4 py-8">
                 {/* Connection Status */}
                <div className={`mb-6 px-4 py-2 rounded-lg flex items-center justify-between gap-2 flex-wrap ${connected && joined ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}>
                    <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${connected && joined ? "bg-green-600" : "bg-yellow-600 animate-pulse"}`}></div>
                        <span className="text-sm font-bold">
                            {connected && joined ? "متصل بالخادم" : connected ? "جاري الانضمام..." : "جاري الاتصال..."}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        {connectionError && (
                            <span className="text-xs text-red-600 font-semibold">{connectionError}</span>
                        )}
                        <button
                            type="button"
                            onClick={() => setTicketModalOpen(true)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 transition-colors text-sm font-bold"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                            تذكرة دعم
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    
                    {/* Left Column: Auction Info & Bidding */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-200">
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">{auction.auctionTitle}</h2>
                            <div className="flex items-center gap-2 mb-6">
                                <span className="animate-pulse w-2 h-2 bg-red-600 rounded-full"></span>
                                <span className="text-red-600 font-bold text-sm">بث مباشر</span>
                            </div>

                            <div className="mb-6">
                                <CountdownTimer endTime={auction.endTime} />
                            </div>

                             {/* Price Display */}
                            <div className="text-center p-8 bg-gray-50 rounded-2xl border border-gray-200 mb-8">
                                <p className="text-gray-500 font-semibold mb-2">السعر الحالي</p>
                                <p className="text-5xl font-bold text-emerald-600 mb-1">{currentPrice.toLocaleString()}</p>
                                <p className="text-sm text-gray-400">ليرة سورية</p>
                            </div>

                            {/* Bidding Controls */}
                            {!ownerMode && isAuctionOpen ? (
                                <div className="space-y-4">
                                    <div className="flex gap-2 flex-wrap justify-center">
                                        {[minIncrement, minIncrement * 2, minIncrement * 5, minIncrement * 10].map(amt => (
                                            <button 
                                                key={amt}
                                                onClick={() => setBidIncrement(String(amt))}
                                                className={`px-4 py-2 rounded-lg border text-sm font-bold transition-colors ${
                                                    Number(bidIncrement) === amt 
                                                    ? "bg-green-600 text-white border-green-600" 
                                                    : "bg-white text-gray-600 border-gray-300 hover:border-green-500"
                                                }`}
                                            >
                                                +{amt.toLocaleString()}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="flex gap-3">
                                        <div className="flex-1 relative">
                                            <input 
                                                type="number" 
                                                value={bidIncrement}
                                                onChange={(e) => setBidIncrement(e.target.value)}
                                                className="w-full p-4 rounded-xl border border-gray-300 focus:ring-2 focus:ring-green-500 focus:border-green-500 text-left pl-12 font-bold text-lg"
                                            />
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">ل.س</span>
                                        </div>
                                        <button 
                                            onClick={handlePlaceBid}
                                            disabled={!canBid}
                                            className={`px-8 py-4 rounded-xl font-bold text-white shadow-lg transition-transform active:scale-95 ${canBid ? "bg-emerald-600 hover:bg-emerald-700" : "bg-gray-400 cursor-not-allowed"}`}
                                        >
                                            {submittingBid ? "جاري..." : "زايد الآن"}
                                        </button>
                                    </div>
                                    <p className="text-center text-gray-500 text-sm">
                                        عرضك القادم سيكون: <span className="font-bold text-emerald-700">{(currentPrice + (Number(bidIncrement) || 0)).toLocaleString()} ل.س</span>
                                    </p>
                                </div>
                            ) : (
                                <div className="p-4 bg-gray-100 text-center rounded-xl text-gray-600 font-bold">
                                    {ownerMode ? "أنت تشاهد هذا المزاد بصفتك المالك" : "المزاد مغلق"}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column: Bid History */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-200 h-full max-h-[600px] flex flex-col">
                            <h3 className="text-lg font-bold text-gray-900 mb-4 border-b pb-4">سجل المزايدات</h3>
                            
                            <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                                {bids.length === 0 ? (
                                    <div className="text-center py-10 text-gray-400">لا توجد مزايدات حتى الآن</div>
                                ) : (
                                    bids.map((bid, idx) => (
                                        <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100 hover:border-green-200 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold">
                                                    {bids.length - idx}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-gray-900">
                                                        {Number(bid.userId) === Number(userId) ? "أنت" : `مستخدم #${bid.userId}`}
                                                    </p>
                                                    <p className="text-xs text-gray-500">{bid.time}</p>
                                                </div>
                                            </div>
                                            <div className="text-left">
                                                <p className="font-bold text-emerald-600 text-lg">{bid.price.toLocaleString()}</p>
                                                <p className="text-xs text-gray-400">ل.س</p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <CreateTicketModal
                open={ticketModalOpen}
                onClose={() => setTicketModalOpen(false)}
                onSuccess={(tid) => {
                    setTicketModalOpen(false);
                    navigate(`/tickets/${tid}`);
                }}
                context={{
                    relatedAuctionId: auction?.auctionId ?? (auctionId ? Number(auctionId) : undefined),
                    defaultSubject: auction ? `مزاد #${auction.auctionId}: ${auction.auctionTitle}` : undefined,
                    sourceLabel: 'مزاد',
                }}
            />
        </div>
    );
}

