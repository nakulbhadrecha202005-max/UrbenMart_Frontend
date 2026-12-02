"use client";

/**
 * EcommerceNavbar
 * -----------------------------------------------------------------------
 * Drop-in navbar + offers marquee for a Next.js (App Router or Pages Router)
 * e-commerce project.
 *
 * SETUP (one-time, minimal changes to your project):
 * 1) Tailwind CDN — add this once to your root layout/_document <head>:
 *      <script src="https://cdn.tailwindcss.com"></script>
 * 2) Google Material Icons — add this once to the same <head>:
 *      <link rel="stylesheet"
 *            href="https://fonts.googleapis.com/icon?family=Material+Icons" />
 *    (This component also injects it automatically at runtime as a fallback,
 *    so it works even if you forget step 2.)
 * 3) Import and render at the top of your layout, above {children}:
 *      import EcommerceNavbar from './EcommerceNavbar';
 *      <EcommerceNavbar />
 * 4) Because the bottom Quick Links bar is fixed on mobile, add a little
 *    bottom clearance to your page content so it isn't hidden behind it:
 *      <main className="pb-16 md:pb-0">{children}</main>
 * 5) Swap the placeholder href="#" props for next/link + real routes
 *    wherever you wire up navigation — nothing else needs to change.
 *
 * Palette (used nowhere else in your app unless you choose to):
 *   navy  #3a405a   ice-blue #aec5eb   peach #f2b79f
 *   green #8cba80   brown    #6d3d14
 * -----------------------------------------------------------------------
 */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { checkAuth } from "../../API/page";
import { useRouter, usePathname } from "next/navigation";
import axios from "axios";
const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Admin", href: "/Admin" },
  //   { label: "Deals", href: "#" },
  //   { label: "New Arrivals", href: "#" },
];

const OFFERS = [
  "Enjoy fast delivery and a smooth shopping experience on every order",
  "Discover great deals, fresh arrivals, and exclusive offers every day",
  "Shop with confidence — quality products and reliable support whenever you need it",
];

const MORE_LINKS = [
  {
    label: "Category Management",
    href: "/Admin/Category_Management",
    icon: "category",
  },
  {
    label: "Track Order",
    href: "/Track_Order",
    icon: "local_shipping",
  },
  {
    label: "Help Center",
    href: "/Components/HelpCenter",
    icon: "help_outline",
  },
  //   { label: "Sell on Store", href: "/", icon: "storefront" },
  //   { label: "Settings", href: "/", icon: "settings" },
  { label: "Signup", href: "/User_Profile/Login", icon: "person" },
];
export default function EcommerceNavbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [desktopMoreOpen, setDesktopMoreOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const desktopMoreRef = useRef(null);
  const mobileMoreRef = useRef(null);

  // Auth state for conditional nav items
  const { data: authData } = useQuery({
    queryKey: ["checkAuth"],
    queryFn: checkAuth,
    retry: false,
  });
  const isLoggedIn = !!authData?.user;

  console.log("Auth Data : ", authData?.user?.role);

  const handleLogout = async () => {
    try {
      const response = await axios.post(
        "https://urbenmart-backend.onrender.com/logout",
        {},
        { withCredentials: true },
      );

      if (response.data.success) {
        router.push("/User_Profile/Login");
        router.refresh();
      }
    } catch (error) {
      console.log("Logout Error:", error);
      if (error.response.status === 401) {
        router.push("/User_Profile/Login");
      }
    }
  };

  // useEffect(() => {
  //     handleLogout();
  // }, []);

  // Fallback: make sure Material Icons font is present even if the host
  // app forgot to add the <link> tag in its own <head>.
  useEffect(() => {
    if (!document.getElementById("gm-icons-link")) {
      const link = document.createElement("link");
      link.id = "gm-icons-link";
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/icon?family=Material+Icons";
      document.head.appendChild(link);
    }
  }, []);

  // Close either dropdown when clicking outside of it.
  useEffect(() => {
    function onClickOutside(e) {
      if (
        desktopMoreRef.current &&
        !desktopMoreRef.current.contains(e.target)
      ) {
        setDesktopMoreOpen(false);
      }
      if (mobileMoreRef.current && !mobileMoreRef.current.contains(e.target)) {
        setMobileMoreOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  return (
    <>
      <style>{`
        .en-root {
          --navy: #3a405a;
          --blue: #aec5eb;
          --peach: #f2b79f;
          --green: #8cba80;
          --brown: #6d3d14;
        }
        .en-header { background: #ffffff; border-bottom: 1px solid rgba(174,197,235,0.5); }
        .en-logo-mark { color: var(--navy); }
        .en-logo-text { color: var(--navy); }
        .en-logo-dot { color: var(--peach); }
        .en-link { color: var(--navy); transition: color .15s ease; }
        .en-link:hover { color: var(--brown); }
        .en-search { background: rgba(174,197,235,0.12); border: 1px solid var(--blue); }
        .en-search input { color: var(--navy); }
        .en-search input::placeholder { color: rgba(58,64,90,0.45); }
        .en-search:focus-within { box-shadow: 0 0 0 2px var(--green); border-color: transparent; }
        .en-search-icon { color: rgba(58,64,90,0.5); }
        .en-icon-btn { color: var(--navy); transition: background-color .15s ease; }
        .en-icon-btn:hover { background: rgba(174,197,235,0.2); }
        .en-badge { background: var(--peach); color: var(--brown); }
        .en-more-btn { color: var(--navy); transition: background-color .15s ease; }
        .en-more-btn:hover { background: rgba(174,197,235,0.2); }
        .en-dropdown { background: #ffffff; border: 1px solid rgba(174,197,235,0.5); }
        .en-dropdown-item { color: var(--navy); transition: background-color .15s ease; }
        .en-dropdown-item:hover { background: rgba(174,197,235,0.15); }
        .en-dropdown-icon { color: var(--brown); }
        .en-marquee-wrap { background: rgba(140,186,128,0.12); border-bottom: 1px solid rgba(140,186,128,0.35); }
        .en-marquee-item { color: var(--navy); }
        .en-marquee-icon { color: var(--green); }
        .en-bottombar { background: #ffffff; border-top: 1px solid rgba(174,197,235,0.5); }
        .en-quicklink { color: rgba(58,64,90,0.7); }
        .en-quicklink.active { color: var(--brown); }
        .en-divider { border-top: 1px solid rgba(174,197,235,0.4); }

        @keyframes en-marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        .en-marquee-track {
          animation: en-marquee 24s linear infinite;
        }
        .en-marquee-wrap:hover .en-marquee-track {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .en-marquee-track { animation: none; }
        }
      `}</style>

      <div className="en-root">
        {/* ---------- Top navbar (desktop + mobile) ---------- */}
        <header className="en-header sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center h-16 gap-4">
              {/* Logo */}
              <Link href="/" className="flex items-center gap-2 shrink-0">
                <span className="material-icons en-logo-mark text-3xl">
                  storefront
                </span>
                <span className="en-logo-text text-xl font-bold tracking-tight">
                  UrbanMart<span className="en-logo-dot">.</span>
                </span>
              </Link>

              {/* Desktop nav links */}
              <nav className="hidden md:flex items-center gap-6 ml-4">
                {["admin", "super_admin"].includes(authData?.user?.role) ? (
                  // ADMIN AND SUPER ADMIN
                  <>
                    <Link href="/Admin" className="en-link text-sm font-medium">
                      Admin
                    </Link>

                    <Link
                      href="/Admin/Category_Management"
                      className="en-link text-sm font-medium"
                    >
                      Category Management
                    </Link>

                    <Link
                      href="/Admin/Product_management"
                      className="en-link text-sm font-medium"
                    >
                      Product Management
                    </Link>

                    <Link
                      href="/Admin/Manage_Users_all"
                      className="en-link text-sm font-medium"
                    >
                      Manage Users
                    </Link>
                  </>
                ) : (
                  // GENERAL USER
                  <>
                    <Link href="/" className="en-link text-sm font-medium">
                      Home
                    </Link>

                    {isLoggedIn && (
                      <Link
                        href="/My_Orders"
                        className="en-link text-sm font-medium"
                      >
                        My Orders
                      </Link>
                    )}

                    <Link
                      href="/Components/HelpCenter"
                      className="en-link text-sm font-medium"
                    >
                      Help Center
                    </Link>

                    {!isLoggedIn && (
                      <Link
                        href="/User_Profile/Login"
                        className="en-link text-sm font-medium"
                      >
                        Signup
                      </Link>
                    )}
                  </>
                )}
                {/* {isLoggedIn && (
                  <Link
                    href="/User_Profile"
                    className="en-link text-sm font-medium"
                  >
                    Profile
                  </Link>
                )} */}
              </nav>

              {/* Desktop search
              <div className="hidden md:flex flex-1 max-w-md mx-auto">
                <div className="en-search relative w-full rounded-full">
                  <span className="material-icons en-search-icon absolute left-3 top-1/2 -translate-y-1/2 text-lg">
                    search
                  </span>
                  <input
                    type="text"
                    placeholder="Search products, brands..."
                    className="w-full bg-transparent rounded-full pl-10 pr-4 py-2 text-sm outline-none"
                  />
                </div>
              </div> */}

              {/* Desktop icons + More */}
              <div className="hidden md:flex items-center max-w-md ml-auto gap-1 shrink-0">
                {["admin", "super_admin"].includes(authData?.user?.role) ? (
                  // ADMIN AND SUPER ADMIN
                  <>
                    <IconLink
                      icon="person"
                      href="/User_Profile"
                      label="Profile"
                    />
                  </>
                ) : (
                  // GENERAL USER
                  <>
                    <IconLink
                      icon="favorite_border"
                      href="/Wishlist"
                      label="Wishlist"
                      // badge={3}
                    />

                    <IconLink
                      icon="shopping_cart"
                      href="/Add__to_Cart"
                      label="Cart"
                      // badge={2}
                    />

                    <IconLink
                      icon="person"
                      href={
                        isLoggedIn ? "/User_Profile" : "/User_Profile/Login"
                      }
                      label="Profile"
                    />
                  </>
                )}

                <div className="relative" ref={desktopMoreRef}>
                  <button
                    onMouseEnter={() => setDesktopMoreOpen((o) => !o)}
                    className="en-more-btn flex items-center gap-1 pl-3 pr-2 py-2 rounded-lg"
                  >
                    <span className="text-sm font-medium">More</span>
                    <span
                      className="material-icons text-lg transition-transform"
                      style={{
                        transform: desktopMoreOpen ? "rotate(180deg)" : "none",
                      }}
                    >
                      expand_more
                    </span>
                  </button>
                  {desktopMoreOpen && (
                    <div
                      onMouseLeave={() => setDesktopMoreOpen((o) => false)}
                      className="en-dropdown absolute right-0 mt-2 w-56 rounded-xl shadow-lg py-2 overflow-hidden"
                    >
                      {/* morelinks */}
                      {["admin", "super_admin"].includes(
                        authData?.user?.role,
                      ) ? (
                        // Admin and Super Admin navigation
                        <Link
                          href="/Admin"
                          onClick={() => setMobileMoreOpen(false)}
                          className="en-dropdown-item flex items-center gap-3 px-4 py-2.5 text-sm"
                        >
                          <span className="material-icons en-dropdown-icon text-[18px]">
                            admin_panel_settings
                          </span>
                          Admin
                        </Link>
                      ) : (
                        // Normal User navigation
                        NAV_LINKS.filter((item) => item.href !== "/Admin").map(
                          (item) => (
                            <Link
                              key={item.label}
                              href={item.href}
                              onClick={() => setMobileMoreOpen(false)}
                              className="en-dropdown-item flex items-center gap-3 px-4 py-2.5 text-sm"
                            >
                              <span className="material-icons en-dropdown-icon text-[18px]">
                                {item.label === "Home" ? "home" : "person"}
                              </span>
                              {item.label}
                            </Link>
                          ),
                        )
                      )}

                      {isLoggedIn && (
                        <Link
                          href="/User_Profile"
                          className="en-dropdown-item flex items-center gap-3 px-4 py-2.5 text-sm"
                        >
                          <span className="material-icons en-dropdown-icon text-[18px]">
                            account_circle
                          </span>
                          User Profile
                        </Link>
                      )}
                      {isLoggedIn && (
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="en-dropdown-item flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm"
                        >
                          <span className="material-icons en-dropdown-icon text-[18px]">
                            logout
                          </span>
                          Logout
                        </button>
                      )}
                      <Link
                        href="/User_Profile/Login"
                        onClick={() => setMobileMoreOpen(false)}
                        className="en-dropdown-item flex items-center gap-3 px-4 py-2.5 text-sm"
                      >
                        <span className="material-icons en-dropdown-icon text-[18px]">
                          login
                        </span>
                        Login / Signup
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              {/* Mobile icons */}
              <div className="flex md:hidden items-center gap-0.5 ml-auto shrink-0">
                <button
                  onClick={() => setMobileSearchOpen((s) => !s)}
                  className="en-icon-btn p-2 rounded-lg"
                  aria-label="Search"
                >
                  <span className="material-icons text-2xl">search</span>
                </button>

                {authData?.user?.role === "user" && (
                  <Link
                    href="/Add__to_Cart"
                    className="en-icon-btn relative p-2 rounded-lg"
                    aria-label="Cart"
                  >
                    <span className="material-icons text-2xl">
                      shopping_cart
                    </span>

                    <span className="en-badge absolute top-0.5 right-0.5 text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                      2
                    </span>
                  </Link>
                )}

                <div className="relative" ref={mobileMoreRef}>
                  <button
                    onClick={() => setMobileMoreOpen((o) => !o)}
                    className="en-icon-btn p-2 rounded-lg"
                    aria-label="More"
                  >
                    <span className="material-icons text-2xl">more_vert</span>
                  </button>
                  {mobileMoreOpen && (
                    <div className="en-dropdown absolute right-0 mt-2 w-56 rounded-xl shadow-lg py-2 overflow-hidden z-50">
                      {["admin", "super_admin"].includes(
                        authData?.user?.role,
                      ) ? (
                        // ADMIN AND SUPER ADMIN LINKS
                        <>
                          <Link
                            href="/Admin"
                            onClick={() => setMobileMoreOpen(false)}
                            className="en-dropdown-item flex items-center gap-3 px-4 py-2.5 text-sm"
                          >
                            <span className="material-icons en-dropdown-icon text-[18px]">
                              admin_panel_settings
                            </span>
                            Admin
                          </Link>

                          <Link
                            href="/Admin/Category_Management"
                            onClick={() => setMobileMoreOpen(false)}
                            className="en-dropdown-item flex items-center gap-3 px-4 py-2.5 text-sm"
                          >
                            <span className="material-icons en-dropdown-icon text-[18px]">
                              category
                            </span>
                            Category Management
                          </Link>

                          <Link
                            href="/User_Profile"
                            onClick={() => setMobileMoreOpen(false)}
                            className="en-dropdown-item flex items-center gap-3 px-4 py-2.5 text-sm"
                          >
                            <span className="material-icons en-dropdown-icon text-[18px]">
                              person
                            </span>
                            User Profile
                          </Link>
                        </>
                      ) : (
                        // GENERAL USER LINKS
                        <>
                          <Link
                            href="/"
                            onClick={() => setMobileMoreOpen(false)}
                            className="en-dropdown-item flex items-center gap-3 px-4 py-2.5 text-sm"
                          >
                            <span className="material-icons en-dropdown-icon text-[18px]">
                              home
                            </span>
                            Home
                          </Link>

                          <Link
                            href="/Wishlist"
                            onClick={() => setMobileMoreOpen(false)}
                            className="en-dropdown-item flex items-center gap-3 px-4 py-2.5 text-sm"
                          >
                            <span className="material-icons en-dropdown-icon text-[18px]">
                              favorite_border
                            </span>
                            Wishlist
                          </Link>

                          <Link
                            href="/Add__to_Cart"
                            onClick={() => setMobileMoreOpen(false)}
                            className="en-dropdown-item flex items-center gap-3 px-4 py-2.5 text-sm"
                          >
                            <span className="material-icons en-dropdown-icon text-[18px]">
                              shopping_cart
                            </span>
                            Cart
                          </Link>

                          {isLoggedIn && (
                            <Link
                              href="/My_Orders"
                              onClick={() => setMobileMoreOpen(false)}
                              className="en-dropdown-item flex items-center gap-3 px-4 py-2.5 text-sm"
                            >
                              <span className="material-icons en-dropdown-icon text-[18px]">
                                receipt_long
                              </span>
                              My Orders
                            </Link>
                          )}

                          <Link
                            href={
                              isLoggedIn
                                ? "/User_Profile"
                                : "/User_Profile/Login"
                            }
                            onClick={() => setMobileMoreOpen(false)}
                            className="en-dropdown-item flex items-center gap-3 px-4 py-2.5 text-sm"
                          >
                            <span className="material-icons en-dropdown-icon text-[18px]">
                              person
                            </span>
                            {isLoggedIn ? "User Profile" : "Account"}
                          </Link>

                          <div className="en-divider my-1" />

                          <Link
                            href="/Track_Order"
                            onClick={() => setMobileMoreOpen(false)}
                            className="en-dropdown-item flex items-center gap-3 px-4 py-2.5 text-sm"
                          >
                            <span className="material-icons en-dropdown-icon text-[18px]">
                              local_shipping
                            </span>
                            Track Order
                          </Link>

                          <Link
                            href="/Components/HelpCenter"
                            onClick={() => setMobileMoreOpen(false)}
                            className="en-dropdown-item flex items-center gap-3 px-4 py-2.5 text-sm"
                          >
                            <span className="material-icons en-dropdown-icon text-[18px]">
                              help_outline
                            </span>
                            Help Center
                          </Link>

                          {!isLoggedIn && (
                            <Link
                              href="/User_Profile/Login"
                              onClick={() => setMobileMoreOpen(false)}
                              className="en-dropdown-item flex items-center gap-3 px-4 py-2.5 text-sm"
                            >
                              <span className="material-icons en-dropdown-icon text-[18px]">
                                person
                              </span>
                              Signup
                            </Link>
                          )}
                        </>
                      )}

                      {/* LOGOUT - BOTH ADMIN AND GENERAL USER */}
                      {isLoggedIn && (
                        <>
                          <div className="en-divider my-1" />

                          <button
                            type="button"
                            onClick={() => {
                              setMobileMoreOpen(false);
                              handleLogout();
                            }}
                            className="en-dropdown-item flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm"
                          >
                            <span className="material-icons en-dropdown-icon text-[18px]">
                              logout
                            </span>
                            Logout
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Mobile search (toggle) */}
            {mobileSearchOpen && (
              <div className="md:hidden pb-3">
                <div className="en-search relative w-full rounded-full">
                  <span className="material-icons en-search-icon absolute left-3 top-1/2 -translate-y-1/2 text-lg">
                    search
                  </span>
                  <input
                    type="text"
                    autoFocus
                    placeholder="Search products, brands..."
                    className="w-full bg-transparent rounded-full pl-10 pr-4 py-2 text-sm outline-none"
                  />
                </div>
              </div>
            )}
          </div>
        </header>

        {/* ---------- Offers marquee ---------- */}
        <div className="en-marquee-wrap overflow-hidden py-2">
          <div className="en-marquee-track flex whitespace-nowrap w-max">
            {[...OFFERS, ...OFFERS].map((offer, i) => (
              <span
                key={i}
                className="en-marquee-item flex items-center text-sm font-medium mx-6"
              >
                {/* <span className="material-icons en-marquee-icon text-base mr-2">local_offer</span> */}
                {offer}
              </span>
            ))}
          </div>
        </div>

        {/* ---------- Mobile bottom quick links ---------- */}
        <nav className="en-bottombar md:hidden fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around py-1.5">
          {["admin", "super_admin"].includes(authData?.user?.role) ? (
            // ADMIN AND SUPER ADMIN
            <>
              <QuickLink
                href="/Admin"
                icon="admin_panel_settings"
                label="Admin"
                active={pathname?.startsWith("/Admin")}
              />

              <QuickLink
                href="/Admin/Category_Management"
                icon="category"
                label="Category Management"
                active={pathname === "/Admin/Category_Management"}
              />

              <QuickLink
                href="/Admin/Product_management"
                icon="inventory_2"
                label="Product Management"
                active={pathname?.startsWith("/Admin/Product_management")}
              />

              <QuickLink
                href="/Admin/Manage_Users_all"
                icon="group"
                label="Manage Users"
                active={pathname?.startsWith("/Admin/Manage_Users_all")}
              />

              <QuickLink
                href="/User_Profile"
                icon="person"
                label="Profile"
                active={pathname?.startsWith("/User_Profile")}
              />
            </>
          ) : (
            // GENERAL USER
            <>
              <QuickLink
                href="/"
                icon="home"
                label="Home"
                active={pathname === "/"}
              />

              <QuickLink
                href="/Add__to_Cart"
                icon="shopping_cart"
                label="Cart"
                badge={2}
                active={pathname === "/Add__to_Cart"}
              />

              <QuickLink
                href={isLoggedIn ? "/User_Profile" : "/User_Profile/Login"}
                icon="person"
                label="Profile"
                active={pathname?.startsWith("/User_Profile")}
              />
            </>
          )}
        </nav>
      </div>
    </>
  );
}

function IconLink({ icon, label, badge, href = "#" }) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="en-icon-btn relative p-2.5 rounded-lg"
    >
      <span className="material-icons text-2xl">{icon}</span>

      {badge ? (
        <span className="en-badge absolute top-1 right-1 text-[10px] font-bold w-4 h-4 rounded-lg flex items-center justify-center">
          {badge}
        </span>
      ) : null}
    </Link>
  );
}

function QuickLink({ href = "#", icon, label, active, badge }) {
  return (
    <Link
      href={href}
      className={`en-quicklink relative flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-lg${active ? " active" : ""}`}
    >
      <span className="material-icons text-[22px]">{icon}</span>
      <span className="text-[10px] font-medium">{label}</span>
      {badge ? (
        <span className="en-badge absolute top-0 right-1 text-[9px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">
          {badge}
        </span>
      ) : null}
    </Link>
  );
}
