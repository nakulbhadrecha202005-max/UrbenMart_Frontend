"use client";

import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { checkAuth, getCategories } from "../API/page";

export default function AdminDashboardPage() {
  const router = useRouter();

  // 1. Verify Authentication & Role
  const {
    data: authData,
    isLoading: authLoading,
    isError: authError,
  } = useQuery({
    queryKey: ["checkAuth"],
    queryFn: checkAuth,
  });

  useEffect(() => {
    if (!authLoading && (authError || !authData?.user)) {
      router.push("/User_Profile/Login");
    }
  }, [authData, authLoading, authError, router]);

  const isAuthorized =
    authData?.user?.role === "admin" || authData?.user?.role === "super_admin";
  console.log(isAuthorized);
  // 2. Fetch Category Stats
  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
    enabled: isAuthorized,
  });

  const categoryCount = Array.isArray(categoriesData?.data)
    ? categoriesData.data.length
    : categoriesData?.data?.data?.length || 0;

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f7fa]">
        <p className="text-[#3a405a] font-medium text-sm">
          Loading Admin Dashboard...
        </p>
      </div>
    );
  }

  // Restricted Access UI for non-admin users
  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f7fa] p-4 sm:p-6 text-center">
        <div className="bg-gradient-to-b from-[#3a405a] via-[#2f354b] to-[#222636] text-white p-8 sm:p-10 rounded-3xl shadow-xl border border-slate-700/50 max-w-lg w-full flex flex-col items-center justify-center relative overflow-hidden">
          <div className="w-16 h-16 rounded-2xl bg-[#f2b79f]/20 border border-[#f2b79f]/30 flex items-center justify-center text-[#f2b79f] mb-5 shadow-inner">
            <span className="material-icons text-3xl">gpp_maybe</span>
          </div>

          <span className="inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#f2b79f] text-[#6d3d14] mb-3 shadow-sm">
            Restricted Access
          </span>

          <h2 className="text-2xl font-extrabold tracking-tight text-white mb-2">
            Admin Permission Required
          </h2>

          <p className="text-xs sm:text-sm text-[#dae9f5e6] max-w-sm mb-8 leading-relaxed">
            You do not have administrative privileges to access the Admin
            Dashboard. Only authorized administrators can manage site features.
          </p>

          <Link
            href="/Components/Home"
            className="w-full sm:w-auto px-8 py-3 rounded-xl text-sm font-bold text-[#6d3d14] bg-[#f2b79f] hover:brightness-105 active:scale-95 transition-all shadow-md flex items-center justify-center gap-2"
          >
            <span className="material-icons text-base">home</span>
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f4f7fa] py-10 px-4 sm:px-6 lg:px-8 text-slate-800">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Hero / Header Section */}
        <div className="bg-gradient-to-r from-[#3a405a] via-[#2f354b] to-[#222636] text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-700/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="space-y-2 relative z-10">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#8cba80]/20 text-[#8cba80] border border-[#8cba80]/30">
              System Control Panel
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Admin Dashboard Hub
            </h1>
            <p className="text-xs sm:text-sm text-[#dae9f5e6]">
              Welcome back,{" "}
              <span className="font-semibold text-white">
                {authData?.user?.email || "Administrator"}
              </span>{" "}
              ({authData?.user?.role})
            </p>
          </div>

          <div className="flex items-center gap-3 relative z-10 shrink-0">
            {/* <Link
              href="/Admin/Category_Management"
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-[#6d3d14] bg-[#f2b79f] hover:brightness-105 active:scale-95 transition-all shadow-md flex items-center gap-1.5"
            >
              <span className="material-icons text-base">category</span>
              Manage Categories
            </Link> */}
            {/* <Link
              href="/Components/Home"
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#dae9f5e6] border border-[#aec5eb]/40 hover:bg-white/10 transition-colors flex items-center gap-1"
            >
              <span className="material-icons text-base">storefront</span>
              View Store
            </Link> */}
          </div>
        </div>

        {/* Overview Stats Counter Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#aec5eb]/20 text-[#3a405a] flex items-center justify-center shrink-0">
              <span className="material-icons text-2xl">category</span>
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Total Categories
              </p>
              <h3 className="text-xl font-extrabold text-[#3a405a]">
                {categoryCount}
              </h3>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#8cba80]/20 text-[#2d5724] flex items-center justify-center shrink-0">
              <span className="material-icons text-2xl">inventory_2</span>
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Product Catalog
              </p>
              <h3 className="text-xl font-extrabold text-[#3a405a]">
                4 Active
              </h3>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#f2b79f]/20 text-[#6d3d14] flex items-center justify-center shrink-0">
              <span className="material-icons text-2xl">people</span>
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Registered Users
              </p>
              <h3 className="text-xl font-extrabold text-[#3a405a]">
                Active Session
              </h3>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <span className="material-icons text-2xl">dns</span>
            </div>
            <div>
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Server Status
              </p>
              <h3 className="text-sm font-extrabold text-emerald-600 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Online (5000)
              </h3>
            </div>
          </div>
        </div>

        {/* Central Admin Management Modules Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#3a405a]">
              Website Management Modules
            </h2>
            <span className="text-xs text-slate-500">Central Control Area</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Module 1: Category Management */}
            <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200 flex flex-col justify-between hover:border-[#aec5eb] transition-all group">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#aec5eb]/20 text-[#3a405a] flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="material-icons text-2xl">category</span>
                </div>
                <h3 className="text-base font-extrabold text-[#3a405a]">
                  Category Management
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Upload, view, edit, and delete product categories and brand
                  mappings with server-side validation.
                </p>
              </div>

              <div className="pt-6 mt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-[#6d3d14]">
                  {categoryCount} Configured
                </span>
                <Link
                  href="/Admin/Category_Management"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#3a405a] hover:opacity-90 transition-opacity flex items-center gap-1 shadow-xs"
                >
                  Open Module
                  <span className="material-icons text-sm">arrow_forward</span>
                </Link>
              </div>
            </div>

            {/* Module 2: Products Management */}
            <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200 flex flex-col justify-between hover:border-[#aec5eb] transition-all group">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#aec5eb]/20 text-[#3a405a] flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="material-icons text-2xl">category</span>
                </div>
                <h3 className="text-base font-extrabold text-[#3a405a]">
                  Product Management
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Upload, view, edit, and delete product and Post with
                  server-side validation.
                </p>
              </div>

              <div className="pt-6 mt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-[#6d3d14]">
                  {categoryCount} Configured
                </span>
                <Link
                  href="/Admin/Product_management"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#3a405a] hover:opacity-90 transition-opacity flex items-center gap-1 shadow-xs"
                >
                  Open Module
                  <span className="material-icons text-sm">arrow_forward</span>
                </Link>
              </div>
            </div>

            {/* Module 3: User Accounts */}
            {/* <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200 flex flex-col justify-between hover:border-[#aec5eb] transition-all group">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#aec5eb]/20 text-[#3a405a] flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="material-icons text-2xl">category</span>
                </div>
                <h3 className="text-base font-extrabold text-[#3a405a]">
                  Product Display To Users
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Upload, view, edit, and delete product and Post with
                  server-side validation.
                </p>
              </div>

              <div className="pt-6 mt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-[#6d3d14]">
                  {categoryCount} Configured
                </span>
                <Link
                  href="/Admin/Product_management/Product_Containers_Display/ProductContainers"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#3a405a] hover:opacity-90 transition-opacity flex items-center gap-1 shadow-xs"
                >
                  Open Module
                  <span className="material-icons text-sm">arrow_forward</span>
                </Link>
              </div>
            </div> */}

            {/* Module 4: Orders & Tracking */}
            <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200 flex flex-col justify-between hover:border-[#aec5eb] transition-all group">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#f2b79f]/20 text-[#6d3d14] flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="material-icons text-2xl">
                    manage_accounts
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-[#3a405a]">
                  Manage Users
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Inspect customer registrations, admin credentials,
                  permissions, and security logs.
                </p>
              </div>

              <div className="pt-6 mt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400">
                  Role Verification
                </span>
                <Link
                  href="/Admin/Manage_Users_all"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#3a405a] hover:opacity-90 transition-opacity flex items-center gap-1 shadow-xs"
                >
                  Manage Users
                  <span className="material-icons text-sm">arrow_forward</span>
                </Link>
              </div>
            </div>

            {/* Module 5: Support & Feedback
            <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200 flex flex-col justify-between hover:border-[#aec5eb] transition-all group">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#f2b79f]/20 text-[#6d3d14] flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="material-icons text-2xl">
                    manage_accounts
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-[#3a405a]">
                  Wishlist Testing
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Inspect customer registrations, admin credentials,
                  permissions, and security logs.
                </p>
              </div>

              <div className="pt-6 mt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400">
                  Role Verification
                </span>
                <Link
                  href="/Wishlist"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#3a405a] hover:opacity-90 transition-opacity flex items-center gap-1 shadow-xs"
                >
                  Manage Wishlist Feature
                  <span className="material-icons text-sm">arrow_forward</span>
                </Link>
              </div>
            </div> */}

            {/* Module 5: Customer Order Management */}
            <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200 flex flex-col justify-between hover:border-[#aec5eb] transition-all group">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#f2b79f]/20 text-[#6d3d14] flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="material-icons text-2xl">shopping_bag</span>
                </div>

                <h3 className="text-base font-extrabold text-[#3a405a]">
                  Customer Order Management
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed">
                  View customer orders, verify payment status, track order
                  progress, and manage order updates and cancellations.
                </p>
              </div>

              <div className="pt-6 mt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400">
                  Order Management
                </span>

                <Link
                  href="/Admin/Order_Management"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#3a405a] hover:opacity-90 transition-opacity flex items-center gap-1 shadow-xs"
                >
                  Manage Orders
                  <span className="material-icons text-sm">arrow_forward</span>
                </Link>
              </div>
            </div>

            {/* Module 6: Settings */}
            {/* <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200 flex flex-col justify-between hover:border-[#aec5eb] transition-all group">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="material-icons text-2xl">settings</span>
                </div>
                <h3 className="text-base font-extrabold text-[#3a405a]">
                  System Configuration
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Manage store preferences, API endpoints, payment gateway keys,
                  and general site settings.
                </p>
              </div>

              <div className="pt-6 mt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400">
                  Environment
                </span>
                <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                  Local (Port 5000)
                </span>
              </div>
            </div> */}
          </div>
        </div>
      </div>
    </main>
  );
}
