import { useState, createContext, useContext, useCallback, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface UnavailableContextType {
  showUnavailable: (message?: string, title?: string) => void;
}

const UnavailableContext = createContext<UnavailableContextType | null>(null);

export function useUnavailable() {
  const context = useContext(UnavailableContext);
  if (!context) {
    throw new Error('useUnavailable must be used within an UnavailableProvider');
  }
  return context;
}

interface UnavailableProviderProps {
  children: ReactNode;
}

export function UnavailableProvider({ children }: UnavailableProviderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [title, setTitle] = useState('');

  const showUnavailable = useCallback((
    customMessage?: string,
    customTitle?: string
  ) => {
    setTitle(customTitle || 'قريباً');
    setMessage(customMessage || 'هذه الميزة غير متاحة حالياً، سيتم إضافتها قريباً');
    setIsOpen(true);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <UnavailableContext.Provider value={{ showUnavailable }}>
      {children}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleClose}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[9999]"
            />
            
            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed inset-0 flex items-center justify-center z-[10000] p-4"
            >
              <div 
                className="bg-white rounded-3xl shadow-2xl max-w-sm w-full overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header with animation */}
                <div className="bg-gradient-to-br from-amber-400 via-orange-400 to-amber-500 p-8 text-center relative overflow-hidden">
                  {/* Decorative circles */}
                  <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full" />
                  <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-white/10 rounded-full" />
                  
                  <motion.div
                    initial={{ rotate: -10 }}
                    animate={{ rotate: [0, -10, 10, -5, 5, 0] }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="relative inline-block"
                  >
                    <div className="w-20 h-20 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <svg 
                        className="w-12 h-12 text-white" 
                        fill="none" 
                        stroke="currentColor" 
                        viewBox="0 0 24 24"
                      >
                        <path 
                          strokeLinecap="round" 
                          strokeLinejoin="round" 
                          strokeWidth={2} 
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" 
                        />
                      </svg>
                    </div>
                  </motion.div>
                  
                  <h3 
                    className="text-2xl font-bold text-white drop-shadow-sm"
                    style={{ fontFamily: 'Cairo, sans-serif' }}
                  >
                    {title}
                  </h3>
                </div>

                {/* Body */}
                <div className="p-6 text-center">
                  <p 
                    className="text-gray-600 text-base leading-relaxed mb-6"
                    style={{ fontFamily: 'Cairo, sans-serif' }}
                  >
                    {message}
                  </p>

                  {/* Progress indicator */}
                  <div className="flex items-center justify-center gap-2 mb-6">
                    <div className="flex gap-1">
                      <motion.div 
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ repeat: Infinity, duration: 1.5, delay: 0 }}
                        className="w-2 h-2 rounded-full bg-amber-400"
                      />
                      <motion.div 
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ repeat: Infinity, duration: 1.5, delay: 0.2 }}
                        className="w-2 h-2 rounded-full bg-amber-400"
                      />
                      <motion.div 
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ repeat: Infinity, duration: 1.5, delay: 0.4 }}
                        className="w-2 h-2 rounded-full bg-amber-400"
                      />
                    </div>
                    <span 
                      className="text-sm text-gray-400"
                      style={{ fontFamily: 'Cairo, sans-serif' }}
                    >
                      جاري التطوير
                    </span>
                  </div>

                  {/* Close button */}
                  <button
                    onClick={handleClose}
                    className="w-full py-3.5 px-6 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                    style={{ fontFamily: 'Cairo, sans-serif' }}
                  >
                    حسناً، فهمت
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </UnavailableContext.Provider>
  );
}

// Helper component for buttons/links that aren't available
interface UnavailableButtonProps {
  children: ReactNode;
  className?: string;
  message?: string;
  title?: string;
  as?: 'button' | 'div';
}

export function UnavailableButton({ 
  children, 
  className = '', 
  message, 
  title,
  as = 'button'
}: UnavailableButtonProps) {
  const { showUnavailable } = useUnavailable();
  
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    showUnavailable(message, title);
  };

  const Component = as;
  
  return (
    <Component
      onClick={handleClick}
      className={className}
    >
      {children}
    </Component>
  );
}


