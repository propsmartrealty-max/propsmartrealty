import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    MapPin,
    ShieldCheck,
    Building2,
    CheckCircle2,
    Phone,
    MessageCircle,
    Compass,
    Sparkles,
    ChevronDown,
    ChevronUp,
    ArrowRight,
    Trees,
    Dumbbell,
    Waves,
    Car,
    Users,
    Clock
} from 'lucide-react';
import PortalNavbar from '../components/Portal/Navbar';
import Footer from '../components/Portal/Footer';
import WaterAmbientBackground from '../components/Portal/WaterAmbientBackground';
import SEO from '../components/SEO';
import { PROPSMART_RERA } from '../constants/rera';

const CANONICAL_URL = 'https://propsmart.co.in/jhamtani-gateway-of-europe-charholi';

const CONFIGURATIONS = [
    {
        typology: '2 BHK Compact',
        carpetArea: '~566 – 570 sq. ft.',
        indicativePrice: '₹60 Lakh – ₹61 Lakh*',
        status: 'Open for Launch Allocation'
    },
    {
        typology: '2 BHK Large',
        carpetArea: '~714 sq. ft.',
        indicativePrice: '₹76 Lakh*',
        status: 'Open for Launch Allocation'
    },
    {
        typology: '3 BHK Compact',
        carpetArea: '~892 – 900 sq. ft.',
        indicativePrice: '₹95 Lakh*',
        status: 'Open for Launch Allocation'
    },
    {
        typology: '3 BHK Medium',
        carpetArea: '~1,003 sq. ft.',
        indicativePrice: '₹1.07 Cr*',
        status: 'Open for Launch Allocation'
    },
    {
        typology: '3 BHK Large',
        carpetArea: '~1,098 – 1,100 sq. ft.',
        indicativePrice: '₹1.17 Cr*',
        status: 'Open for Launch Allocation'
    }
];

const AMENITIES = [
    { icon: Building2, title: 'Grand Multi-Level Clubhouse', desc: 'Social lounges, indoor games, and resident event spaces' },
    { icon: Waves, title: 'Swimming Pool & Kids Splash Pool', desc: 'Resort-style pool deck with landscaped leisure seating' },
    { icon: Dumbbell, title: 'Modern Fitness & Yoga Deck', desc: 'Equipped gymnasium, outdoor fitness zone, and meditation deck' },
    { icon: Trees, title: 'European-Themed Gardens', desc: 'Grand arrival court, central piazza greens, and walking trails' },
    { icon: Users, title: 'Senior Citizen & Kids Zones', desc: 'Dedicated relaxation alcoves and safe children’s play areas' },
    { icon: Car, title: '3-Level Podium & Security', desc: 'Multi-level podium parking, multi-sports court, and 24/7 security' }
];

const CONNECTIVITY = [
    { place: 'Alandi Road / Charholi Road', time: '2 – 3 mins' },
    { place: 'Ajeenkya D.Y. Patil University', time: '10 mins' },
    { place: 'Dhanori & Lohegaon', time: '10 – 15 mins' },
    { place: 'Proposed 90m Ring Road', time: 'Direct Proximity' },
    { place: 'Pune International Airport', time: '25 – 27 mins' },
    { place: 'Bhosari MIDC', time: '25 – 28 mins' }
];

const FAQS = [
    {
        question: 'What configurations and carpet areas are available at Jhamtani Gateway of Europe, Charholi?',
        answer:
            'Jhamtani Gateway of Europe in Charholi Budruk offers 2 BHK and 3 BHK apartments. Indicative carpet areas range from ~566–570 sq. ft. (2 BHK Compact) and ~714 sq. ft. (2 BHK Large) up to ~892–900 sq. ft. (3 BHK Compact), ~1,003 sq. ft. (3 BHK Medium), and ~1,098–1,100 sq. ft. (3 BHK Large).'
    },
    {
        question: 'What is the starting price of Jhamtani Gateway of Europe in Charholi, Pune?',
        answer:
            'Indicative launch pricing starts around ₹60 Lakh – ₹61 Lakh for 2 BHK Compact, ₹76 Lakh for 2 BHK Large, ₹95 Lakh for 3 BHK Compact, ₹1.07 Cr for 3 BHK Medium, and ₹1.17 Cr for 3 BHK Large (all-inclusive indicative estimates; live cost sheets vary by floor rise and tower phase).'
    },
    {
        question: 'Where is Jhamtani Gateway of Europe located in Pune?',
        answer:
            'The project is situated near Pathare Chowk in Charholi Budruk, Pune, 2–3 minutes from Alandi Road / Charholi Road, ~10 minutes from Ajeenkya D.Y. Patil University, ~10–15 minutes from Dhanori and Lohegaon, and ~25–27 minutes from Pune International Airport.'
    },
    {
        question: 'What is the project scale and architecture of Jhamtani Gateway of Europe?',
        answer:
            'Planned across an ~8 to 10 acre land parcel with 8–10 high-rise towers (3 podium levels + 22 to 24 residential floors), the township features European-inspired architecture, a grand arrival court, landscaped central piazza spaces, and 20–40+ lifestyle amenities.'
    },
    {
        question: 'How do I verify MahaRERA details and book with 0% brokerage?',
        answer:
            `Always verify the latest tower/phase MahaRERA registration on maharera.maharashtra.gov.in prior to booking. Through PROPSMART REALTY (Authorized MahaRERA Partner: ${PROPSMART_RERA.number}), homebuyers can access direct developer inventory and site visits with 100% zero brokerage.`
    }
];

const JhamtaniGatewayOfEurope: React.FC = () => {
    const [openFaq, setOpenFaq] = useState<number | null>(0);
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [preferredConfig, setPreferredConfig] = useState('2 BHK');
    const [submitted, setSubmitted] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const jsonLd = [
        {
            '@context': 'https://schema.org',
            '@type': ['ApartmentComplex', 'RealEstateListing', 'Product'],
            name: 'Jhamtani Gateway of Europe, Charholi',
            sku: 'jhamtani-gateway-of-europe-charholi',
            category: 'Real Estate > Residential > Pune > Charholi',
            brand: {
                '@type': 'Brand',
                name: 'Jhamtani Group'
            },
            description:
                'Jhamtani Gateway of Europe is a European-themed 8–10 acre residential township by Jhamtani Group at Pathare Chowk, Charholi Budruk, Pune offering 2 & 3 BHK high-rise homes starting around ₹60 Lakh with 0% brokerage via PROPSMART REALTY.',
            url: CANONICAL_URL,
            image: ['https://propsmart.co.in/images/hero/hero-life-republic-v2.webp'],
            address: {
                '@type': 'PostalAddress',
                streetAddress: 'Pathare Chowk, Charholi Budruk',
                addressLocality: 'Charholi, Pune',
                addressRegion: 'Maharashtra',
                postalCode: '412105',
                addressCountry: 'IN'
            },
            geo: {
                '@type': 'GeoCoordinates',
                latitude: 18.6298,
                longitude: 73.9045
            },
            offers: {
                '@type': 'AggregateOffer',
                priceCurrency: 'INR',
                lowPrice: 6000000,
                highPrice: 11700000,
                offerCount: CONFIGURATIONS.length,
                priceValidUntil: '2027-12-31',
                availability: 'https://schema.org/InStock',
                url: CANONICAL_URL
            },
            provider: {
                '@type': 'RealEstateAgent',
                '@id': 'https://propsmart.co.in/#organization',
                name: 'PROPSMART REALTY',
                url: 'https://propsmart.co.in',
                license: PROPSMART_RERA.number,
                telephone: '+91-7744009295'
            }
        },
        {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: FAQS.map((faq) => ({
                '@type': 'Question',
                name: faq.question,
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: faq.answer
                }
            }))
        },
        {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://propsmart.co.in/' },
                { '@type': 'ListItem', position: 2, name: 'Pune', item: 'https://propsmart.co.in/properties-in-pune' },
                { '@type': 'ListItem', position: 3, name: 'Charholi', item: 'https://propsmart.co.in/flats-in-charholi' },
                { '@type': 'ListItem', position: 4, name: 'Jhamtani Gateway of Europe', item: CANONICAL_URL }
            ]
        }
    ];

    const handleLeadSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !phone.trim()) return;
        setSubmitting(true);
        try {
            await fetch('/api/leads', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: name.trim(),
                    phone: phone.trim(),
                    projectTitle: 'Jhamtani Gateway of Europe, Charholi',
                    projectSlug: 'jhamtani-gateway-of-europe-charholi',
                    message: `Interested in ${preferredConfig} at Jhamtani Gateway of Europe, Charholi`,
                    source: 'standalone-seo-page'
                })
            });
            setSubmitted(true);
        } catch {
            setSubmitted(true);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col relative selection:bg-sky-500 selection:text-white">
            <WaterAmbientBackground />
            <SEO
                title="Jhamtani Gateway of Europe, Charholi, Pune | 2 & 3 BHK Price, Carpet Area & Floor Plans (0% Brokerage)"
                description="Explore Jhamtani Gateway of Europe at Pathare Chowk, Charholi Budruk, Pune by Jhamtani Group. 8–10 acre European-themed township with 2 & 3 BHK residences starting ₹60 Lakh*, 20–40+ amenities, and 0% buyer brokerage."
                canonical={CANONICAL_URL}
                keywords={[
                    'Jhamtani Gateway of Europe',
                    'Jhamtani Gateway of Europe Charholi',
                    'Jhamtani Gateway of Europe Pune price',
                    'Jhamtani Gateway of Europe floor plan',
                    '2 BHK flats in Charholi Pune',
                    '3 BHK flats in Charholi Pune',
                    'Jhamtani Group Charholi new launch',
                    '0% brokerage flats Charholi'
                ]}
                jsonLd={jsonLd}
            />

            <PortalNavbar variant="colored" />

            <main className="flex-1 pt-28 pb-16 px-4 relative z-10">
                <div className="max-w-6xl mx-auto space-y-10">
                    {/* Breadcrumb */}
                    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                        <Link to="/" className="hover:text-sky-600 transition-colors">Home</Link>
                        <span>/</span>
                        <Link to="/properties-in-pune" className="hover:text-sky-600 transition-colors">Pune</Link>
                        <span>/</span>
                        <Link to="/flats-in-charholi" className="hover:text-sky-600 transition-colors">Charholi</Link>
                        <span>/</span>
                        <span className="text-slate-900 font-semibold">Jhamtani Gateway of Europe</span>
                    </nav>

                    {/* Hero Card */}
                    <article className="bg-slate-950 text-white rounded-3xl p-8 md:p-12 shadow-xl border border-slate-800 relative overflow-hidden">
                        <div className="relative z-10 max-w-4xl space-y-6">
                            <div className="flex flex-wrap items-center gap-3">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold uppercase tracking-wider">
                                    <ShieldCheck className="w-3.5 h-3.5" /> 0% Brokerage • Direct Builder Desk
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-bold uppercase tracking-wider">
                                    <Sparkles className="w-3.5 h-3.5" /> European-Themed Township
                                </span>
                            </div>

                            <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">
                                Jhamtani Gateway of Europe, Charholi, Pune
                            </h1>

                            <p className="text-slate-300 text-base md:text-lg leading-relaxed max-w-3xl">
                                An expansive ~8–10 acre European-inspired residential township by <strong className="text-white">Jhamtani Group</strong> at Pathare Chowk, Charholi Budruk. Featuring high-rise towers (3P + 22–24 floors) with thoughtfully planned 2 &amp; 3 BHK residences, grand arrival courts, and 20–40+ lifestyle amenities.
                            </p>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                                <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                                    <div className="text-xs text-slate-400 uppercase font-semibold">Indicative Price</div>
                                    <div className="text-lg md:text-xl font-black text-amber-300 mt-1">₹60 Lakh* Onwards</div>
                                </div>
                                <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                                    <div className="text-xs text-slate-400 uppercase font-semibold">Configurations</div>
                                    <div className="text-lg md:text-xl font-black text-white mt-1">2 &amp; 3 BHK Homes</div>
                                </div>
                                <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                                    <div className="text-xs text-slate-400 uppercase font-semibold">Land Parcel</div>
                                    <div className="text-lg md:text-xl font-black text-white mt-1">~8 – 10 Acres</div>
                                </div>
                                <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                                    <div className="text-xs text-slate-400 uppercase font-semibold">Location</div>
                                    <div className="text-lg md:text-xl font-black text-emerald-300 mt-1">Charholi Budruk</div>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-3 pt-2">
                                <a
                                    href="#inquiry-form"
                                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold transition-colors"
                                >
                                    Get Cost Sheet &amp; Floor Plans <ArrowRight className="w-4 h-4" />
                                </a>
                                <a
                                    href="https://wa.me/917744009295?text=Hi%2C%20I%20would%20like%20details%20and%20floor%20plans%20for%20Jhamtani%20Gateway%20of%20Europe%2C%20Charholi."
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors"
                                >
                                    <MessageCircle className="w-4 h-4" /> WhatsApp Direct Desk
                                </a>
                                <a
                                    href="tel:+917744009295"
                                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors"
                                >
                                    <Phone className="w-4 h-4" /> +91 77440 09295
                                </a>
                            </div>
                        </div>
                    </article>

                    {/* Configurations & Pricing Table */}
                    <section className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-slate-200">
                        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
                            <div>
                                <h2 className="text-2xl md:text-3xl font-black text-slate-900">
                                    Configurations, Carpet Area &amp; Indicative Pricing
                                </h2>
                                <p className="text-slate-600 mt-1">
                                    Planned 2 &amp; 3 BHK layouts with zero-wastage floor plans across high-rise towers.
                                </p>
                            </div>
                            <span className="text-xs font-semibold text-sky-700 bg-sky-50 border border-sky-200 px-3 py-1.5 rounded-lg">
                                0% Buyer Brokerage Guaranteed
                            </span>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                                        <th className="py-3.5 px-4">Typology</th>
                                        <th className="py-3.5 px-4">Carpet Area (Approx.)</th>
                                        <th className="py-3.5 px-4">Indicative All-Inclusive Price*</th>
                                        <th className="py-3.5 px-4">Availability</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-sm">
                                    {CONFIGURATIONS.map((row) => (
                                        <tr key={row.typology} className="hover:bg-slate-50">
                                            <td className="py-4 px-4 font-bold text-slate-900">{row.typology}</td>
                                            <td className="py-4 px-4 text-slate-700">{row.carpetArea}</td>
                                            <td className="py-4 px-4 font-bold text-emerald-700">{row.indicativePrice}</td>
                                            <td className="py-4 px-4 text-slate-600">{row.status}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <p className="text-xs text-slate-500 mt-4">
                            *Indicative launch estimates. Final all-inclusive pricing varies by floor rise, orientation, and tower phase. Request the live developer cost sheet before booking.
                        </p>
                    </section>

                    {/* Amenities + Connectivity Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <section className="lg:col-span-2 bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200">
                            <h2 className="text-2xl font-black text-slate-900 mb-6">
                                European-Inspired Amenities &amp; Township Planning
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {AMENITIES.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <div key={item.title} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex gap-3.5">
                                            <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
                                                <Icon className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-slate-900 text-sm">{item.title}</h3>
                                                <p className="text-xs text-slate-600 mt-1">{item.desc}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        <section className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200">
                            <h2 className="text-2xl font-black text-slate-900 mb-2 flex items-center gap-2">
                                <Compass className="w-5 h-5 text-sky-600" /> Charholi Connectivity
                            </h2>
                            <p className="text-xs text-slate-500 mb-5 flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5" /> Pathare Chowk, Charholi Budruk, Pune 412105
                            </p>
                            <ul className="space-y-3">
                                {CONNECTIVITY.map((c) => (
                                    <li key={c.place} className="flex items-center justify-between text-sm py-2 border-b border-slate-100 last:border-0">
                                        <span className="text-slate-700 font-medium">{c.place}</span>
                                        <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-full">
                                            <Clock className="w-3 h-3" /> {c.time}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    </div>

                    {/* MahaRERA Transparency & Lead Form */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <section className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200 flex flex-col justify-between space-y-6">
                            <div className="space-y-4">
                                <div className="inline-flex items-center gap-2 text-emerald-700 font-bold text-xs uppercase tracking-wider">
                                    <ShieldCheck className="w-4 h-4" /> MahaRERA &amp; Buyer Protection
                                </div>
                                <h2 className="text-2xl font-black text-slate-900">
                                    Verify Official MahaRERA Credentials Before Booking
                                </h2>
                                <p className="text-sm text-slate-600 leading-relaxed">
                                    For newly launched phases, MahaRERA registration numbers update dynamically per phase on the official Maharashtra RERA portal. Always verify the specific phase registration, sanctioned plans, and promoter details on{' '}
                                    <a
                                        href="https://maharera.maharashtra.gov.in/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sky-600 font-semibold underline"
                                    >
                                        maharera.maharashtra.gov.in
                                    </a>{' '}
                                    prior to signing any agreement.
                                </p>
                                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-sm space-y-1">
                                    <div className="font-bold text-slate-900">Authorized Channel Advisory Partner</div>
                                    <div className="text-slate-600">PROPSMART REALTY • MahaRERA Agent Reg: <strong>{PROPSMART_RERA.number}</strong></div>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-3 text-sm font-semibold">
                                <Link to="/verify-rera" className="text-sky-600 hover:underline inline-flex items-center gap-1">
                                    MahaRERA Verification Desk <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                                <span className="text-slate-300">•</span>
                                <Link to="/builder/jhamtani-group" className="text-sky-600 hover:underline">
                                    More Jhamtani Group Projects
                                </Link>
                                <span className="text-slate-300">•</span>
                                <Link to="/flats-in-charholi" className="text-sky-600 hover:underline">
                                    All Flats in Charholi
                                </Link>
                            </div>
                        </section>

                        <section id="inquiry-form" className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200">
                            <h2 className="text-2xl font-black text-slate-900 mb-2">
                                Request Brochure, Floor Plans &amp; Site Visit
                            </h2>
                            <p className="text-sm text-slate-600 mb-6">
                                Connect directly with the builder sales desk with 100% zero brokerage.
                            </p>

                            {submitted ? (
                                <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-2">
                                    <div className="flex items-center gap-2 font-bold text-lg">
                                        <CheckCircle2 className="w-5 h-5 text-emerald-600" /> Request Received
                                    </div>
                                    <p className="text-sm">
                                        Our direct sales desk will share the latest Jhamtani Gateway of Europe cost sheet and floor plans shortly.
                                    </p>
                                </div>
                            ) : (
                                <form onSubmit={handleLeadSubmit} className="space-y-4">
                                    <div>
                                        <label htmlFor="jge-name" className="block text-xs font-bold uppercase text-slate-600 mb-1">
                                            Full Name
                                        </label>
                                        <input
                                            id="jge-name"
                                            type="text"
                                            required
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="Enter your full name"
                                            className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="jge-phone" className="block text-xs font-bold uppercase text-slate-600 mb-1">
                                            Phone / WhatsApp Number
                                        </label>
                                        <input
                                            id="jge-phone"
                                            type="tel"
                                            required
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            placeholder="+91 98XXXXXXXX"
                                            className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="jge-config" className="block text-xs font-bold uppercase text-slate-600 mb-1">
                                            Preferred Configuration
                                        </label>
                                        <select
                                            id="jge-config"
                                            value={preferredConfig}
                                            onChange={(e) => setPreferredConfig(e.target.value)}
                                            className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none text-sm bg-white"
                                        >
                                            <option value="2 BHK">2 BHK (566 – 714 sq. ft.)</option>
                                            <option value="3 BHK">3 BHK (892 – 1,100 sq. ft.)</option>
                                        </select>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold transition-colors disabled:opacity-60"
                                    >
                                        {submitting ? 'Submitting...' : 'Request Official Cost Sheet (0% Brokerage)'}
                                    </button>
                                </form>
                            )}
                        </section>
                    </div>

                    {/* FAQs */}
                    <section className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-slate-200">
                        <h2 className="text-2xl md:text-3xl font-black text-slate-900 mb-6">
                            Frequently Asked Questions — Jhamtani Gateway of Europe, Charholi
                        </h2>
                        <div className="divide-y divide-slate-200">
                            {FAQS.map((faq, idx) => {
                                const isOpen = openFaq === idx;
                                return (
                                    <div key={faq.question} className="py-4">
                                        <button
                                            type="button"
                                            onClick={() => setOpenFaq(isOpen ? null : idx)}
                                            className="w-full flex items-center justify-between text-left gap-4 font-bold text-slate-900 hover:text-sky-700 transition-colors"
                                            aria-expanded={isOpen}
                                        >
                                            <span>{faq.question}</span>
                                            {isOpen ? <ChevronUp className="w-5 h-5 shrink-0" /> : <ChevronDown className="w-5 h-5 shrink-0" />}
                                        </button>
                                        {isOpen && (
                                            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                                                {faq.answer}
                                            </p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default JhamtaniGatewayOfEurope;
