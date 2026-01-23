import { Header } from './Header';
import { RightSidebarMenu } from './home/RightSidebarMenu';

interface PageLayoutProps {
  children: React.ReactNode;
  showSidebar?: boolean;
}

export function PageLayout({ children, showSidebar = true }: PageLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      <Header />
      
      {/* Main Layout with Sidebar */}
      <div className="w-full px-4 py-6 overflow-hidden">
        {showSidebar ? (
          <div className="flex flex-col lg:flex-row gap-6" style={{ direction: 'rtl' }}>
            {/* Sticky Sidebar - Right Side */}
            <div className="w-full lg:w-80 lg:flex-shrink-0 order-1 lg:order-1">
              <div className="lg:sticky lg:top-6 w-full">
                <RightSidebarMenu />
              </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 min-w-0 order-2 lg:order-2">
              {children}
            </div>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}

