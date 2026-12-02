"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { checkAuth } from "../API/page";

export default function UserProfilePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [loggingOut, setLoggingOut] = useState(false);

  // Fallback: Google Material Icons
  useEffect(() => {
    if (!document.getElementById("gm-icons-link")) {
      const link = document.createElement("link");
      link.id = "gm-icons-link";
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/icon?family=Material+Icons";
      document.head.appendChild(link);
    }
  }, []);

  // Fetch currently authenticated user
  const {
    data: authData,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["checkAuth"],
    queryFn: checkAuth,
    retry: 1,
  });

  const user = authData?.user || authData?.data || null;
  const isAuthenticated = !!user;

  console.log(authData?.user);

  // Handle logout
  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      const res = await axios.post(
        "https://urbenmart-backend.onrender.com/logout",
        {},
        { withCredentials: true },
      );
      if (res.data?.success) {
        queryClient.removeQueries({ queryKey: ["checkAuth"] });
        router.push("/User_Profile/Login");
        router.refresh();
      }
    } catch (err) {
      console.error("Logout error:", err);
      router.push("/User_Profile/Login");
    } finally {
      setLoggingOut(false);
    }
  };

  // Format date helper
  const formatDate = (dateString) => {
    if (!dateString) return "Not available";
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  // 1. Loading State
  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#f4f7fa] py-10 px-4 sm:px-6 lg:px-8 text-slate-800 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-md border border-slate-200 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#aec5eb]/20 flex items-center justify-center animate-pulse">
            <span className="material-icons text-3xl text-[#3a405a]">
              account_circle
            </span>
          </div>
          <h2 className="text-xl font-bold text-[#3a405a]">
            Loading Profile...
          </h2>
          <p className="text-xs text-slate-500">
            Please wait while we retrieve your authenticated account details.
          </p>
        </div>
      </main>
    );
  }

  // 2. Unauthenticated / API Error State
  if (isError || !isAuthenticated) {
    return (
      <main className="min-h-screen bg-[#f4f7fa] py-10 px-4 sm:px-6 lg:px-8 text-slate-800 flex items-center justify-center">
        <div className="max-w-lg w-full bg-gradient-to-b from-[#3a405a] via-[#2f354b] to-[#222636] text-white p-8 sm:p-10 rounded-3xl shadow-xl border border-slate-700/50 text-center flex flex-col items-center">
          <div className="w-16 h-16 rounded-2xl bg-[#f2b79f]/20 border border-[#f2b79f]/30 flex items-center justify-center text-[#f2b79f] mb-5 shadow-inner">
            <span className="material-icons text-3xl">lock</span>
          </div>
          <span className="inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#f2b79f] text-[#6d3d14] mb-3">
            Authentication Required
          </span>
          <h2 className="text-2xl font-extrabold tracking-tight mb-2">
            Access Restricted
          </h2>
          <p className="text-xs sm:text-sm text-[#dae9f5e6] max-w-sm mb-6 leading-relaxed">
            {error?.message ||
              "You need to be logged in to view your profile and account information."}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Link
              href="/User_Profile/Login"
              className="px-6 py-2.5 rounded-xl text-xs font-bold text-[#6d3d14] bg-[#f2b79f] hover:brightness-105 active:scale-95 transition-all shadow-md flex items-center justify-center gap-2"
            >
              <span className="material-icons text-base">login</span>
              Log In to Account
            </Link>
            <Link
              href="/"
              className="px-6 py-2.5 rounded-xl text-xs font-semibold text-[#dae9f5e6] border border-[#aec5eb]/40 hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
            >
              <span className="material-icons text-base">storefront</span>
              Return to Store
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // Extract safe user fields (never display passwords or hashes)
  const userName = user.user || user.username || "User";
  const fullName = user.fullName || user.name || userName;
  const email = user.email || "Not Provided";
  const mobile = user.mobile || user.mobilenumber || "Not Provided";
  const role = user.role || "user";
  const createdAt = user.createdAt ? formatDate(user.createdAt) : "Member";
  const userId = user._id ? String(user._id) : "N/A";
  const isAdmin =
    role.toLowerCase() === "admin" || role.toLowerCase() === "superadmin";

  return (
    <main className="min-h-screen bg-[#f4f7fa] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 text-slate-800">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* ── Top Hero / Profile Banner ── */}
        <div className="bg-gradient-to-r from-[#3a405a] via-[#2f354b] to-[#222636] text-white rounded-3xl p-6 sm:p-10 shadow-xl border border-slate-700/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="flex items-center gap-4 sm:gap-6 relative z-10">
            {/* Avatar */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-[#aec5eb]/30 to-[#f2b79f]/30 border border-white/20 flex items-center justify-center text-white shadow-inner shrink-0">
              <span className="material-icons text-4xl sm:text-5xl text-[#f2b79f]">
                account_circle
              </span>
            </div>

            {/* Profile Brief */}
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight text-white">
                  {userName}
                </h1>
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                    isAdmin
                      ? "bg-[#f2b79f] text-[#6d3d14]"
                      : "bg-[#8cba80]/20 text-[#8cba80] border border-[#8cba80]/30"
                  }`}
                >
                  {role}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#dae9f5e6] flex items-center gap-1.5">
                <span className="material-icons text-sm text-[#aec5eb]">
                  email
                </span>
                {email}
              </p>
              <p className="text-[11px] text-slate-400 flex items-center gap-1">
                <span className="material-icons text-xs text-slate-400">
                  calendar_today
                </span>
                Member since {createdAt}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 relative z-10 w-full sm:w-auto shrink-0">
            {isAdmin && (
              <Link
                href="/Admin"
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-bold text-[#6d3d14] bg-[#f2b79f] hover:brightness-105 active:scale-95 transition-all shadow-md flex items-center justify-center gap-1.5"
              >
                <span className="material-icons text-base">
                  admin_panel_settings
                </span>
                Admin Panel
              </Link>
            )}
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-semibold text-rose-200 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <span className="material-icons text-base">logout</span>
              {loggingOut ? "Logging out..." : "Sign Out"}
            </button>
          </div>
        </div>

        {/* ── Main Details Grid ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Personal Information */}
          <div className="md:col-span-2 bg-white rounded-3xl p-6 sm:p-8 shadow-md border border-slate-200 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#aec5eb]/20 text-[#3a405a] flex items-center justify-center">
                  <span className="material-icons text-xl">person</span>
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#3a405a]">
                    Personal Information
                  </h2>
                  <p className="text-xs text-slate-500">
                    Your authenticated account contact details
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#8cba80]/20 text-[#2d5724]">
                Active
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* User Name */}
              <div className="bg-[#f8fafc] rounded-2xl p-4 border border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  User Name
                </span>
                <p className="text-sm font-bold text-[#3a405a] flex items-center gap-2">
                  <span className="material-icons text-base text-[#aec5eb]">
                    badge
                  </span>
                  {userName}
                </p>
              </div>

              {/* Email Address */}
              <div className="bg-[#f8fafc] rounded-2xl p-4 border border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Email Address
                </span>
                <p className="text-sm font-bold text-[#3a405a] flex items-center gap-2 break-all">
                  <span className="material-icons text-base text-[#aec5eb]">
                    alternate_email
                  </span>
                  {email}
                </p>
              </div>

              {/* Mobile Number */}
              <div className="bg-[#f8fafc] rounded-2xl p-4 border border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Mobile Number
                </span>
                <p className="text-sm font-bold text-[#3a405a] flex items-center gap-2">
                  <span className="material-icons text-base text-[#aec5eb]">
                    phone
                  </span>
                  {mobile}
                </p>
              </div>
            </div>

            {/* Account Role & System Metadata */}
            <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Account Role
                </span>
                <p className="text-xs font-semibold text-slate-700 capitalize">
                  {role} Account
                </p>
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Account ID
                </span>
                <p className="text-xs font-mono text-slate-500 break-all">
                  {userId}
                </p>
              </div>
            </div>
          </div>

          {/* Card 2: Quick Navigation & Services */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-md border border-slate-200 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 rounded-xl bg-[#f2b79f]/20 text-[#6d3d14] flex items-center justify-center">
                  <span className="material-icons text-xl">explore</span>
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-[#3a405a]">
                    Quick Actions
                  </h2>
                  <p className="text-xs text-slate-500">
                    Navigate your shopping hubs
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {authData?.user?.role === "user" ? (
                  // GENERAL USER LINKS
                  <>
                    <Link
                      href="/My_Orders"
                      className="flex items-center justify-between p-3 rounded-xl hover:bg-[#f8fafc] transition-colors group border border-slate-100"
                    >
                      <div className="flex items-center gap-3">
                        <span className="material-icons text-lg text-[#3a405a] group-hover:text-[#6d3d14]">
                          shopping_bag
                        </span>
                        <span className="text-xs font-bold text-[#3a405a]">
                          My Orders
                        </span>
                      </div>
                      <span className="material-icons text-sm text-slate-400 group-hover:translate-x-0.5 transition-transform">
                        arrow_forward_ios
                      </span>
                    </Link>

                    <Link
                      href="/Track_Order"
                      className="flex items-center justify-between p-3 rounded-xl hover:bg-[#f8fafc] transition-colors group border border-slate-100"
                    >
                      <div className="flex items-center gap-3">
                        <span className="material-icons text-lg text-[#3a405a] group-hover:text-[#6d3d14]">
                          local_shipping
                        </span>
                        <span className="text-xs font-bold text-[#3a405a]">
                          Track Orders
                        </span>
                      </div>
                      <span className="material-icons text-sm text-slate-400 group-hover:translate-x-0.5 transition-transform">
                        arrow_forward_ios
                      </span>
                    </Link>

                    <Link
                      href="/Add__to_Cart"
                      className="flex items-center justify-between p-3 rounded-xl hover:bg-[#f8fafc] transition-colors group border border-slate-100"
                    >
                      <div className="flex items-center gap-3">
                        <span className="material-icons text-lg text-[#3a405a] group-hover:text-[#6d3d14]">
                          shopping_cart
                        </span>
                        <span className="text-xs font-bold text-[#3a405a]">
                          Shopping Cart
                        </span>
                      </div>
                      <span className="material-icons text-sm text-slate-400 group-hover:translate-x-0.5 transition-transform">
                        arrow_forward_ios
                      </span>
                    </Link>

                    <Link
                      href="/Wishlist"
                      className="flex items-center justify-between p-3 rounded-xl hover:bg-[#f8fafc] transition-colors group border border-slate-100"
                    >
                      <div className="flex items-center gap-3">
                        <span className="material-icons text-lg text-[#3a405a] group-hover:text-[#6d3d14]">
                          favorite
                        </span>
                        <span className="text-xs font-bold text-[#3a405a]">
                          Wishlist
                        </span>
                      </div>
                      <span className="material-icons text-sm text-slate-400 group-hover:translate-x-0.5 transition-transform">
                        arrow_forward_ios
                      </span>
                    </Link>

                    <Link
                      href="/Components/HelpCenter"
                      className="flex items-center justify-between p-3 rounded-xl hover:bg-[#f8fafc] transition-colors group border border-slate-100"
                    >
                      <div className="flex items-center gap-3">
                        <span className="material-icons text-lg text-[#3a405a] group-hover:text-[#6d3d14]">
                          help_outline
                        </span>
                        <span className="text-xs font-bold text-[#3a405a]">
                          Help Center
                        </span>
                      </div>
                      <span className="material-icons text-sm text-slate-400 group-hover:translate-x-0.5 transition-transform">
                        arrow_forward_ios
                      </span>
                    </Link>

                    {/* EDIT PROFILE */}
                    <Link
                      href="/Edit_userProfile"
                      className="flex items-center justify-between p-3 rounded-xl hover:bg-[#f8fafc] transition-colors group border border-slate-100"
                    >
                      <div className="flex items-center gap-3">
                        <span className="material-icons text-lg text-[#3a405a] group-hover:text-[#6d3d14]">
                          edit
                        </span>
                        <span className="text-xs font-bold text-[#3a405a]">
                          Edit Profile
                        </span>
                      </div>
                      <span className="material-icons text-sm text-slate-400 group-hover:translate-x-0.5 transition-transform">
                        arrow_forward_ios
                      </span>
                    </Link>
                  </>
                ) : ["admin", "super_admin"].includes(authData?.user?.role) ? (
                  // ADMIN AND SUPER ADMIN - EDIT PROFILE ONLY
                  <Link
                    href="/Edit_userProfile"
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-[#f8fafc] transition-colors group border border-slate-100"
                  >
                    <div className="flex items-center gap-3">
                      <span className="material-icons text-lg text-[#3a405a] group-hover:text-[#6d3d14]">
                        edit
                      </span>
                      <span className="text-xs font-bold text-[#3a405a]">
                        Edit Profile
                      </span>
                    </div>
                    <span className="material-icons text-sm text-slate-400 group-hover:translate-x-0.5 transition-transform">
                      arrow_forward_ios
                    </span>
                  </Link>
                ) : null}
              </div>
            </div>

            {/* Security note */}
            <div className="pt-4 border-t border-slate-100 flex items-center gap-2 text-[11px] text-slate-500">
              <span className="material-icons text-sm text-[#8cba80]">
                verified_user
              </span>
              <span>Account session authenticated & secured</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
