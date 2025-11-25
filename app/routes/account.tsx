import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import { Header } from '~/components/Header';
import { useAuth } from '~/hooks/useAuth';
import { getMyProfile, getCurrentUserType } from '~/lib/services/auth';
import { listJoinedTendersByUser } from '~/lib/services/tender';
import { listJoinedAuctionsByUser } from '~/lib/services/auction';
import type { ProfileMe, UserTypeInfo } from '~/lib/types/profile';

export default function AccountPage() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<ProfileMe | null>(null);
  const [userType, setUserType] = useState<UserTypeInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [joinedTendersCount, setJoinedTendersCount] = useState(0);
  const [joinedAuctionsCount, setJoinedAuctionsCount] = useState(0);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const loadProfileData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [profileData, userTypeData] = await Promise.all([
        getMyProfile(),
        getCurrentUserType()
      ]);
      setProfile(profileData);
      setUserType(userTypeData);
    } catch (e: any) {
      setError(e?.message || 'فشل تحميل بيانات الحساب');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadProfileData();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated, loadProfileData]);

  // Load joined counts
  useEffect(() => {
    const loadJoinedCounts = async () => {
      if (!profile?.userId) return;
      
      try {
        const [tendersRes, auctionsRes] = await Promise.all([
          listJoinedTendersByUser(profile.userId as number).catch(() => ({ data: [] })),
          listJoinedAuctionsByUser(profile.userId as number).catch(() => ({ data: [] }))
        ]);
        
        const tendersData = (tendersRes as any)?.data ?? tendersRes;
        const auctionsData = (auctionsRes as any)?.data ?? auctionsRes;
        
        setJoinedTendersCount(Array.isArray(tendersData) ? tendersData.length : 0);
        setJoinedAuctionsCount(Array.isArray(auctionsData) ? auctionsData.length : 0);
      } catch {
        // Silently fail
      }
    };

    loadJoinedCounts();
  }, [profile?.userId]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  // Not authenticated view
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center px-4 py-20">
          {/* Icon */}
          <div className="relative mb-8">
            <div className="w-32 h-32 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                <svg className="w-14 h-14 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
            </div>
            <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
              <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
          </div>

          {/* Title */}
          <h1 className="text-3xl font-bold text-gray-900 mb-3 text-center" style={{ fontFamily: 'Cairo, sans-serif' }}>
            يجب تسجيل الدخول
          </h1>

          {/* Description */}
          <p className="text-gray-500 text-center mb-8 max-w-md leading-relaxed" style={{ fontFamily: 'Cairo, sans-serif' }}>
            للوصول إلى حسابك ومعلوماتك الشخصية،
            <br />
            يرجى تسجيل الدخول أولاً
          </p>

          {/* Login Button */}
          <Link
            to="/login"
            className="px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            تسجيل الدخول
          </Link>

          {/* Register Link */}
          <div className="flex items-center gap-2 mt-6">
            <span className="text-gray-600" style={{ fontFamily: 'Cairo, sans-serif' }}>
              ليس لديك حساب؟
            </span>
            <Link
              to="/register"
              className="text-green-600 font-semibold hover:text-green-700 transition-colors"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              إنشاء حساب جديد
            </Link>
          </div>

          {/* Decorative dots */}
          <div className="flex gap-2 mt-10">
            <div className="w-2 h-2 rounded-full bg-gray-200"></div>
            <div className="w-2 h-2 rounded-full bg-gray-300"></div>
            <div className="w-2 h-2 rounded-full bg-gray-200"></div>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex justify-center items-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
            <p className="text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>جاري التحميل...</p>
          </div>
        </div>
      </div>
    );
  }

  const displayName = profile?.fullName || user?.fullName || 'مستخدم';
  const firstLetter = displayName.trim().charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header />

      <div className="w-full max-w-4xl mx-auto px-4 py-8">
        {/* Page Title */}
        <motion.h1 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold text-gray-900 text-center mb-8" 
          style={{ fontFamily: 'Cairo, sans-serif' }}
        >
          الحساب
        </motion.h1>

        {/* Profile Header Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 mb-6"
        >
          <div className="flex flex-col items-center">
            {/* Avatar */}
            <div className="relative mb-4">
              <div className="w-28 h-28 rounded-full bg-gradient-to-br from-green-100 to-emerald-200 flex items-center justify-center border-4 border-green-50 shadow-lg">
                <span className="text-4xl font-bold text-green-700" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  {firstLetter}
                </span>
              </div>
              <div className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-green-500 border-4 border-white flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            </div>

            {/* Name */}
            <h2 className="text-2xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Cairo, sans-serif' }}>
              {displayName}
            </h2>

            {/* Role Badge */}
            {userType?.description && (
              <div className="px-4 py-2 bg-green-50 rounded-full border border-green-200 mb-2">
                <span className="text-sm font-semibold text-green-700" style={{ fontFamily: 'Cairo, sans-serif' }}>
                  {userType.description}
                </span>
              </div>
            )}

            {/* User ID */}
            {profile?.userId && (
              <p className="text-sm text-gray-500" style={{ fontFamily: 'Cairo, sans-serif' }}>
                المعرف: {profile.userId}
              </p>
            )}
          </div>
        </motion.div>

        {/* Error Message */}
        {error && (
          <div className="p-4 mb-6 bg-red-50 rounded-2xl border border-red-200">
            <p className="text-center text-red-700" style={{ fontFamily: 'Cairo, sans-serif' }}>
              {error}
            </p>
          </div>
        )}

        {/* Contact Information Card */}
        {profile && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 mb-6"
          >
            <h3 className="text-lg font-bold text-gray-900 mb-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
              معلومات الاتصال
            </h3>

            <div className="space-y-4">
              {/* Email */}
              {profile.email && (
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                  <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-500 mb-1" style={{ fontFamily: 'Cairo, sans-serif' }}>البريد الإلكتروني</p>
                    <p className="text-base font-semibold text-gray-900 truncate" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      {profile.email}
                    </p>
                  </div>
                </div>
              )}

              {/* Phone */}
              {profile.phone && (
                <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-2xl">
                  <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center shrink-0">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-500 mb-1" style={{ fontFamily: 'Cairo, sans-serif' }}>رقم الهاتف</p>
                    <p className="text-base font-semibold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>
                      {profile.phone}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Quick Actions */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-4 mb-6"
        >
          {/* My Activity */}
          <Link
            to="/my-activity"
            className="flex items-center justify-center gap-3 w-full py-4 bg-gradient-to-r from-emerald-600 to-green-600 text-white rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
            نشاطاتي
          </Link>

          {/* My Orders */}
          <Link
            to="/direct-selling/orders"
            className="flex items-center justify-center gap-3 w-full py-4 bg-gray-800 text-white rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            طلباتي
          </Link>
        </motion.div>

        {/* Joined Items */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-4 mb-6"
        >
          {/* Joined Tenders */}
          <Link
            to="/tenders/joined"
            className="flex items-center justify-between w-full p-4 bg-white rounded-2xl border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <span className="font-semibold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>
                المناقصات المنضم إليها
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="min-w-[28px] h-7 px-2 bg-emerald-600 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold" style={{ fontFamily: 'Cairo, sans-serif' }}>{joinedTendersCount}</span>
              </span>
              <svg className="w-5 h-5 text-gray-400 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </div>
          </Link>

          {/* Joined Auctions */}
          <Link
            to="/auctions/joined"
            className="flex items-center justify-between w-full p-4 bg-white rounded-2xl border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
                <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </div>
              <span className="font-semibold text-gray-900" style={{ fontFamily: 'Cairo, sans-serif' }}>
                المزادات المنضم إليها
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="min-w-[28px] h-7 px-2 bg-amber-600 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold" style={{ fontFamily: 'Cairo, sans-serif' }}>{joinedAuctionsCount}</span>
              </span>
              <svg className="w-5 h-5 text-gray-400 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </div>
          </Link>

          {/* Manage Farms */}
          <Link
            to="/farms"
            className="flex items-center justify-center gap-3 w-full py-4 bg-green-600 text-white rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            إدارة مزارعي
          </Link>
        </motion.div>

        {/* Logout Button */}
        <button
          onClick={() => setShowLogoutConfirm(true)}
          className="flex items-center justify-center gap-3 w-full py-4 bg-red-500 text-white rounded-2xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] hover:bg-red-600"
          style={{ fontFamily: 'Cairo, sans-serif' }}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          تسجيل الخروج
        </button>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl">
            <h3 className="text-xl font-bold text-gray-900 text-center mb-3" style={{ fontFamily: 'Cairo, sans-serif' }}>
              تسجيل الخروج
            </h3>
            <p className="text-gray-600 text-center mb-6" style={{ fontFamily: 'Cairo, sans-serif' }}>
              هل أنت متأكد من تسجيل الخروج؟
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              >
                إلغاء
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 py-3 bg-red-500 text-white rounded-xl font-semibold hover:bg-red-600 transition-colors"
                style={{ fontFamily: 'Cairo, sans-serif' }}
              >
                تسجيل الخروج
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

