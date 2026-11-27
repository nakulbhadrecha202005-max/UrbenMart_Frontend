'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { checkAuth } from "../../API/page"
// Sample product dataset designed like modern e-commerce listings
const PRODUCTS = [
    {
        id: 1,
        title: 'Wireless Active Noise Cancelling Headphones with Deep Bass',
        rating: 4.5,
        reviews: '2,840',
        originalPrice: '$199.00',
        price: '$129.00',
        discount: '35% off',
        tag: 'Best Seller',
        tagBg: '#8cba80',
        icon: 'headset',
        inStock: true,
    },
    {
        id: 2,
        title: 'Minimalist Solid Wood Desk Lamp with Adjustable Neck',
        rating: 4.8,
        reviews: '1,120',
        originalPrice: '$110.00',
        price: '$89.00',
        discount: '19% off',
        tag: 'Limited Deal',
        tagBg: '#f2b79f',
        icon: 'light',
        inStock: true,
    },
    {
        id: 3,
        title: 'Ergonomic Breathable Mesh Office Chair with Lumbar Support',
        rating: 4.2,
        reviews: '640',
        originalPrice: '$249.00',
        price: '$179.00',
        discount: '28% off',
        tag: 'Top Rated',
        tagBg: '#aec5eb',
        icon: 'chair',
        inStock: true,
    },
    {
        id: 4,
        title: 'Waterproof Canvas Backpack with 15-inch Laptop Compartment',
        rating: 4.7,
        reviews: '4,310',
        originalPrice: '$65.00',
        price: '$42.00',
        discount: '35% off',
        tag: 'Trending',
        tagBg: '#f2b79f',
        icon: 'backpack',
        inStock: true,
    },
];

const QUICK_CATEGORIES = [
    { title: 'Electronics', icon: 'devices', count: '10k+ Products' },
    { title: 'Fashion', icon: 'checkroom', count: '25k+ Products' },
    { title: 'Home & Living', icon: 'cottage', count: '8k+ Products' },
    { title: 'Beauty & Care', icon: 'spa', count: '5k+ Products' },
    { title: 'Sports & Fitness', icon: 'fitness_center', count: '3k+ Products' },
    { title: 'Books & Stationery', icon: 'menu_book', count: '12k+ Products' },
];

import { useRouter } from 'next/navigation';
export default function Home() {
    const router = useRouter();
    const [favorites, setFavorites] = useState({});

    useEffect(() => {
        if (!document.getElementById('gm-icons-link')) {
            const link = document.createElement('link');
            link.id = 'gm-icons-link';
            link.rel = 'stylesheet';
            link.href = 'https://fonts.googleapis.com/icon?family=Material+Icons';
            document.head.appendChild(link);
        }
    }, []);

    const toggleFavorite = (id) => {
        setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const { data, isLoading, isError, isPending, error } = useQuery({
        queryKey: ["checkAuth"],
        queryFn: checkAuth,
    });
    useEffect(() => {
        if (isError) {
            const status = error?.response?.status;

            if (status === 401) {
                router.push("/User_Profile/Login");
            } else {
                alert(error?.response?.data?.message || error.message);
            }
        }
    }, [isError, error, router]);
    console.log(data?.user?.email)
    console.log(data?.user?.role)
    console.log(data?.user?._id)
    useEffect(() => {
        if (data && data.success !== true) {
            router.push("/User_Profile/Login");
        }
    }, [data, router]);
    // Handle loading state
    if (isPending || isLoading) {
        return <div>Loading users...</div>;
    }




    return (
        <>
            <style>{`
        :root {
          --navy: #3a405a;
          --blue: #aec5eb;
          --peach: #f2b79f;
          --green: #8cba80;
          --brown: #6d3d14;
          --light-text: #dae9f5e6;
        }

        .ec-product-card {
          background: #ffffff;
          border: 1px solid rgba(174, 197, 235, 0.4);
          transition: box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .ec-product-card:hover {
          border-color: var(--blue);
          box-shadow: 0 8px 20px -4px rgba(58, 64, 90, 0.12);
        }

        .ec-fav-btn {
          background: rgba(255, 255, 255, 0.9);
          backdrop-filter: blur(4px);
          transition: transform 0.15s ease, background-color 0.15s ease;
        }
        .ec-fav-btn:hover {
          transform: scale(1.1);
          background: #ffffff;
        }

        .ec-btn-cart {
          background: var(--peach);
          color: var(--brown);
          font-weight: 600;
          transition: filter 0.15s ease, transform 0.1s ease;
        }
        .ec-btn-cart:hover {
          filter: brightness(0.96);
        }
        .ec-btn-cart:active {
          transform: scale(0.98);
        }

        .ec-btn-buy {
          background: var(--navy);
          color: #ffffff;
          font-weight: 600;
          transition: opacity 0.15s ease, transform 0.1s ease;
        }
        .ec-btn-buy:hover {
          opacity: 0.92;
        }
        .ec-btn-buy:active {
          transform: scale(0.98);
        }
      `}</style>

            <main className="min-h-screen bg-[#f4f7fa] text-slate-800 pb-16">

                {/* PROMOTIONAL TOP HERO BANNER (FLIPKART / AMAZON STYLE) */}
                <section className="bg-gradient-to-r from-[#3a405a] via-[#2f354b] to-[#222636] text-white py-8 px-4 sm:px-6 lg:px-8 border-b border-slate-200">
                    <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="space-y-2 text-center md:text-left">
                            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[rgba(140,186,128,0.2)] text-[#8cba80]">
                                Big Saving Days
                            </span>
                            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                                Top Deals on Electronics & Home Appliances
                            </h1>
                            <p className="text-xs sm:text-sm text-[#dae9f5e6]">
                                Get up to 50% off on premium brands. Instant cashback with select bank cards.
                            </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                            <Link
                                href="#"
                                className="px-6 py-2.5 rounded-lg text-sm font-bold shadow-md transition-transform hover:scale-105"
                                style={{ background: 'var(--peach)', color: 'var(--brown)' }}
                            >
                                Explore Deals
                            </Link>
                            <Link
                                href="/User_Profile/Login"
                                className="px-4 py-2.5 rounded-lg text-sm font-semibold border transition-colors"
                                style={{ borderColor: 'var(--blue)', color: 'var(--light-text)' }}
                            >
                                Sign In
                            </Link>
                        </div>
                    </div>
                </section>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">

                    {/* HORIZONTAL CATEGORY STRIP */}
                    <section className="bg-white rounded-xl p-4 shadow-sm border border-slate-200">
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                            {QUICK_CATEGORIES.map((cat) => (
                                <Link
                                    key={cat.title}
                                    href="#"
                                    className="flex flex-col items-center p-3 rounded-lg text-center hover:bg-[rgba(174,197,235,0.15)] transition-colors group"
                                >
                                    <div
                                        className="w-12 h-12 rounded-full flex items-center justify-center mb-2 group-hover:scale-110 transition-transform"
                                        style={{ background: 'rgba(58, 64, 90, 0.08)', color: 'var(--navy)' }}
                                    >
                                        <span className="material-icons text-2xl">{cat.icon}</span>
                                    </div>
                                    <span className="text-xs font-bold text-slate-800 line-clamp-1">{cat.title}</span>
                                    <span className="text-[10px] text-slate-500">{cat.count}</span>
                                </Link>
                            ))}
                        </div>
                    </section>

                    {/* MAIN PRODUCT LISTINGS GRID */}
                    <section>
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="text-xl font-bold tracking-tight text-[#3a405a]">
                                    Deals of the Day
                                </h2>
                                <p className="text-xs text-slate-500">Handpicked items with maximum discount</p>
                            </div>
                            <Link href="#" className="text-xs font-bold flex items-center gap-0.5 text-[#6d3d14] hover:underline">
                                SEE ALL <span className="material-icons text-sm">chevron_right</span>
                            </Link>
                        </div>

                        {/* PRODUCT CARDS (HIGH DENSITY E-COMMERCE LAYOUT) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                            {PRODUCTS.map((product) => {
                                const isFav = !!favorites[product.id];
                                return (
                                    <div
                                        key={product.id}
                                        className="ec-product-card rounded-xl p-4 flex flex-col justify-between relative group"
                                    >
                                        <div>
                                            {/* Product Media Box */}
                                            <div className="w-full h-48 rounded-lg bg-slate-100 flex items-center justify-center relative mb-3 overflow-hidden">
                                                <span className="material-icons text-6xl text-slate-300 group-hover:scale-110 transition-transform duration-300">
                                                    {product.icon}
                                                </span>

                                                {/* Top Left Badge */}
                                                <span
                                                    className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider shadow-sm"
                                                    style={{
                                                        background: product.tagBg,
                                                        color: product.tagBg === '#f2b79f' ? 'var(--brown)' : '#ffffff',
                                                    }}
                                                >
                                                    {product.tag}
                                                </span>

                                                {/* Top Right Wishlist/Favorite Icon */}
                                                <button
                                                    onClick={() => toggleFavorite(product.id)}
                                                    className="ec-fav-btn absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center shadow-sm"
                                                    aria-label="Add to Wishlist"
                                                >
                                                    <span
                                                        className="material-icons text-lg"
                                                        style={{ color: isFav ? '#d93838' : '#3a405a' }}
                                                    >
                                                        {isFav ? 'favorite' : 'favorite_border'}
                                                    </span>
                                                </button>
                                            </div>

                                            {/* Product Metadata */}
                                            <h3 className="text-xs font-medium text-slate-800 line-clamp-2 min-h-[32px] hover:text-[#3a405a] leading-snug">
                                                {product.title}
                                            </h3>

                                            {/* Rating & Review Counter */}
                                            <div className="flex items-center gap-1.5 mt-2">
                                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold text-white bg-[#8cba80]">
                                                    {product.rating}
                                                    <span className="material-icons text-[10px]">star</span>
                                                </span>
                                                <span className="text-[11px] text-slate-500 font-medium">
                                                    ({product.reviews})
                                                </span>
                                            </div>

                                            {/* Pricing Section (Amazon/Flipkart Strikethrough style) */}
                                            <div className="flex items-baseline gap-2 mt-3">
                                                <span className="text-lg font-extrabold text-[#3a405a]">{product.price}</span>
                                                <span className="text-xs text-slate-400 line-through">{product.originalPrice}</span>
                                                <span className="text-xs font-bold text-[#6d3d14]">{product.discount}</span>
                                            </div>
                                        </div>

                                        {/* Dual Action Buttons (Add to Cart + Buy Now) */}
                                        <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-100">
                                            <button className="ec-btn-cart py-2 px-2 rounded-lg text-xs flex items-center justify-center gap-1 shadow-sm">
                                                <span className="material-icons text-base">shopping_cart</span>
                                                Add
                                            </button>
                                            <button className="ec-btn-buy py-2 px-2 rounded-lg text-xs flex items-center justify-center gap-1 shadow-sm">
                                                <span className="material-icons text-base">bolt</span>
                                                Buy Now
                                            </button>
                                        </div>

                                    </div>
                                );
                            })}
                        </div>
                    </section>

                </div>
            </main>
        </>
    );
}