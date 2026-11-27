"use client";

import Link from "next/link";

export default function TermsConditions() {
  return (
    <main className="min-h-screen bg-[#f4f7fa] py-10 px-4 sm:px-6 lg:px-8 text-slate-800">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header Card */}
        <div className="bg-gradient-to-r from-[#3a405a] via-[#2f354b] to-[#222636] text-white rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-700/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative overflow-hidden">
          <div className="space-y-2 relative z-10">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#f2b79f] text-[#6d3d14]">
              Legal Agreement
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Terms & Conditions
            </h1>
            <p className="text-xs sm:text-sm text-[#dae9f5e6]">
              Please read these terms carefully before using our services or
              placing orders.
            </p>
          </div>

          <Link
            href="/Components/HelpCenter"
            className="px-5 py-2.5 rounded-xl text-xs font-bold text-[#6d3d14] bg-[#f2b79f] hover:brightness-105 transition-all flex items-center gap-1.5 shrink-0 shadow-sm"
          >
            <span className="material-icons text-base">arrow_back</span>
            Help Center
          </Link>
        </div>

        {/* Main Content Card */}
        <div className="bg-white rounded-3xl shadow-md border border-slate-200 p-6 sm:p-10 space-y-8 text-slate-700 text-xs sm:text-sm leading-relaxed">
          {/* Section 1 */}
          <section className="space-y-3 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-2 text-[#3a405a]">
              <span className="material-icons text-xl text-[#8cba80]">
                verified_user
              </span>
              <h2 className="text-base sm:text-lg font-bold">
                1. Introduction & Agreement
              </h2>
            </div>
            <p>
              Welcome to UrbanMart Ecommerce. By accessing or using our website,
              mobile interface, or purchasing products from us, you agree to be
              bound by these Terms and Conditions. If you do not agree to all
              terms, you may not access or use the platform.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-3 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-2 text-[#3a405a]">
              <span className="material-icons text-xl text-[#aec5eb]">
                shopping_cart
              </span>
              <h2 className="text-base sm:text-lg font-bold">
                2. User Accounts & Orders
              </h2>
            </div>
            <p>
              When registering an account, you must provide accurate, current,
              and complete information. You are solely responsible for
              maintaining the confidentiality of your account credentials and
              for all activities under your account. We reserve the right to
              cancel orders or terminate accounts if fraudulent activity is
              suspected.
            </p>
          </section>

          {/* Section 3 */}
          <section className="space-y-3 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-2 text-[#3a405a]">
              <span className="material-icons text-xl text-[#f2b79f]">
                payments
              </span>
              <h2 className="text-base sm:text-lg font-bold">
                3. Pricing & Payments
              </h2>
            </div>
            <p>
              All product prices listed on our platform are inclusive of
              applicable taxes unless specified otherwise. We reserve the right
              to modify pricing, promotions, and availability at any time
              without prior notice. Payments must be made via authorized online
              gateways or accepted payment modes.
            </p>
          </section>

          {/* Section 4 */}
          <section className="space-y-3 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-2 text-[#3a405a]">
              <span className="material-icons text-xl text-[#8cba80]">
                local_shipping
              </span>
              <h2 className="text-base sm:text-lg font-bold">
                4. Shipping & Delivery
              </h2>
            </div>
            <p>
              Estimated delivery timelines are provided for convenience and may
              vary depending on courier schedules, logistics factors, and
              recipient locations. Risk of loss and title for items purchased
              pass to you upon delivery of the package.
            </p>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-[#3a405a]">
              <span className="material-icons text-xl text-[#aec5eb]">
                gavel
              </span>
              <h2 className="text-base sm:text-lg font-bold">
                5. Governing Law & Amendments
              </h2>
            </div>
            <p>
              These terms are governed by national and local commercial laws. We
              reserve the right to update these terms at any time. Continued use
              of our site following posted changes constitutes acceptance of
              those changes.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
