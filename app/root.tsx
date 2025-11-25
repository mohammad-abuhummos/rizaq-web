import { useEffect } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  Link,
} from "react-router";

import type { Route } from "./+types/root";
import "./app.css";
import { UnavailableProvider } from "./components/UnavailableFeature";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  useEffect(() => {
    // Register service worker for Firebase Cloud Messaging
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/firebase-messaging-sw.js')
        .then((registration) => {
          console.log('Service Worker registered:', registration);
        })
        .catch((error) => {
          console.error('Service Worker registration failed:', error);
        });
    }
  }, []);

  return (
    <UnavailableProvider>
      <Outlet />
    </UnavailableProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let is404 = false;
  let statusCode = 500;
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    is404 = error.status === 404;
    statusCode = error.status;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    stack = error.stack;
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        {/* Animated illustration */}
        <div className="mb-8 relative">
          <div className="w-40 h-40 mx-auto relative">
            {/* Background circles */}
            <div className="absolute inset-0 bg-gradient-to-br from-green-100 to-emerald-100 rounded-full animate-pulse" />
            <div className="absolute inset-4 bg-gradient-to-br from-green-50 to-white rounded-full" />
            
            {/* Icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              {is404 ? (
                <svg 
                  className="w-20 h-20 text-green-600" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={1.5} 
                    d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" 
                  />
                </svg>
              ) : (
                <svg 
                  className="w-20 h-20 text-amber-500" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={1.5} 
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" 
                  />
                </svg>
              )}
            </div>
          </div>
        </div>

        {/* Error code badge */}
        <div className="inline-flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2 mb-4">
          <span 
            className="text-sm font-bold text-gray-500"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            {is404 ? 'الصفحة غير موجودة' : 'حدث خطأ'}
          </span>
          <span className="bg-gray-200 text-gray-600 text-xs font-bold px-2 py-0.5 rounded-full">
            {statusCode}
          </span>
        </div>

        {/* Main message */}
        <h1 
          className="text-3xl font-bold text-gray-900 mb-3"
          style={{ fontFamily: 'Cairo, sans-serif' }}
        >
          {is404 ? 'عذراً! لم نجد هذه الصفحة' : 'عذراً! حدث خطأ ما'}
        </h1>
        
        <p 
          className="text-gray-600 mb-8 leading-relaxed"
          style={{ fontFamily: 'Cairo, sans-serif' }}
        >
          {is404 
            ? 'يبدو أن الصفحة التي تبحث عنها غير متاحة أو تم نقلها. يمكنك العودة للصفحة الرئيسية.'
            : 'نواجه بعض المشاكل التقنية. يرجى المحاولة مرة أخرى لاحقاً.'
          }
        </p>

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            العودة للرئيسية
          </Link>
          
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-all duration-300"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            رجوع
          </button>
        </div>

        {/* Dev stack trace */}
        {stack && import.meta.env.DEV && (
          <details className="mt-8 text-left bg-gray-900 rounded-xl p-4 overflow-hidden">
            <summary className="text-gray-400 text-sm cursor-pointer hover:text-white transition-colors">
              Stack trace (dev only)
            </summary>
            <pre className="mt-2 text-xs text-red-400 overflow-x-auto">
              <code>{stack}</code>
            </pre>
          </details>
        )}

        {/* Helpful links */}
        <div className="mt-10 pt-6 border-t border-gray-200">
          <p 
            className="text-sm text-gray-500 mb-3"
            style={{ fontFamily: 'Cairo, sans-serif' }}
          >
            روابط مفيدة
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link 
              to="/auctions" 
              className="text-sm text-green-600 hover:text-green-700 font-medium"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              المزادات
            </Link>
            <Link 
              to="/tenders" 
              className="text-sm text-green-600 hover:text-green-700 font-medium"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              المناقصات
            </Link>
            <Link 
              to="/direct-selling" 
              className="text-sm text-green-600 hover:text-green-700 font-medium"
              style={{ fontFamily: 'Cairo, sans-serif' }}
            >
              البيع المباشر
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
