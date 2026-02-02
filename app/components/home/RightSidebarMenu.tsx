import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
  BellIcon,
  HeartIcon,
  DocumentTextIcon,
  ChartBarIcon,
  MapPinIcon,
  WrenchScrewdriverIcon,
  QuestionMarkCircleIcon,
  TagIcon,
  ShoppingCartIcon,
  ClipboardDocumentListIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import {
  BellIcon as BellIconSolid,
  HeartIcon as HeartIconSolid,
  TagIcon as TagIconSolid,
  ShoppingCartIcon as ShoppingCartIconSolid,
  ClipboardDocumentListIcon as ClipboardDocumentListIconSolid,
  ClockIcon as ClockIconSolid,
} from '@heroicons/react/24/solid';

interface MenuSection {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  iconSolid?: React.ComponentType<{ className?: string }>;
  path?: string;
  badge?: number;
  children?: {
    id: string;
    title: string;
    path: string;
    icon?: React.ComponentType<{ className?: string }>;
  }[];
}

interface RightSidebarMenuProps {
  className?: string;
}

export function RightSidebarMenu({ className = '' }: RightSidebarMenuProps) {
  const location = useLocation();
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(['market-options', 'services'])
  );

  const isActive = (path?: string) => {
    if (!path) return false;
    // Extract base path (without query parameters)
    const basePath = path.split('?')[0];
    // Check if current pathname matches exactly or is a child route
    if (location.pathname === basePath) return true;
    // For nested routes, check if pathname starts with basePath + '/'
    if (basePath !== '/' && location.pathname.startsWith(basePath + '/')) return true;
    return false;
  };
  
  const isActiveSection = (section: MenuSection) => {
    if (section.path && isActive(section.path)) return true;
    return section.children?.some((child) => isActive(child.path)) || false;
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(sectionId)) {
        next.delete(sectionId);
      } else {
        next.add(sectionId);
      }
      return next;
    });
  };

  const menuSections: MenuSection[] = [
    {
      id: 'notifications',
      title: 'الإشعارات',
      icon: BellIcon,
      iconSolid: BellIconSolid,
      path: '/notifications',
      badge: 3, // This should come from your notification service
    },
    {
      id: 'my-activity',
      title: 'نشاطاتي',
      icon: ClockIcon,
      iconSolid: ClockIconSolid,
      path: '/my-activity',
    },
    {
      id: 'my-auctions',
      title: 'مزايداتي',
      icon: TagIcon,
      iconSolid: TagIconSolid,
      path: '/profile?tab=auctions',
    },
    {
      id: 'my-listings',
      title: 'منتجاتي',
      icon: ShoppingCartIcon,
      iconSolid: ShoppingCartIconSolid,
      path: '/profile?tab=listings',
    },
    {
      id: 'favorites',
      title: 'المفضلة',
      icon: HeartIcon,
      iconSolid: HeartIconSolid,
      path: '/favorites',
    },
    {
      id: 'market-options',
      title: 'خيارات السوق',
      icon: ClipboardDocumentListIcon,
      iconSolid: ClipboardDocumentListIconSolid,
      children: [
        {
          id: 'direct-selling',
          title: 'البيع المباشر',
          path: '/direct-selling',
          icon: ShoppingCartIcon,
        },
        {
          id: 'tenders',
          title: 'مناقصات',
          path: '/tenders',
          icon: DocumentTextIcon,
        },
        {
          id: 'auctions',
          title: 'مزايدات',
          path: '/auctions',
          icon: TagIcon,
        },
      ],
    },
    {
      id: 'market-analytics',
      title: 'تحليلات السوق',
      icon: ChartBarIcon,
      path: '/market-analysis',
    },
    {
      id: 'regions',
      title: 'المحافظات',
      icon: MapPinIcon,
      path: '/regions',
    },
    {
      id: 'services',
      title: 'الخدمات',
      icon: WrenchScrewdriverIcon,
      children: [
        {
          id: 'inspection',
          title: 'خدمات المعاينة',
          path: '/services/inspection',
        },
        {
          id: 'transportation',
          title: 'خدمات النقل',
          path: '/transport',
        },
        {
          id: 'guidance',
          title: 'الإرشاد الزراعي',
          path: '/services/guidance',
        },
      ],
    },
    {
      id: 'support',
      title: 'الدعم والمساعدة',
      icon: QuestionMarkCircleIcon,
      path: '/support',
    },
  ];

  const renderMenuItem = (section: MenuSection) => {
    const IconComponent = isActiveSection(section)
      ? section.iconSolid || section.icon
      : section.icon;
    const active = isActiveSection(section);
    const hasChildren = section.children && section.children.length > 0;
    const isExpanded = expandedSections.has(section.id);

    if (hasChildren) {
      return (
        <div key={section.id} className="space-y-1">
          <button
            onClick={() => toggleSection(section.id)}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-right transition-all duration-200 ${
              active
                ? 'bg-green-50 text-green-700 font-semibold'
                : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
            }`}
            style={{ direction: 'rtl' }}
          >
            <div className="flex items-center gap-3 flex-1">
              <IconComponent
                className={`w-5 h-5 flex-shrink-0 ${
                  active ? 'text-green-600' : 'text-gray-500'
                }`}
              />
              <span className="text-sm font-medium">{section.title}</span>
            </div>
            {isExpanded ? (
              <ChevronUpIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
            ) : (
              <ChevronDownIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
            )}
          </button>
          {isExpanded && (
            <div className="mr-8 space-y-1 transition-all duration-200">
              {section.children!.map((child) => {
                const ChildIcon = child.icon;
                const childActive = isActive(child.path);
                return (
                  <Link
                    key={child.id}
                    to={child.path}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-right transition-all duration-200 ${
                      childActive
                        ? 'bg-green-100 text-green-700 font-semibold'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                    style={{ direction: 'rtl' }}
                  >
                    {ChildIcon && (
                      <ChildIcon
                        className={`w-4 h-4 flex-shrink-0 ${
                          childActive ? 'text-green-600' : 'text-gray-400'
                        }`}
                      />
                    )}
                    <span className="text-sm">{child.title}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    return (
      <Link
        key={section.id}
        to={section.path || '#'}
        className={`relative flex items-center justify-between px-4 py-3 rounded-xl text-right transition-all duration-200 ${
          active
            ? 'bg-green-50 text-green-700 font-semibold'
            : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
        }`}
        style={{ direction: 'rtl' }}
      >
        <div className="flex items-center gap-3 flex-1">
          <IconComponent
            className={`w-5 h-5 flex-shrink-0 ${
              active ? 'text-green-600' : 'text-gray-500'
            }`}
          />
          <span className="text-sm font-medium">{section.title}</span>
        </div>
        {section.badge && section.badge > 0 && (
          <span className="flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-bold text-white bg-red-500 rounded-full">
            {section.badge > 99 ? '99+' : section.badge}
          </span>
        )}
      </Link>
    );
  };

  return (
    <div
      className={`bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden ${className}`}
      style={{ direction: 'rtl', fontFamily: 'Cairo, sans-serif' }}
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 px-6 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center shadow-sm">
            <ClipboardDocumentListIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900 text-base">القائمة</h3>
            <p className="text-xs text-gray-600">الوصول السريع</p>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <div className="p-4 space-y-1 max-h-[calc(100vh-250px)] overflow-y-auto">
        {menuSections.map(renderMenuItem)}
      </div>

      {/* Footer */}
      <div className="bg-gray-50 px-4 py-3 border-t border-gray-100">
        <div className="flex flex-col gap-2 text-xs text-gray-600">
          <span className="flex items-center gap-1">
            <svg
              className="w-4 h-4 text-green-600"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            منصة موثوقة
          </span>
          <div className="flex gap-3">
            <Link to="/privacy-policy" className="text-gray-500 hover:text-green-600">الخصوصية</Link>
            <Link to="/terms" className="text-gray-500 hover:text-green-600">الاستخدام</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

