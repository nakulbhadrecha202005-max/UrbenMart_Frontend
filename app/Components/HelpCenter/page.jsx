'use client';

import { useState } from 'react';
import Link from 'next/link';

const HELP_TILES = [
    {
        id: 'faq',
        title: 'Frequently Asked Questions',
        icon: 'quiz',
        desc: 'Find quick answers to common questions about orders, products, and account management.',
        bg: 'from-[#3a405a] to-[#2f354b]',
        badgeBg: 'rgba(174,197,235,0.2)',
        iconColor: '#aec5eb',
        link: '#'
    },
    {
        id: 'ordering',
        title: 'How to Place an Order',
        icon: 'shopping_bag',
        desc: 'Step-by-step guidance on browsing, adding items to cart, and checking out seamlessly.',
        bg: 'from-[#222636] to-[#3a405a]',
        badgeBg: 'rgba(242,183,159,0.2)',
        iconColor: '#f2b79f',
        link: '#'
    },
    {
        id: 'payments',
        title: 'Payment & Refunds',
        icon: 'payments',
        desc: 'Learn about accepted payment options, security measures, and refund processing timelines.',
        bg: 'from-[#2d3748] to-[#1a202c]',
        badgeBg: 'rgba(140,186,128,0.2)',
        iconColor: '#8cba80',
        link: '#'
    },
    {
        id: 'shipping',
        title: 'Shipping & Delivery',
        icon: 'local_shipping',
        desc: 'Track package dispatches, estimated delivery times, and shipping location policies.',
        bg: 'from-[#3a405a] to-[#1f2438]',
        badgeBg: 'rgba(174,197,235,0.25)',
        iconColor: '#aec5eb',
        link: '#'
    },
    {
        id: 'account',
        title: 'Account & Login Help',
        icon: 'manage_accounts',
        desc: 'Reset forgotten passwords, update your profile details, and manage saved credentials.',
        bg: 'from-[#2c324b] to-[#1e2338]',
        badgeBg: 'rgba(242,183,159,0.25)',
        iconColor: '#f2b79f',
        link: '#'
    },
    {
        id: 'support',
        title: 'Contact Support',
        icon: 'support_agent',
        desc: 'Connect directly with our customer service team via email or live message support.',
        bg: 'from-[#3a405a] to-[#2b3046]',
        badgeBg: 'rgba(140,186,128,0.25)',
        iconColor: '#8cba80',
        link: '#'
    },
    {
        id: 'terms',
        title: 'Terms & Conditions',
        icon: 'gavel',
        desc: 'Review store terms of service, user guidelines, and operational policies.',
        bg: 'from-[#24293e] to-[#1a1e30]',
        badgeBg: 'rgba(242,183,159,0.2)',
        iconColor: '#f2b79f',
        link: '/Components/HelpCenter/TermsConditions'
    },
    {
        id: 'privacy',
        title: 'Privacy Policy',
        icon: 'security',
        desc: 'Understand how your personal information is stored, processed, and safeguarded.',
        bg: 'from-[#3a405a] to-[#252a3f]',
        badgeBg: 'rgba(174,197,235,0.2)',
        iconColor: '#aec5eb',
        link: '#'
    }
];

export default function HelpCenter() {
    const [searchQuery, setSearchQuery] = useState('');

    const filteredTiles = HELP_TILES.filter(tile =>
        tile.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tile.desc.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <main className="min-h-screen bg-[#f4f7fa] pb-16 text-slate-800">
            
            {/* HERO BANNER */}
            <section className="bg-gradient-to-r from-[#3a405a] via-[#2f354b] to-[#222636] text-white py-12 px-4 sm:px-6 lg:px-8 border-b border-slate-700/50 relative overflow-hidden">
                <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#f2b79f]/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-[#aec5eb]/10 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-4xl mx-auto text-center space-y-4 relative z-10">
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#8cba80]/20 text-[#8cba80] border border-[#8cba80]/30">
                        Help & Support Portal
                    </span>
                    <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
                        How can we help you today?
                    </h1>
                    <p className="text-xs sm:text-sm text-[#dae9f5e6] max-w-xl mx-auto">
                        Search our knowledge base or browse support categories below to quickly find answers.
                    </p>

                    {/* Search Bar */}
                    <div className="max-w-lg mx-auto pt-2">
                        <div className="relative w-full rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-1 shadow-lg focus-within:ring-2 focus-within:ring-[#aec5eb]">
                            <span className="material-icons absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 text-xl">
                                search
                            </span>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search help topics, policies, or questions..."
                                className="w-full bg-transparent text-white placeholder-slate-300 pl-11 pr-4 py-2.5 text-xs sm:text-sm outline-none"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* TILES GRID SECTION */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight text-[#3a405a]">Support Topics</h2>
                        <p className="text-xs text-slate-500">Explore support resources organized by category</p>
                    </div>
                    <Link
                        href="/Components/Home"
                        className="text-xs font-bold text-[#6d3d14] flex items-center gap-1 hover:underline"
                    >
                        <span className="material-icons text-sm">home</span>
                        Home Page
                    </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {filteredTiles.map((tile) => (
                        <Link
                            key={tile.id}
                            href={tile.link}
                            className={`bg-gradient-to-b ${tile.bg} text-white rounded-2xl p-6 shadow-md border border-slate-700/50 flex flex-col justify-between hover:scale-[1.02] transition-transform duration-200 group relative overflow-hidden`}
                        >
                            <div>
                                <div
                                    className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110 shadow-sm"
                                    style={{ background: tile.badgeBg }}
                                >
                                    <span className="material-icons text-2xl" style={{ color: tile.iconColor }}>
                                        {tile.icon}
                                    </span>
                                </div>

                                <h3 className="text-sm font-bold tracking-tight text-white mb-2 leading-snug group-hover:text-[#aec5eb] transition-colors">
                                    {tile.title}
                                </h3>

                                <p className="text-xs text-[#dae9f5e6] leading-relaxed line-clamp-3">
                                    {tile.desc}
                                </p>
                            </div>

                            <div className="pt-4 mt-4 border-t border-white/10 flex items-center justify-between text-[11px] font-semibold text-[#aec5eb]">
                                <span>Learn More</span>
                                <span className="material-icons text-sm group-hover:translate-x-1 transition-transform">
                                    arrow_forward
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>

                {filteredTiles.length === 0 && (
                    <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
                        <span className="material-icons text-4xl text-slate-300 mb-2">search_off</span>
                        <p className="text-xs font-semibold text-slate-600">No help topics match your search.</p>
                        <button
                            onClick={() => setSearchQuery('')}
                            className="mt-3 px-4 py-2 rounded-xl text-xs font-bold text-[#3a405a] bg-slate-100 hover:bg-slate-200 transition-colors"
                        >
                            Clear Search
                        </button>
                    </div>
                )}
            </div>

        </main>
    );
}
