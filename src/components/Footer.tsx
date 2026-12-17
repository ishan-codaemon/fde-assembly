import { useState, type FormEvent } from 'react'

const FEATURED_CATEGORIES = [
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
  { label: 'Prefab Products', href: 'https://factorydirectelectrical.com/shop/prefab-products/', highlight: true },
]

const FEATURED_LINKS = [
  { label: 'About', href: 'https://factorydirectelectrical.com/?page_id=2494' },
  { label: 'Contact Us', href: 'https://factorydirectelectrical.com/contact-us/' },
  { label: 'FAQ', href: 'https://factorydirectelectrical.com/faq/' },
  { label: 'Privacy Policy', href: 'https://factorydirectelectrical.com/privacy-policy/' },
  { label: 'Refund and Returns Policy', href: 'https://factorydirectelectrical.com/refund_returns/' },
  { label: 'How it works', href: 'https://factorydirectelectrical.com/how-it-works/' },
  { label: 'Shop', href: 'https://factorydirectelectrical.com/shop/' },
]

const QUICK_LINKS = [
  { label: 'My Account', href: 'https://factorydirectelectrical.com/my-account/' },
  { label: 'Track your Order', href: 'https://factorydirectelectrical.com/my-account/orders/' },
  { label: 'Terms and Conditions', href: 'https://factorydirectelectrical.com/terms-and-conditions/' },
]

function PaperPlaneIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </svg>
  )
}

function SupportHeadsetIcon({ className = 'w-14 h-14' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z" />
      <path d="M21 16v2a4 4 0 0 1-4 4h-5" />
    </svg>
  )
}

export function Footer() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
    setEmail('')
  }

  return (
    <footer id="colophon" className="w-full">
      {/* Handheld / Mobile Footer (< 1024px) */}
      <div className="lg:hidden">
        <div className="w-full h-[44px] bg-[#f2f2f2]" />
        <div className="w-full bg-[#333e48] px-[15px] py-[28px] flex flex-col items-center text-center">
          <div className="mb-[14px]">
            <img
              src={`${import.meta.env.BASE_URL}images/fde-logo.webp`}
              alt="Factory Direct Electrical"
              width={257}
              height={198}
              className="w-[180px] h-auto block mx-auto"
            />
          </div>
          <span className="block text-[13px] font-normal text-white leading-[1.43]">
            Questions? Give us a call
          </span>
          <a
            href="tel:405-814-4900"
            className="mt-0.5 text-[20px] font-normal text-white hover:text-[#F5913B] leading-[1.43] transition-colors"
          >
            405-814-4900
          </a>
        </div>
      </div>

      {/* Desktop Footer (>= 1024px) */}
      <div className="hidden lg:block">
        {/* Newsletter Bar */}
        <div className="w-full bg-[#F5913B] py-[12px]">
          <div className="max-w-[1200px] mx-auto px-[15px] flex items-center justify-between gap-4">
            <div className="flex items-center">
              <h5 className="font-['Montserrat'] font-semibold text-[20px] leading-[1.5] text-white m-0 flex items-center gap-[15px]">
                <PaperPlaneIcon className="w-[24px] h-[24px] text-white shrink-0" />
                <span>Sign up to Newsletter</span>
              </h5>
            </div>

            <div className="w-[470px]">
              <form onSubmit={handleSubmit} className="flex w-full">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    if (subscribed) setSubscribed(false)
                  }}
                  placeholder="Enter your email address"
                  required
                  className="flex-1 h-[41px] bg-white text-[#333e48] placeholder:text-[#666] text-[14px] px-[28px] rounded-l-[22px] border-0 outline-none"
                />
                <button
                  type="submit"
                  className="h-[41px] bg-[#333e48] hover:bg-black text-white text-[14px] font-normal px-[30px] rounded-r-[22px] border-0 cursor-pointer transition-colors shrink-0"
                >
                  {subscribed ? 'Sent' : 'SignUp'}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Main Footer Widgets Area */}
        <div className="w-full bg-[#f8f8f8] pt-[60px] pb-[62px]">
          <div className="max-w-[1200px] mx-auto px-[15px] grid grid-cols-12 gap-8">
            {/* Left Contact Column */}
            <div className="col-span-5">
              <div className="mb-[22px]">
                <img
                  src={`${import.meta.env.BASE_URL}images/fde-logo.webp`}
                  alt="Factory Direct Electrical"
                  width={257}
                  height={198}
                  className="w-[160px] h-auto block"
                />
              </div>

              <div className="flex items-center gap-[20px] mb-[28px]">
                <span className="text-[#F5913B] shrink-0">
                  <SupportHeadsetIcon className="w-[62px] h-[62px]" />
                </span>
                <div>
                  <span className="block font-light text-[13px] leading-[1.43] text-[#333e48]">
                    Questions? Give us a call
                  </span>
                  <span className="block text-[22px] leading-[1.43] text-[#333e48]">
                    <a
                      href="tel:405-814-4900"
                      className="text-[#333e48] hover:text-[#F5913B] transition-colors"
                    >
                      405-814-4900
                    </a>
                  </span>
                </div>
              </div>

              <div className="text-[14px] text-[#333e48]">
                <strong className="block font-bold mb-1">Contact Info</strong>
                <address className="not-italic leading-[1.714]">
                  <div>5200 SW 36th, Suite 400</div>
                  <div className="mb-3">Oklahoma City, OK  73179</div>
                  <div>405-814-4900</div>
                </address>
              </div>
            </div>

            {/* Right 3 Menu Columns */}
            <div className="col-span-7 grid grid-cols-3 gap-8">
              {/* Featured Categories */}
              <div>
                <h4 className="font-['Montserrat'] font-semibold text-[16px] leading-[1.125] text-[#333e48] mb-[25px]">
                  Featured Categories
                </h4>
                <ul className="list-none m-0 p-0 space-y-[6px]">
                  {FEATURED_CATEGORIES.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        className={`text-[14px] transition-colors ${
                          item.highlight
                            ? 'text-[#e45f0a] hover:underline font-normal'
                            : 'text-[#333e48] hover:text-[#F5913B]'
                        }`}
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Featured Links */}
              <div className="pl-[9px]">
                <h4 className="font-['Montserrat'] font-semibold text-[16px] leading-[1.125] text-[#333e48] mb-[25px]">
                  Featured Links
                </h4>
                <ul className="list-none m-0 p-0 space-y-[6px]">
                  {FEATURED_LINKS.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        className="text-[14px] text-[#333e48] hover:text-[#F5913B] transition-colors"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Quick Link */}
              <div>
                <h4 className="font-['Montserrat'] font-semibold text-[16px] leading-[1.125] text-[#333e48] mb-[25px]">
                  Quick Link
                </h4>
                <ul className="list-none m-0 p-0 space-y-[6px]">
                  {QUICK_LINKS.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        className="text-[14px] text-[#333e48] hover:text-[#F5913B] transition-colors"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="w-full bg-[#eaeaea] py-[4px] min-h-[45px] flex items-center">
          <div className="max-w-[1200px] mx-auto px-[15px] w-full flex items-center justify-between gap-2 text-[14px] text-[#333e48]">
            <div>
              ©{' '}
              <a
                href="https://factorydirectelectrical.com/"
                className="font-bold text-[#333e48] hover:text-[#F5913B] transition-colors"
              >
                FDEP
              </a>{' '}
              - All Rights Reserved
              <span className="ml-[30px] font-semibold">
                *Select products do not qualify for free freight.
              </span>
            </div>

            <div className="shrink-0">
              <img
                src={`${import.meta.env.BASE_URL}images/alowed-cards.webp`}
                alt="Accepted payment methods"
                width={324}
                height={38}
                className="w-[324px] h-[38px] object-contain block"
              />
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
