import { useState, useEffect } from 'react'

const PRIMARY_NAV_LINKS = [
  { label: 'Contractors', href: 'https://factorydirectelectrical.com/contractors/' },
  { label: 'Distributors', href: 'https://factorydirectelectrical.com/distributors/' },
  { label: 'Products', href: 'https://factorydirectelectrical.com/shop/', active: true },
  { label: 'Services', href: 'https://factorydirectelectrical.com/how-it-works/#services' },
  { label: 'How it works', href: 'https://factorydirectelectrical.com/how-it-works/' },
  { label: 'About', href: 'https://factorydirectelectrical.com/?page_id=2494' },
]

const CATEGORY_LINKS = [
  { label: 'Electrical Junction Boxes', href: 'https://factorydirectelectrical.com/product-category/electrical-junction-boxes/' },
  { label: 'Electrical Box Covers', href: 'https://factorydirectelectrical.com/product-category/electrical-box-covers/' },
  { label: 'EMT Fittings', href: 'https://factorydirectelectrical.com/product-category/emt-fittings/' },
  { label: 'Rigid & IMC Conduit Fittings', href: 'https://factorydirectelectrical.com/product-category/rigid-imc-conduit-fittings/' },
  { label: 'Flex, AC & MC Cable Fittings', href: 'https://factorydirectelectrical.com/product-category/flex-ac-mc-cable-fittings/' },
  { label: 'Liquid Tight Conduit Fittings', href: 'https://factorydirectelectrical.com/product-category/liquid-tight-conduit-fittings/' },
  { label: 'Electrical Fasteners & Supports', href: 'https://factorydirectelectrical.com/product-category/electrical-fasteners-supports/' },
  { label: 'Strut Fittings & Accessories', href: 'https://factorydirectelectrical.com/product-category/strut-fittings-accessories/' },
  { label: 'Electrical Conduit Bodies', href: 'https://factorydirectelectrical.com/product-category/electrical-conduit-bodies/' },
  { label: 'Weatherproof Electrical Boxes & Covers', href: 'https://factorydirectelectrical.com/product-category/weatherproof-electrical-boxes-covers/' },
  { label: 'Metal Junction Pull Boxes', href: 'https://factorydirectelectrical.com/product-category/metal-junction-pull-boxes/' },
  { label: 'Cast Device Boxes, Covers & Fittings', href: 'https://factorydirectelectrical.com/product-category/cast-device-boxes-covers-fittings/' },
  { label: 'Electrical Installation Accessories', href: 'https://factorydirectelectrical.com/product-category/electrical-installation-accessories/' },
  { label: 'Prefab Products', href: 'https://factorydirectelectrical.com/shop/prefab-products/' },
]

function TruckIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10 17h4V5H2v12h3" />
      <path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5v8h1" />
      <circle cx="7.5" cy="17.5" r="2.5" />
      <circle cx="17.5" cy="17.5" r="2.5" />
    </svg>
  )
}

function BagIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
      <path d="M3 6h18" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  )
}

function UserIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  )
}

function HeartIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  )
}

function MenuIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  )
}

function CloseIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

function ListUlIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 512 512" fill="currentColor" aria-hidden="true">
      <path d="M48 48a48 48 0 1 0 48 48 48 48 0 0 0-48-48zm0 160a48 48 0 1 0 48 48 48 48 0 0 0-48-48zm0 160a48 48 0 1 0 48 48 48 48 0 0 0-48-48zm448 16H176a16 16 0 0 0-16 16v32a16 16 0 0 0 16 16h320a16 16 0 0 0 16-16v-32a16 16 0 0 0-16-16zm0-320H176a16 16 0 0 0-16 16v32a16 16 0 0 0 16 16h320a16 16 0 0 0 16-16V80a16 16 0 0 0-16-16zm0 160H176a16 16 0 0 0-16 16v32a16 16 0 0 0 16 16h320a16 16 0 0 0 16-16v-32a16 16 0 0 0-16-16z" />
    </svg>
  )
}

export function Header({ cartCount = 0 }: { cartCount?: number }) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [departmentsOpen, setDepartmentsOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false)
        setDepartmentsOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="w-full bg-white">
      {/* Top Utility Bar (Desktop >= 1024px) */}
      <div className="hidden lg:block border-b border-[#ddd] bg-white">
        <div className="max-w-[1200px] mx-auto px-[15px] flex items-center justify-between text-[13px] text-[#333e48]">
          <div>
            <a
              href="#"
              title="Welcome to Factory Direct Electrical Store"
              className="inline-block py-[7.5px] text-[#333e48] hover:text-[#F5913B] transition-colors"
            >
              Welcome to Factory Direct Electrical Store
            </a>
          </div>

          <ul className="flex items-center list-none m-0 p-0">
            <li className="flex items-center">
              <a
                href="https://factorydirectelectrical.com/my-account/orders/"
                title="Track Your Order"
                className="inline-flex items-center gap-[6px] py-[7.5px] text-[#333e48] hover:text-[#F5913B] transition-colors"
              >
                <TruckIcon className="w-4 h-4 text-[#555]" />
                <span>Track Your Order</span>
              </a>
            </li>
            <li className="flex items-center before:content-['|'] before:text-[#ddd] before:mx-[14px]">
              <a
                href="https://factorydirectelectrical.com/shop/"
                title="Shop"
                className="inline-flex items-center gap-[6px] py-[7.5px] text-[#333e48] hover:text-[#F5913B] transition-colors"
              >
                <BagIcon className="w-3.5 h-3.5 text-[#555]" />
                <span>Shop</span>
              </a>
            </li>
            <li className="flex items-center before:content-['|'] before:text-[#ddd] before:mx-[14px]">
              <a
                href="https://factorydirectelectrical.com/my-account/"
                title="My Account"
                className="inline-flex items-center gap-[6px] py-[7.5px] text-[#333e48] hover:text-[#F5913B] transition-colors"
              >
                <UserIcon className="w-3.5 h-3.5 text-[#555]" />
                <span>My Account</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Main Header */}
      <header
        id="masthead"
        className="w-full bg-white border-b border-[#ddd] shadow-[0_4px_5.88px_0.12px_rgba(0,0,0,0.12)]"
      >
        {/* Mobile & Tablet Handheld Header (< 1024px) */}
        <div className="lg:hidden px-[15px] py-[6px] flex items-center justify-between min-h-[82px]">
          {/* Left: Hamburger (and left-aligned logo on md/tablet) */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Open Menu"
              onClick={() => setDrawerOpen(true)}
              className="p-2 -ml-2 text-[#333e48] hover:text-[#F5913B] transition-colors cursor-pointer bg-transparent border-0"
            >
              <MenuIcon className="w-[22px] h-[22px]" />
            </button>

            <a
              href="https://factorydirectelectrical.com/"
              className="hidden md:inline-block shrink-0"
            >
              <img
                src={`${import.meta.env.BASE_URL}images/fde-logo.webp`}
                alt="Factory Direct Electrical"
                width={257}
                height={198}
                className="w-[100px] h-auto block"
              />
            </a>
          </div>

          {/* Center: Logo on mobile (< 768px) */}
          <a
            href="https://factorydirectelectrical.com/"
            className="md:hidden inline-block shrink-0"
          >
            <img
              src={`${import.meta.env.BASE_URL}images/fde-logo.webp`}
              alt="Factory Direct Electrical"
              width={257}
              height={198}
              className="w-[96px] h-auto block"
            />
          </a>

          {/* Right: My Account & Cart (Search removed) */}
          <div className="flex items-center gap-[22px] text-[#333e48]">
            <a
              href="https://factorydirectelectrical.com/my-account/"
              title="My Account"
              aria-label="My Account"
              className="text-[#333e48] hover:text-[#F5913B] transition-colors"
            >
              <UserIcon className="w-[22px] h-[22px]" />
            </a>

            <a
              href="https://factorydirectelectrical.com/cart/"
              title="View your shopping cart"
              aria-label="Cart"
              className="relative inline-flex items-center text-[#333e48] hover:text-[#F5913B] transition-colors"
            >
              <BagIcon className="w-[22px] h-[22px]" />
              <span className="absolute -top-[6px] -right-[8px] w-[18px] h-[18px] rounded-full bg-[#ED903B] text-white text-[11px] font-bold leading-[18px] text-center shadow-[0_3px_10px_rgba(237,144,59,0.5)]">
                {cartCount}
              </span>
            </a>
          </div>
        </div>

        {/* Desktop Header (>= 1024px) */}
        <div className="hidden lg:block max-w-[1200px] mx-auto px-[15px]">
          {/* Masthead Row */}
          <div className="py-[14px] xl:py-[18px] flex items-center justify-between">
            {/* Logo + Drawer Toggle */}
            <div className="w-[240px] xl:w-[270px] pr-[20px] flex items-center justify-between shrink-0">
              <a
                href="https://factorydirectelectrical.com/"
                className="inline-block shrink-0"
              >
                <img
                  src={`${import.meta.env.BASE_URL}images/fde-logo.webp`}
                  alt="Factory Direct Electrical"
                  width={257}
                  height={198}
                  className="w-[130px] xl:w-[150px] h-auto block"
                />
              </a>

              <button
                type="button"
                aria-label="Open Categories Menu"
                onClick={() => setDrawerOpen(true)}
                className="p-1.5 text-[#333e48] hover:text-[#F5913B] transition-colors cursor-pointer bg-transparent border-0"
              >
                <MenuIcon className="w-[22px] h-[22px]" />
              </button>
            </div>

            {/* Header Right Icons */}
            <div className="flex items-center justify-end gap-[30px] xl:gap-[38px] text-[#333e48]">
              <a
                href="https://factorydirectelectrical.com/my-account/wishlist/"
                title="Wishlist"
                aria-label="Wishlist"
                className="text-[#333e48] hover:text-[#F5913B] transition-colors"
              >
                <HeartIcon className="w-[22px] h-[22px]" />
              </a>

              <a
                href="https://factorydirectelectrical.com/my-account/"
                title="My Account"
                aria-label="My Account"
                className="text-[#333e48] hover:text-[#F5913B] transition-colors"
              >
                <UserIcon className="w-[22px] h-[22px]" />
              </a>

              <a
                href="https://factorydirectelectrical.com/cart/"
                title="Cart"
                aria-label="Cart"
                className="relative inline-flex items-center text-[#333e48] hover:text-[#F5913B] transition-colors"
              >
                <BagIcon className="w-[22px] h-[22px]" />
                <span className="absolute -top-[5px] -right-[10px] w-[20px] h-[20px] rounded-full bg-[#ED903B] text-white text-[12px] font-bold leading-[20px] text-center shadow-[0_5px_15px_rgba(237,144,59,0.5)]">
                  {cartCount}
                </span>
              </a>
            </div>
          </div>

          {/* Improved Single-Row Navigation Bar */}
          <div className="flex items-center gap-[20px] xl:gap-[28px]">
            {/* All Departments Dropdown Trigger */}
            <div className="relative w-[220px] xl:w-[270px] shrink-0">
              <button
                type="button"
                onClick={() => setDepartmentsOpen((prev) => !prev)}
                className="w-full h-[50px] bg-[#F5913B] hover:bg-[#e4812b] text-white font-bold text-[14px] px-[20px] rounded-t-[7px] flex items-center gap-[9px] transition-colors cursor-pointer border-0"
              >
                <ListUlIcon className="w-[14px] h-[14px] shrink-0" />
                <span>All Departments</span>
              </button>

              {departmentsOpen && (
                <div className="absolute left-0 top-full w-full bg-white border border-[#ddd] border-t-0 rounded-b-[7px] shadow-lg z-40 py-1">
                  <ul className="list-none m-0 p-0 divide-y divide-[#f0f0f0]">
                    {CATEGORY_LINKS.map((cat) => (
                      <li key={cat.label}>
                        <a
                          href={cat.href}
                          className="block px-4 py-2 text-[13px] text-[#333e48] hover:bg-[#fff6ee] hover:text-[#F5913B] transition-colors"
                        >
                          {cat.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Primary Nav + Right-Aligned Free Shipping Note */}
            <nav
              className="flex-1 flex items-center justify-between gap-4 min-w-0"
              aria-label="Primary Navigation"
            >
              <ul className="flex items-center list-none m-0 p-0 gap-x-[16px] xl:gap-x-[24px]">
                {PRIMARY_NAV_LINKS.map((item) => (
                  <li key={item.label} className="shrink-0">
                    <a
                      href={item.href}
                      title={item.label}
                      className={`font-bold uppercase text-[12px] xl:text-[13.5px] tracking-[0.4px] whitespace-nowrap transition-colors ${
                        item.active
                          ? 'text-[#F5913B]'
                          : 'text-[#333e48] hover:text-[#F5913B]'
                      }`}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>

              <a
                href="#"
                title="Free shipping on orders $5000+ *"
                className="font-bold uppercase text-[11.5px] xl:text-[13px] tracking-[0.3px] text-[#333e48] hover:text-[#F5913B] whitespace-nowrap shrink-0 transition-colors"
              >
                Free shipping on orders $5000+ *
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* Off-Canvas Left Drawer (Matches Mobile/Handheld Drawer) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 transition-opacity"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Panel */}
          <aside
            className="relative w-[280px] max-w-[85vw] h-full bg-white shadow-2xl overflow-y-auto z-10 flex flex-col"
            aria-label="Categories Navigation"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#eee]">
              <span className="font-['Montserrat'] font-semibold text-[14px] text-[#333e48]">
                Categories
              </span>
              <button
                type="button"
                aria-label="Close Menu"
                onClick={() => setDrawerOpen(false)}
                className="p-1 text-[#333e48] hover:text-[#F5913B] cursor-pointer bg-transparent border-0"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            <ul className="list-none m-0 p-0 divide-y divide-[#eee]">
              {CATEGORY_LINKS.map((cat, idx) => (
                <li key={cat.label}>
                  <a
                    href={cat.href}
                    className={`block px-4 py-3 text-[14px] text-[#333e48] hover:bg-[#f5f5f5] hover:text-[#F5913B] transition-colors ${
                      idx === 0 ? 'bg-[#f5f5f5]' : 'bg-white'
                    }`}
                  >
                    {cat.label}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      )}
    </div>
  )
}
