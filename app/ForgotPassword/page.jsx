"use client";

import { useState } from "react";
import axios from "axios";
const ForgotPassword = () => {
  const [email, setEmail] = useState("");

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (
      !email ||
      !email.includes("@") ||
      !email.includes(".com") ||
      email.length < 5 ||
      email.length > 50
    ) {
      alert("Please enter a valid email address.");
      return;
    }
    try {
      const response = await axios.post(
        "https://urbenmart-backend.onrender.com/forgot-password",
        {
          email: email,
        },
      );

      alert(
        response.data.message || "Reset link sent successfully in your email !",
      );
      setEmail("");
    } catch (error) {
      console.log("Forgot Password Error:", error);

      alert(error.response?.data?.message || "Failed to send reset link");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-md">
        <div className="mb-6 text-center">
          <span className="material-icons mb-3 text-5xl text-[#3a405a]">
            lock_reset
          </span>

          <h1 className="text-2xl font-bold text-gray-800">Forgot Password?</h1>

          <p className="mt-2 text-sm text-gray-500">
            Enter your registered email address to reset your password.
          </p>
        </div>

        <form onSubmit={handleForgotPassword} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Email Address
            </label>

            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#3a405a] focus:ring-1 focus:ring-[#3a405a]"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#3a405a] py-3 font-semibold text-white transition hover:bg-[#2d3349]"
          >
            Send Reset Link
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

export default ForgotPassword;
