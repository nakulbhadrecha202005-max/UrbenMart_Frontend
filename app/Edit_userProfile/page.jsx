"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { checkAuth } from "../API/page";

export default function Edit_userProfile() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [user, setUser] = useState("");
  const [mobile, setMobile] = useState("");

  const { data: authData, isLoading } = useQuery({
    queryKey: ["checkAuth"],
    queryFn: checkAuth,
  });

  // Load existing user details
  useEffect(() => {
    if (authData?.user) {
      setUser(authData.user.user || "");
      setMobile(authData.user.mobile || authData.user.mobilenumber || "");
    }
  }, [authData]);
  console.log("Auth Data:", authData);
  // Update profile
  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.put(
        "https://urbenmart-backend.onrender.com/User_Profile/Update_Profile",
        {
          id: authData?.user?._id,
          role: authData?.user?.role,
          user: user,
          mobile: mobile,
        },
        {
          withCredentials: true,
        },
      );

      alert(response.data.message || "Profile updated successfully");

      queryClient.invalidateQueries({ queryKey: ["checkAuth"] });

      router.push("/User_Profile");
    } catch (error) {
      console.log("Profile update error:", error);
      alert(error.response?.data?.message || "Failed to update profile");
    }
  };

  if (isLoading) {
    return <div className="text-center p-10">Loading profile...</div>;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 px-4">
      <h1 className="text-3xl font-bold mb-6">Edit User Profile</h1>

      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <form onSubmit={handleUpdateProfile} className="space-y-4">
          {/* Username */}
          <div>
            <label
              htmlFor="user"
              className="block text-sm font-medium text-gray-700"
            >
              Username
            </label>

            <input
              type="text"
              id="user"
              name="user"
              value={user}
              onChange={(e) => setUser(e.target.value)}
              required
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>

          {/* Email - Read Only */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700"
            >
              Email
            </label>

            <input
              type="email"
              id="email"
              value={authData?.user?.email || ""}
              readOnly
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-gray-100 cursor-not-allowed sm:text-sm"
            />
          </div>

          {/* Mobile Number */}
          <div>
            <label
              htmlFor="mobile"
              className="block text-sm font-medium text-gray-700"
            >
              Mobile Number
            </label>

            <input
              type="tel"
              id="mobile"
              name="mobile"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              maxLength={10}
              required
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>

          <label className="block text-sm font-medium underline text-emerald-700">
            <Link href="/ForgotPassword">Change Password</Link>
          </label>

          {/* Buttons */}
          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-2 rounded-md hover:bg-indigo-700"
          >
            Update Profile
          </button>

          <Link
            href="/User_Profile"
            className="block text-center w-full border border-gray-300 py-2 rounded-md hover:bg-gray-100"
          >
            Cancel
          </Link>
        </form>
      </div>
    </div>
  );
}
