
import React, { useMemo } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import PortalNavbar from '../components/Portal/Navbar';
import Footer from '../components/Portal/Footer';
import SEO from '../components/SEO';
import { Building2, MapPin, Trophy, ExternalLink } from 'lucide-react';
import TrustScore from '../components/Portal/TrustScore';
import { resolveBuilderLogo } from '../utils/builderUtils';
import { getResilientFallbackImage } from '../utils/imageUtils';
import { getAllInclusivePricing } from '../utils/pricingUtils';

const LEGACY_BUILDER_REDIRECTS: Record<string, string> = {
    'kasturi-developers': '/builder/kasturi-housing',
    'vilas-javdekar-developer': '/builder/vilas-javdekar-developers',
    'pride-group': '/builder/pride-purple-group',
    'runwal-realty': '/builder/runwal-group',
    'hiranandani-communities': '/builder/hiranandani-group',
    'the-renowned-architect-arco': '/directory?view=builders',
    'architect-hafeez-contractor': '/directory?view=builders'
};

const BuilderDetails = () => {
    const { slug } = useParams<{ slug: string }>();
    const { builders, projects } = useData();

    const builder = useMemo(() => {
        return builders.find(b => b.slug === slug);
    }, [builders, slug]);

    // Robust filtering logic: check builderId against id OR name, and cross-reference brands like Joyville
    const builderProjects = useMemo(() => {
        if (!builder) return [];
        if (builder.id === 'b-shapoorji') {
            return projects.filter(p => p.builderId === 'b-shapoorji' || p.builderId === 'b-joyville');
        }
        if (builder.id === 'b-joyville') {
            return projects.filter(p => p.builderId === 'b-joyville' || p.title.toLowerCase().includes('joyville') || p.slug.toLowerCase().includes('joyville'));
        }
        return projects.filter(p => p.builderId === builder.id || p.builderId === builder.name);
    }, [builder, projects]);

    if (slug && LEGACY_BUILDER_REDIRECTS[slug]) {
        return <Navigate to={LEGACY_BUILDER_REDIRECTS[slug]} replace />;
    }

    if (!builder) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <SEO
                    title="Builder Not Found | PROPSMART REALTY"
                    description="The requested real estate developer profile could not be found on PROPSMART REALTY."
                    noIndex={true}
                />
                <div className="text-center">
                    <h2 className="text-2xl font-bold mb-2">Builder Not Found</h2>
                    <Link to="/" className="text-blue-600 hover:underline">Return Home</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
            <SEO
                title={`${builder.name} - Projects in Pune & Maharashtra | Direct Builder Pricing`}
                description={builder.description || `Explore all residential township projects and luxury apartments by ${builder.name} in Pune & Maharashtra. 100% Zero Brokerage with authorized sales partner.`}
                canonical={`https://propsmart.co.in/builder/${builder.slug}`}
                openGraph={{
                    type: 'profile',
                    image: builder.logo
                }}
                jsonLd={[
                    {
                        "@context": "https://schema.org",
                        "@type": "Organization",
                        "name": builder.name,
                        "url": `https://propsmart.co.in/builder/${builder.slug}`,
                        "logo": builder.logo,
                        "description": builder.description,
                        "sameAs": builder.website ? [builder.website] : undefined,
                        "foundingDate": builder.establishedYear ? builder.establishedYear.toString() : undefined,
                        "address": {
                            "@type": "PostalAddress",
                            "addressLocality": "Pune",
                            "addressRegion": "Maharashtra",
                            "addressCountry": "IN"
                        },
                        "contactPoint": {
                            "@type": "ContactPoint",
                            "telephone": "+91-7744009295",
                            "contactType": "sales",
                            "areaServed": ["Pune", "Mumbai", "Maharashtra"]
                        },
                        "aggregateRating": {
                            "@type": "AggregateRating",
                            "ratingValue": builder.trustScore ? (Math.min(5, Math.max(4.2, builder.trustScore / 20))).toFixed(1) : "4.8",
                            "reviewCount": builder.totalProjects ? Math.max(25, builder.totalProjects * 6).toString() : "48",
                            "bestRating": "5",
                            "worstRating": "1"
                        }
                    },
                    {
                        "@context": "https://schema.org",
                        "@type": "BreadcrumbList",
                        "itemListElement": [
                            {
                                "@type": "ListItem",
                                "position": 1,
                                "name": "Home",
                                "item": "https://propsmart.co.in"
                            },
                            {
                                "@type": "ListItem",
                                "position": 2,
                                "name": "Developers",
                                "item": "https://propsmart.co.in/directory?view=builders"
                            },
                            {
                                "@type": "ListItem",
                                "position": 3,
                                "name": builder.name,
                                "item": `https://propsmart.co.in/builder/${builder.slug}`
                            }
                        ]
                    },
                    {
                        "@context": "https://schema.org",
                        "@type": "FAQPage",
                        "mainEntity": [
                            {
                                "@type": "Question",
                                "name": `Are residential projects by ${builder.name} MahaRERA approved?`,
                                "acceptedAnswer": {
                                    "@type": "Answer",
                                    "text": `Yes, all ongoing and new residential developments by ${builder.name} featured on PROPSMART REALTY are 100% MahaRERA compliant with official registration credentials.`
                                }
                            },
                            {
                                "@type": "Question",
                                "name": `Can I buy directly from ${builder.name} with 100% Zero Brokerage?`,
                                "acceptedAnswer": {
                                    "@type": "Answer",
                                    "text": `Yes. Homebuyers pay 0% brokerage or agent commissions. PROPSMART REALTY connects you directly to the official sales lounge of ${builder.name} with direct developer pricing and inventory allocation.`
                                }
                            },
                            {
                                "@type": "Question",
                                "name": `How many projects has ${builder.name} developed in Pune & Maharashtra?`,
                                "acceptedAnswer": {
                                    "@type": "Answer",
                                    "text": `${builder.name} has a proven development portfolio of ${builder.totalProjects || 10}+ projects, including ${builder.ongoingProjects || 3} ongoing developments across prime Pune and Maharashtra micro-markets.`
                                }
                            },
                            {
                                "@type": "Question",
                                "name": `How do I arrange a direct developer site visit to ${builder.name} projects?`,
                                "acceptedAnswer": {
                                    "@type": "Answer",
                                    "text": `You can schedule an authorized VIP developer site visit with complimentary cab pickup to any ${builder.name} development through PROPSMART REALTY via WhatsApp or direct phone consultation.`
                                }
                            }
                        ]
                    }
                ]}
            />
            <PortalNavbar />

            {/* Hero */}
            <div className="h-[300px] w-full relative">
                <img
                    src={builder.heroImage || 'https://keystoneliv.com/public/uploads/property/QQmMk6MksfNeJOsNyWH7z6Sry9x5MXzEGBPiWPLv.webp'}
                    alt={builder.name}
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-slate-900/70" />
                <div className="absolute bottom-0 left-0 w-full p-8">
                    <div className="max-w-7xl mx-auto flex items-end gap-6">
                        <div className="w-32 h-32 bg-white rounded-xl p-2 shadow-lg -mb-12 relative z-10 flex items-center justify-center">
                            {resolveBuilderLogo(builder) ? (
                                <img
                                    src={resolveBuilderLogo(builder)}
                                    alt={builder.name}
                                    className="w-full h-full object-contain"
                                />
                            ) : (
                                <div className="w-full h-full bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg flex flex-col items-center justify-center p-2 border border-slate-200/80 text-center">
                                    <Building2 className="w-8 h-8 text-sky-600 mb-1" />
                                    <span className="text-xs font-black text-slate-800 leading-tight line-clamp-2">
                                        {builder.name}
                                    </span>
                                </div>
                            )}
                        </div>
                        <div className="text-white pb-2">
                            <div className="flex items-center gap-2.5 sm:gap-3 mb-2 flex-wrap">
                                <h1 className="text-4xl font-bold">{builder.name}</h1>
                                <span className="bg-emerald-500 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-sm">
                                    0% Brokerage
                                </span>
                                <span className="bg-amber-500 text-slate-900 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-sm">
                                    Buy Directly with Builder
                                </span>
                                {builder.isVerified && (
                                    <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-sm">
                                        <Trophy className="w-3 h-3 text-yellow-300" /> Verified
                                    </span>
                                )}
                            </div>
                            <p className="text-gray-300 max-w-2xl">{builder.description}</p>
                            <div className="flex flex-wrap items-center gap-3 mt-4">
                                {builder.mobile && (
                                    <a href={`tel:${builder.mobile}`} className="inline-block bg-white/10 hover:bg-white/20 backdrop-blur text-white font-semibold px-4 py-2 rounded-lg transition-colors border border-white/20">
                                        Developer Sales Desk: {builder.mobile}
                                    </a>
                                )}
                                {builder.website && (
                                    <a 
                                        href={builder.website} 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 backdrop-blur text-white font-semibold px-4 py-2 rounded-lg transition-colors border border-white/20 hover:border-sky-400"
                                    >
                                        <ExternalLink className="w-4 h-4 text-sky-400" />
                                        <span>Official Website</span>
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 pt-20 pb-12">
                {/* Direct Developer Sales Partner Banner */}
                <div className="mb-8 p-5 rounded-2xl bg-gradient-to-r from-emerald-950 via-slate-900 to-emerald-950 text-white flex flex-col md:flex-row items-center justify-between gap-4 border border-emerald-500/25 shadow-lg">
                    <div className="flex items-center gap-3">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
                        <div>
                            <span className="font-black text-sm text-emerald-300 uppercase tracking-wide">Authorized Developer Sales Partner:</span>
                            <span className="text-xs text-slate-200 ml-2">All {builder.name} projects on PROPSMART REALTY are 100% Brokerage Free with official pricing.</span>
                        </div>
                    </div>
                    <span className="text-xs font-black bg-amber-500/20 text-amber-300 border border-amber-500/30 px-3.5 py-1 rounded-full shrink-0 uppercase tracking-wider">
                        0% Brokerage Guaranteed
                    </span>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-12">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 col-span-2 md:col-span-1 transform hover:scale-105 transition-transform duration-300">
                        <p className="text-gray-500 text-sm mb-1 font-bold uppercase tracking-wide">Trust Score</p>
                        <TrustScore score={builder.trustScore || 8.5} showLabel={false} size="lg" />
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <p className="text-gray-500 text-sm mb-1 font-bold uppercase tracking-wide">Experience</p>
                        <p className="text-2xl font-bold text-slate-800">{builder.experience || (new Date().getFullYear() - builder.establishedYear)} Years</p>
                        <p className="text-xs text-slate-400">Since {builder.establishedYear}</p>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <p className="text-gray-500 text-sm mb-1">Total Projects</p>
                        <p className="text-2xl font-bold text-slate-800">{builder.totalProjects}</p>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <p className="text-gray-500 text-sm mb-1">Active Projects</p>
                        <p className="text-2xl font-bold text-slate-800">{builder.ongoingProjects}</p>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                        <p className="text-gray-500 text-sm mb-1">Cities</p>
                        <p className="text-2xl font-bold text-slate-800">{builder.locations.length}+</p>
                    </div>
                </div>

                {/* Projects List */}
                <h2 className="text-2xl font-bold mb-6">Projects by {builder.name}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {builderProjects.map(project => (
                        <Link
                            to={`/project/${project.slug || project.id}`}
                            key={project.id}
                            className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100"
                        >
                            <div className="relative h-48 overflow-hidden">
                                <img
                                    src={project.image || getResilientFallbackImage(project.id)}
                                    alt={project.title}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    onError={(e) => {
                                        e.currentTarget.src = getResilientFallbackImage(project.id);
                                    }}
                                />
                                <div className="absolute top-4 left-4">
                                    <span className="bg-white/90 backdrop-blur text-xs font-bold px-2 py-1 rounded text-slate-800 uppercase">
                                        {project.status}
                                    </span>
                                </div>
                            </div>

                            <div className="p-5">
                                <h3 className="text-xl font-bold text-slate-900 mb-1 group-hover:text-blue-600 transition-colors">
                                    {project.title}
                                </h3>
                                <div className="flex items-center gap-2 text-gray-500 text-sm mb-4">
                                    <MapPin className="w-4 h-4" />
                                    {project.location}
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                                    <div>
                                        <p className="text-[10px] text-emerald-700 font-bold uppercase tracking-wide">All-Inclusive Price</p>
                                        <p className="font-bold text-slate-900 text-sm">{getAllInclusivePricing(project.exactPrice, project.priceRange).allInclusiveDisplay}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">Configuration</p>
                                        <p className="font-medium text-slate-700">{(project.configurations && project.configurations[0]) || '2 BHK'}+</p>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

            </div>

            <Footer />
        </div>
    );
};

export default BuilderDetails;
