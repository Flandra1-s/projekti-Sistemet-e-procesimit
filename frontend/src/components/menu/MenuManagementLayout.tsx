import { ReactNode } from 'react';

interface MenuManagementLayoutProps {
  title: string;
  subtitle: string;
  rightAction?: ReactNode;
  filtersSlot: ReactNode;
  resultsCount?: ReactNode;
  children: ReactNode;
  notification?: ReactNode;
}

export default function MenuManagementLayout({
  title,
  subtitle,
  rightAction,
  filtersSlot,
  resultsCount,
  children,
  notification,
}: MenuManagementLayoutProps) {
  return (
    <div className="w-full">
      <div className="max-w-7xl mx-auto">
        {/* Notification */}
        {notification}

        {/* Page Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{title}</h1>
              <p className="text-sm text-gray-600">{subtitle}</p>
            </div>
            {rightAction && <div className="whitespace-nowrap">{rightAction}</div>}
          </div>
        </div>

        {/* Filters Section */}
        {filtersSlot}

        {/* Results Count */}
        {resultsCount}

        {/* Menu Grid Section */}
        {children}
      </div>
    </div>
  );
}

