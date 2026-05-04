import { DashboardHeader, DashboardSidebar } from '@/components/dashboard';
import { cn, getLogoutUrl } from '@/utils';
import { signOut } from 'next-auth/react';
import { ReactNode, useState } from 'react';

interface DashboardLayoutProps {
  children: ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsedSidebar, setCollapsedSidebar] = useState(false);
  const [profileDropdown, setProfileDropdown] = useState(false);
  const [notificationDropdown, setNotificationDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleLogout = async () => {
    await signOut({ callbackUrl: getLogoutUrl() });
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-gray-100 p-4 transition-colors dark:bg-gray-950"
    >
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <DashboardSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        collapsedSidebar={collapsedSidebar}
        setCollapsedSidebar={setCollapsedSidebar}
      />

      <div
        className={cn(
          'transition-all duration-300',
          collapsedSidebar ? 'lg:mr-24' : 'lg:mr-76'
        )}
      >
        <DashboardHeader
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          setSidebarOpen={setSidebarOpen}
          notificationDropdown={notificationDropdown}
          setNotificationDropdown={setNotificationDropdown}
          profileDropdown={profileDropdown}
          setProfileDropdown={setProfileDropdown}
          onLogout={handleLogout}
        />

        <main className="mt-4 p-6">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;