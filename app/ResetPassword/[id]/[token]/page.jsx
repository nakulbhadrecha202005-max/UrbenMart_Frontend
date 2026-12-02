"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";

const ResetPassword = () => {
  const { id, token } = useParams();
  const router = useRouter();
  console.log(id);
  console.log(token);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (password.length < 6) {
      alert("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      alert("Password and confirm password do not match.");
      return;
    }

    try {
      const response = await axios.post(
        "https://urbenmart-backend.onrender.com/reset-password",
        {
          id,
          token,
          password,
          confirmPassword,
        },
      );

      alert(response.data.message || "Password reset successfully!");

      setPassword("");
      setConfirmPassword("");

      router.push("/User_Profile/Login");
    } catch (error) {
      console.log("Reset Password Error:", error);

      alert(error.response?.data?.message || "Failed to reset password");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-md">
        <div className="mb-6 text-center">
          <span className="material-icons mb-3 text-5xl text-[#3a405a]">
            lock_reset
          </span>

          <h1 className="text-2xl font-bold text-gray-800">Reset Password</h1>

          <p className="mt-2 text-sm text-gray-500">
            Enter your new password below.
          </p>
        </div>

        <form onSubmit={handleResetPassword} className="space-y-5">
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              New Password
            </label>

            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter new password"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#3a405a] focus:ring-1 focus:ring-[#3a405a]"
            />
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Confirm Password
            </label>

            <input
              type="password"
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#3a405a] focus:ring-1 focus:ring-[#3a405a]"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#3a405a] py-3 font-semibold text-white transition hover:bg-[#2d3349]"
          >
            Reset Password
          </button>
        </form>

        <div className="mt-5 text-center">
          <a
            href="/User_Profile/Login"
            className="text-sm font-medium text-[#3a405a] hover:underline"
          >
            Back to Login
          </a>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
