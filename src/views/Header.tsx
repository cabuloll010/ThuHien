import { LogOut, Menu, ShoppingBag, User as UserIcon, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthSession } from '../models/types';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  cartCount: number;
  ordersCount: number;
  currentUser: AuthSession | null;
  onOpenCart: () => void;
  onLogout: () => void;
}

interface NavItem {
  to: string;
  label: string;
  badge?: number;
}

function getNavItems(currentUser: AuthSession | null, ordersCount: number): NavItem[] {
  if (!currentUser) {
    return [];
  }
  if (currentUser.role === 'admin') {
    return [
      { to: '/admin/dashboard', label: 'Tổng quan' },
      { to: '/admin/users', label: 'Quản lý người dùng' },
      { to: '/admin/items', label: 'Kho sách' },
      { to: '/admin/orders', label: 'Đơn hàng' },
    ];
  }
  if (currentUser.role === 'user') {
    return [
      { to: '/staff/dashboard', label: 'Bàn làm việc' },
      { to: '/staff/items', label: 'Quản lý sách' },
      { to: '/staff/orders', label: 'Xử lý đơn hàng' },
      { to: '/profile', label: 'Hồ sơ' },
    ];
  }
  return [
    { to: '/products', label: 'Khám phá' },
    { to: '/my-orders', label: 'Đơn hàng của tôi', badge: ordersCount },
    { to: '/profile', label: 'Hồ sơ' },
  ];
}

export function Header({
  cartCount,
  ordersCount,
  currentUser,
  onOpenCart,
  onLogout,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navItems = getNavItems(currentUser, ordersCount);

  const isPathActive = (to: string): boolean => {
    if (to === '/products' && location.pathname === '/') return true;
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  const handleLogoutClick = () => {
    setMobileMenuOpen(false);
    onLogout();
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6DFD3]/90 bg-[#FAF8F5]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:gap-6">
        {/* Zone 1: Brand SVG Logo + Wordmark */}
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="font-editorial inline-flex shrink-0 items-center gap-2.5 text-2xl font-bold tracking-tight whitespace-nowrap text-[#1E293B] transition-colors hover:text-[#B45309] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B45309]"
        >
          <BrandLogo className="h-7 w-7 shrink-0" />
          <span>Thư Hiên</span>
        </Link>

        {/* Zone 2: Dynamic RBAC Navigation */}
        {navItems.length > 0 && (
          <nav className="hidden items-center gap-5 md:flex lg:gap-6" aria-label="Điều hướng chính">
            {navItems.map((item) => {
              const active = isPathActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative shrink-0 py-1.5 text-sm font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B45309] ${
                    active ? 'text-[#B45309]' : 'text-[#475569] hover:text-[#1E293B]'
                  }`}
                >
                  <span>{item.label}</span>
                  {typeof item.badge === 'number' && (
                    <span className="tabular-nums"> ({item.badge})</span>
                  )}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#B45309]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        )}

        {/* Zone 3: Auth Actions & Cart */}
        <div className="flex shrink-0 items-center gap-2">
          {currentUser ? (
            <div className="hidden items-center gap-2 md:flex">
              <button
                type="button"
                onClick={handleLogoutClick}
                title="Đăng xuất"
                className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E6DFD3] px-3 text-xs font-medium whitespace-nowrap text-[#475569] transition-colors hover:bg-[#F3EFE8] hover:text-[#1E293B]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Đăng xuất</span>
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/login"
                className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border px-3.5 text-sm font-medium whitespace-nowrap transition-colors ${
                  location.pathname === '/login'
                    ? 'border-[#B45309] bg-[#F3EFE8] text-[#B45309]'
                    : 'border-[#E6DFD3] text-[#1E293B] hover:bg-[#F3EFE8]'
                }`}
              >
                <UserIcon className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                <span>Đăng nhập</span>
              </Link>
              <Link
                to="/register"
                className={`inline-flex h-10 shrink-0 items-center rounded-lg px-3.5 text-sm font-medium whitespace-nowrap transition-colors ${
                  location.pathname === '/register'
                    ? 'bg-[#92400E] text-[#FAF8F5]'
                    : 'bg-[#B45309] text-[#FAF8F5] hover:bg-[#92400E]'
                }`}
              >
                <span>Đăng ký</span>
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[#1E293B] hover:bg-[#F3EFE8] md:hidden"
            aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-[#1E293B] px-3.5 py-2 text-sm font-medium whitespace-nowrap text-[#FAF8F5] transition-colors duration-150 hover:bg-[#B45309] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B45309] sm:px-4"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Giỏ hàng</span>
            <span className="tabular-nums font-semibold">({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          className="border-t border-[#E6DFD3] bg-[#FAF8F5]/95 px-4 py-3 backdrop-blur-md md:hidden"
          aria-label="Điều hướng di động"
        >
          <div className="flex flex-col gap-1">
            {currentUser ? (
              <>
                {navItems.map((item) => {
                  const active = isPathActive(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex min-h-[44px] w-full items-center justify-between rounded-lg px-3 text-sm font-medium transition-colors ${
                        active
                          ? 'bg-[#F3EFE8] text-[#B45309]'
                          : 'text-[#475569] hover:bg-[#F3EFE8]/70 hover:text-[#1E293B]'
                      }`}
                    >
                      <span>{item.label}</span>
                      {typeof item.badge === 'number' && (
                        <span className="tabular-nums text-xs text-[#64748B]">{item.badge}</span>
                      )}
                    </Link>
                  );
                })}
                <div className="mt-2 border-t border-[#E6DFD3] pt-2">
                  <button
                    type="button"
                    onClick={handleLogoutClick}
                    className="flex min-h-[44px] w-full cursor-pointer items-center gap-2 rounded-lg px-3 text-left text-sm font-semibold text-[#B45309] hover:bg-[#F3EFE8]"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Đăng xuất ({currentUser.fullName})</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] w-full items-center gap-2 rounded-lg px-3 text-sm font-medium text-[#1E293B] hover:bg-[#F3EFE8]"
                >
                  <UserIcon className="h-4 w-4 text-[#B45309]" aria-hidden="true" />
                  <span>Đăng nhập</span>
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-[44px] w-full items-center gap-2 rounded-lg px-3 text-sm font-semibold text-[#B45309] hover:bg-[#F3EFE8]"
                >
                  <span>Đăng ký</span>
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
