"use client";

import { useEffect } from "react";
import Link from "next/link";

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "Categories", href: "/Admin/Category_Management" },
  { label: "Deals & Offers", href: "/" },
  { label: "New Arrivals", href: "/" },
  { label: "Sell on Store", href: "/Admin" },
];

const CUSTOMER_SUPPORT = [
  { label: "Help Center", href: "/Components/HelpCenter" },
  { label: "Track Your Order", href: "/Track_Order" },
  { label: "Returns & Refunds", href: "/Components/HelpCenter" },
  { label: "Shipping Info", href: "/Components/HelpCenter" },
  { label: "Privacy Policy", href: "/Components/HelpCenter/TermsConditions" },
];

const CONTACT_INFO = [
  { icon: "location_on", text: "123 Commerce St, Suite 100, City, ST 12345" },
  { icon: "phone", text: "+1 (800) 555-0199" },
  { icon: "email", text: "support@UrbanMartstore.com" },
  { icon: "schedule", text: "Mon - Fri: 9:00 AM - 6:00 PM" },
];

const SOCIAL_LINKS = [
  { icon: "public", label: "Website", href: "#" },
  { icon: "share", label: "Share", href: "#" },
  { icon: "chat", label: "Community", href: "#" },
  { icon: "alternate_email", label: "Social", href: "#" },
];

export default function page() {
  // Runtime fallback for Google Material Icons
  useEffect(() => {
    if (!document.getElementById("gm-icons-link")) {
      const link = document.createElement("link");
      link.id = "gm-icons-link";
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/icon?family=Material+Icons";
      document.head.appendChild(link);
    }
  }, []);

  return (
    <>
      <style>{`
                .ef-root {
                    --navy: #3a405a;
                    --blue: #aec5eb;
                    --peach: #f2b79f;
                    --green: #8cba80;
                    --brown: #6d3d14;
                }
                .ef-bg {
                    background: linear-gradient(135deg, #3a405a 0%, #2b3044 100%);
                    color: #ffffff;
                }
                .ef-accent-text { color: var(--peach); }
                .ef-brand-dot { color: var(--peach); }
                .ef-link {
                    color: rgba(255, 255, 255, 0.8);
                    transition: color 0.15s ease, transform 0.15s ease;
                }
                .ef-link:hover {
                    color: var(--peach);
                }
                .ef-icon-box {
                    background: rgba(174, 197, 235, 0.12);
                    color: var(--blue);
                    transition: background-color 0.15s ease, color 0.15s ease;
                }
                .ef-social-btn {
                    background: rgba(255, 255, 255, 0.08);
                    color: var(--blue);
                    transition: all 0.2s ease;
                }
                .ef-social-btn:hover {
                    background: var(--peach);
                    color: var(--brown);
                }
                .ef-divider {
                    border-top: 1px solid rgba(174, 197, 235, 0.2);
                }
                .ef-input {
                    background: rgba(255, 255, 255, 0.07);
                    border: 1px solid rgba(174, 197, 235, 0.3);
                    color: #ffffff;
                }
                .ef-input::placeholder {
                    color: rgba(255, 255, 255, 0.5);
                }
                .ef-input:focus {
                    border-color: var(--peach);
                    outline: none;
                }
                .ef-btn {
                    background: var(--peach);
                    color: var(--brown);
                    font-weight: 600;
                    transition: opacity 0.15s ease;
                }
                .ef-btn:hover {
                    opacity: 0.9;
                }
            `}</style>

      <footer className="ef-root ef-bg mt-auto text-sm pb-16 md:pb-0">
        {/* Main Footer Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            {/* Brand Column */}
            <div className="space-y-4">
              <Link href="/" className="flex items-center gap-2">
                <span className="material-icons ef-accent-text text-3xl">
                  storefront
                </span>
                <span className="text-2xl font-bold tracking-tight text-white">
                  UrbanMart<span className="ef-brand-dot">.</span>
                </span>
              </Link>
              <p className="text-xs leading-relaxed text-slate-300">
                Discover quality products, daily deals, and seamless online
                shopping delivered straight to your doorstep.
              </p>

              {/* Newsletter Signup */}
              <div className="pt-2">
                <p className="text-xs font-medium text-slate-200 mb-2">
                  Subscribe for exclusive updates
                </p>
                <form
                  onSubmit={(e) => e.preventDefault()}
                  className="flex gap-2"
                >
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="ef-input px-3 py-2 rounded-lg text-xs flex-1"
                  />
                  <button
                    type="submit"
                    className="ef-btn px-3 py-2 rounded-lg text-xs"
                  >
                    Join
                  </button>
                </form>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-white font-semibold text-base mb-4 tracking-wide">
                Quick Links
              </h3>
              <ul className="space-y-2.5">
                {QUICK_LINKS.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="ef-link inline-block">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Customer Support */}
            <div>
              <h3 className="text-white font-semibold text-base mb-4 tracking-wide">
                Customer Support
              </h3>
              <ul className="space-y-2.5">
                {CUSTOMER_SUPPORT.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="ef-link inline-block">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Information */}
            <div>
              <h3 className="text-white font-semibold text-base mb-4 tracking-wide">
                Contact Us
              </h3>
              <ul className="space-y-3">
                {CONTACT_INFO.map((info, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-slate-300 text-xs"
                  >
                    <span className="material-icons text-base ef-accent-text shrink-0 mt-0.5">
                      {info.icon}
                    </span>
                    <span>{info.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Divider */}
          <div className="ef-divider my-8" />

          {/* Bottom Bar: Copyright & Socials */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-300 text-center sm:text-left">
              © {new Date().getFullYear()} UrbanMart Store. All rights reserved.
            </p>

            {/* Social Icons */}
            <div className="flex items-center gap-2">
              {SOCIAL_LINKS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="ef-social-btn w-8 h-8 rounded-full flex items-center justify-center text-sm"
                >
                  <span className="material-icons text-lg">{social.icon}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
