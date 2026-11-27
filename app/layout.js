// import { Geist, Geist_Mono } from "next/font/google";
"use client"
import "./globals.css";
import Link from "next/link";
import EcommerceNavbar from "./HeaderFooter/Navbar/page";
import Footer from "./HeaderFooter/Footer/page"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Script from "next/script";

export default function RootLayout({ children }) {
  const query_client = new QueryClient();
  return (
    <html
      lang="en"
      className=""
    >
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0"
        />
        <link href="https://fonts.googleapis.com/icon?family=Material+Icons" rel="stylesheet" />
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="afterInteractive"
          onLoad={() => console.log("Razorpay SDK Loaded Successfully")}
          onError={() => console.log("Razorpay SDK Failed to Load")}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <QueryClientProvider client={query_client}>
          <EcommerceNavbar />
          {children}
          <Footer />

        </QueryClientProvider>

        <Script
          src="https://cdn.tailwindcss.com"
          strategy="beforeInteractive"
        />
      </body>
    </html>
  );
}
