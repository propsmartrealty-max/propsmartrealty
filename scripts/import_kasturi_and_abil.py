#!/usr/bin/env python3
"""
Import and harmonize all official Kasturi Housing projects from https://kasturi.com/
and Castel Royalé Tower Nine by ABIL Group from https://castelroyalet9.abilgroup.com/.

Updates:
- src/data/mockData.ts (LOCATIONS, BUILDERS, PROJECTS)
- src/data/buildersData.ts
- src/data/featuredProjects.ts
- public/images/qr/<RERA_ID>-qr.svg
- migrations/0009_kasturi_and_abil_sync.sql
"""

import json
import os
import re
import qrcode
import qrcode.image.svg

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MOCK_DATA_PATH = os.path.join(BASE_DIR, "src/data/mockData.ts")
BUILDERS_DATA_PATH = os.path.join(BASE_DIR, "src/data/buildersData.ts")
FEATURED_DATA_PATH = os.path.join(BASE_DIR, "src/data/featuredProjects.ts")
QR_DIR = os.path.join(BASE_DIR, "public/images/qr")
MIGRATION_PATH = os.path.join(BASE_DIR, "migrations/0009_kasturi_and_abil_sync.sql")

os.makedirs(QR_DIR, exist_ok=True)


def make_specs(carpet_range: str, structure: str, flooring: str):
    return [
        {"label": "Structure", "value": structure},
        {"label": "Flooring", "value": flooring},
        {"label": "Kitchen", "value": "Granite / Quartz Kitchen Platform with SS Sink & Piped Gas Provision"},
        {"label": "Bathrooms", "value": "Imported Kohler / Grohe / Villeroy & Boch CP & Sanitaryware"},
        {"label": "Electrical", "value": "Concealed Fire-Resistant Copper Wiring with Legrand / Schneider Switches"},
        {"label": "Carpet Range", "value": carpet_range},
    ]


OFFICIAL_PROJECTS = [
    {
        "id": "p-kasturi-apostrophe",
        "title": "Kasturi Apostrophe",
        "slug": "kasturi-apostrophe",
        "builderId": "b-kasturi",
        "location": "Hinjewadi",
        "city": "Pune",
        "priceRange": "₹88.00 L",
        "exactPrice": "₹88.00 L",
        "pricePerSqft": 12394,
        "configurations": ["2 BHK"],
        "configurationDetails": [
            {
                "type": "2 BHK",
                "carpetArea": "642 sq.ft. + 68 sq.ft. Balcony Terrace (710 sq.ft. total)",
                "priceRange": "₹88.00 L",
            }
        ],
        "status": "Under Construction",
        "type": "Residential",
        "possessionDate": "in 2027",
        "image": "https://kasturi.com/images/projects-apostrophe-hinjawadi/hero-render.jpg",
        "heroImage": "https://kasturi.com/images/projects-apostrophe-hinjawadi/hero-render.jpg",
        "images": [
            "https://kasturi.com/images/projects-apostrophe-hinjawadi/hero-render.jpg",
            "https://kasturi.com/images/projects-apostrophe-hinjawadi/inside-livingroom.jpg",
            "https://kasturi.com/images/projects-apostrophe-hinjawadi/config-interior.jpg",
            "https://kasturi.com/images/projects-apostrophe-hinjawadi/kids_play.png",
        ],
        "lat": 18.582635,
        "lng": 73.689333,
        "reraId": "P52100080628",
        "website": "https://kasturi.com/projects/the-apostrophe-hinjawadi",
        "verificationStatus": "Verified",
        "verificationSource": "https://maharera.maharashtra.gov.in/?rera=P52100080628",
        "description": (
            "Quintessential. Modern. Yours. Apostrophe Hinjawadi by Kasturi Housing offers "
            "contemporary 2 BHK residences in Hinjawadi Phase 3, Pune. Designed around modern "
            "routines with polished porcelain flooring, centrally air-conditioned spaces, elegant "
            "false ceilings, and a 68 sq.ft. balcony terrace alongside 642 sq.ft. flat carpet area.\n\n"
            "MahaRERA registered (Tower A: P52100080628, Tower B: P52100048177) with 100% zero "
            "brokerage allotment through PROPSMART REALTY."
        ),
        "amenities": [
            "Swimming Pool",
            "Gymnasium",
            "Community Hall",
            "Indoor Games",
            "Clubhouse",
            "Kids Play Area",
            "24x7 Security",
            "Power Backup",
        ],
        "features": [
            "Swimming Pool",
            "Gymnasium",
            "Clubhouse",
            "Kids Play Area",
            "Indoor Games",
            "Community Hall",
        ],
        "highlights": [
            "Official Kasturi Housing development in Hinjawadi Phase 3",
            "642 sq.ft. RERA carpet + 68 sq.ft. balcony terrace",
            "Centrally air-conditioned spaces & polished porcelain flooring",
            "MahaRERA verified: Tower A P52100080628 & Tower B P52100048177",
        ],
        "specs": make_specs(
            "710 sq.ft. (642 sq.ft. Flat + 68 sq.ft. Balcony)",
            "Earthquake-Resistant RCC Framed Structure",
            "Polished Porcelain Flooring with Elegant False Ceilings",
        ),
        "heroImageAlt": "Kasturi Apostrophe Hinjawadi by Kasturi Housing in Pune",
        "imageAlt": "Kasturi Apostrophe Hinjawadi Phase 3 Residences",
        "seoKeywords": [
            "Kasturi Apostrophe Hinjawadi",
            "Apostrophe Hinjawadi Kasturi",
            "2 BHK in Hinjawadi Phase 3",
            "P52100080628",
            "P52100048177",
        ],
        "metaDescription": (
            "Explore Kasturi Apostrophe in Hinjawadi Phase 3, Pune. Contemporary 2 BHK homes "
            "(642 + 68 sq.ft.) with AC spaces & clubhouse. MahaRERA P52100080628 / P52100048177."
        ),
        "faqs": [
            {
                "question": "What are the MahaRERA numbers of Apostrophe Hinjawadi?",
                "answer": "Tower A is registered under P52100080628 and Tower B under P52100048177.",
            },
            {
                "question": "What is the carpet area of 2 BHK at Kasturi Apostrophe?",
                "answer": "The 2 BHK residences feature 642 sq.ft. flat carpet area plus a 68 sq.ft. balcony terrace.",
            },
            {
                "question": "Where is Kasturi Apostrophe located?",
                "answer": "It is located in Hinjawadi Phase 3, Pune, close to Rajiv Gandhi Infotech Park.",
            },
        ],
    },
    {
        "id": "p-kasturi-balmoral-hillside-baner",
        "title": "The Balmoral Hillside",
        "slug": "the-balmoral-hillside",
        "builderId": "b-kasturi",
        "location": "Baner",
        "city": "Pune",
        "priceRange": "₹5.84 Cr+",
        "exactPrice": "₹5.84 Cr",
        "pricePerSqft": 23490,
        "configurations": ["4.5 BHK", "5.5 BHK"],
        "configurationDetails": [
            {
                "type": "4.5 BHK (King)",
                "carpetArea": "2,486 sq.ft.",
                "priceRange": "Starting from ₹5.84 Cr*",
            },
            {
                "type": "5.5 BHK",
                "carpetArea": "On Request",
                "priceRange": "On Request",
            },
        ],
        "status": "Under Construction",
        "type": "Residential",
        "possessionDate": "Dec 2027",
        "image": "https://kasturi.com/images/projects-balmoral-hillside/Project-page-banner_1.jpg",
        "heroImage": "https://kasturi.com/images/projects-balmoral-hillside/Project-page-banner_1.jpg",
        "images": [
            "https://kasturi.com/images/projects-balmoral-hillside/Project-page-banner_1.jpg",
            "https://kasturi.com/images/projects-balmoral-hillside/hill1.png",
            "https://kasturi.com/images/projects-balmoral-hillside/am1.png",
            "https://kasturi.com/images/projects-balmoral-hillside/am2.png",
            "https://kasturi.com/images/projects-balmoral-hillside/am3.png",
            "https://kasturi.com/images/projects-balmoral-hillside/am4.png",
            "https://kasturi.com/images/projects-balmoral-hillside/am5.png",
            "https://kasturi.com/images/projects-balmoral-hillside/am6.png",
        ],
        "floorPlans": [
            "https://kasturi.com/images/projects-balmoral-hillside/config-1.png",
        ],
        "lat": 18.5622,
        "lng": 73.7768,
        "reraId": "P52100052022",
        "website": "https://kasturi.com/projects/the-balmoral-hillside",
        "verificationStatus": "Verified",
        "verificationSource": "https://maharera.maharashtra.gov.in/?rera=P52100052022",
        "description": (
            "Your Palace by the Hills. The Balmoral Hillside by Kasturi Housing offers "
            "limited-edition 4.5 & 5.5-bed ultra-luxury residences in one of Baner's most "
            "prestigious stretches, featuring private decks with sweeping verdant hill views.\n\n"
            "4.5 BHK (King) residences span 2,486 sq.ft. carpet area starting from ₹5.84 Cr*. "
            "MahaRERA registered (Tower A: P52100052022, Tower B: P52100046444)."
        ),
        "amenities": [
            "Swimming Pool & Kids Pool",
            "Indoor Badminton Court",
            "Squash Court",
            "Gymnasium",
            "Table Tennis",
            "Community Centre",
        ],
        "features": [
            "Swimming Pool & Kids Pool",
            "Indoor Badminton Court",
            "Squash Court",
            "Gymnasium",
            "Private Hill-View Decks",
        ],
        "highlights": [
            "Limited-edition 4.5 & 5.5 BHK residences in prime Baner",
            "2,486 sq.ft. RERA carpet area starting from ₹5.84 Cr*",
            "Sweeping hill views from private decks",
            "MahaRERA verified: Tower A P52100052022 & Tower B P52100046444",
        ],
        "specs": make_specs(
            "2,486 sq.ft.",
            "High-Rise RCC Shear Wall Structure",
            "Imported Italian Marble in Living, Dining & Master Suites",
        ),
        "heroImageAlt": "The Balmoral Hillside by Kasturi Housing in Baner, Pune",
        "imageAlt": "The Balmoral Hillside Baner Luxury Residences",
        "seoKeywords": [
            "The Balmoral Hillside Baner",
            "Kasturi Balmoral Hillside price",
            "4.5 BHK in Baner Pune",
            "P52100052022",
            "P52100046444",
        ],
        "metaDescription": (
            "The Balmoral Hillside by Kasturi Housing in Baner, Pune. Limited-edition 4.5 & 5.5 BHK "
            "palatial residences (2,486 sq.ft.) starting ₹5.84 Cr*. MahaRERA P52100052022."
        ),
        "faqs": [
            {
                "question": "What is the starting price and size at The Balmoral Hillside?",
                "answer": "The 4.5 BHK (King) residence is 2,486 sq.ft. carpet area starting from ₹5.84 Cr* (floor rise, taxes & duties extra).",
            },
            {
                "question": "What are the MahaRERA numbers for The Balmoral Hillside?",
                "answer": "Tower A is P52100052022 and Tower B is P52100046444.",
            },
        ],
    },
    {
        "id": "p-balmoral-riverside-balewadi",
        "title": "The Balmoral Riverside",
        "slug": "the-balmoral-riverside",
        "builderId": "b-kasturi",
        "location": "Balewadi",
        "city": "Pune",
        "priceRange": "₹2.77 Cr - ₹3.88 Cr+",
        "exactPrice": "₹2.77 Cr",
        "pricePerSqft": 20116,
        "configurations": ["3 BHK", "4 BHK"],
        "configurationDetails": [
            {
                "type": "3 BHK",
                "carpetArea": "1,377 sq.ft.",
                "priceRange": "Starting from ₹2.77 Cr*",
            },
            {
                "type": "4 BHK",
                "carpetArea": "1,851 sq.ft.",
                "priceRange": "Starting from ₹3.88 Cr*",
            },
        ],
        "status": "Under Construction",
        "type": "Residential",
        "possessionDate": "Dec 2027",
        "image": "https://kasturi.com/images/projects-balmoral-riverside/riverside-banner.jpg",
        "heroImage": "https://kasturi.com/images/projects-balmoral-riverside/riverside-banner.jpg",
        "images": [
            "https://kasturi.com/images/projects-balmoral-riverside/riverside-banner.jpg",
            "https://kasturi.com/images/projects-balmoral-riverside/river1.png",
            "https://kasturi.com/images/projects-balmoral-riverside/am1.png",
            "https://kasturi.com/images/projects-balmoral-riverside/am2.png",
            "https://kasturi.com/images/projects-balmoral-riverside/am3.png",
            "https://kasturi.com/images/projects-balmoral-riverside/am4.png",
            "https://kasturi.com/images/projects-balmoral-riverside/am5.png",
            "https://kasturi.com/images/projects-balmoral-riverside/am6.png",
        ],
        "floorPlans": [
            "https://kasturi.com/images/projects-balmoral-riverside/config-1.png",
            "https://kasturi.com/images/projects-balmoral-riverside/config-2.png",
        ],
        "lat": 18.5794,
        "lng": 73.7675,
        "reraId": "P52100052436",
        "website": "https://kasturi.com/projects/the-balmoral-riverside",
        "verificationStatus": "Verified",
        "verificationSource": "https://maharera.maharashtra.gov.in/?rera=P52100052436",
        "description": (
            "A Riverside Fortress in Balewadi. The Balmoral Riverside by Kasturi Housing offers "
            "limited-edition 3 & 4 BHK residences minutes away from Balewadi High Street's fine dining, "
            "business hubs, and lifestyle destinations.\n\n"
            "3 BHK residences span 1,377 sq.ft. (from ₹2.77 Cr*) and 4 BHK residences span 1,851 sq.ft. "
            "(from ₹3.88 Cr*). MahaRERA registered: Tower A P52100052436, Tower B P52100048216, "
            "Tower C P52100028816, Tower D P52100028803."
        ),
        "amenities": [
            "Swimming Pool & Kids Pool",
            "Indoor Badminton Court",
            "Squash Court",
            "Gymnasium",
            "Table Tennis",
            "Community Centre",
        ],
        "features": [
            "Swimming Pool & Kids Pool",
            "Indoor Badminton Court",
            "Squash Court",
            "Gymnasium",
            "Riverside Living in Balewadi",
        ],
        "highlights": [
            "Limited-edition 3 & 4 BHK riverside residences in Balewadi",
            "3 BHK (1,377 sq.ft.) from ₹2.77 Cr* & 4 BHK (1,851 sq.ft.) from ₹3.88 Cr*",
            "Minutes from Balewadi High Street & Pune-Mumbai Expressway",
            "MahaRERA verified across Towers A–D (P52100052436 / P52100048216 / P52100028816 / P52100028803)",
        ],
        "specs": make_specs(
            "1,377 - 1,851 sq.ft.",
            "Earthquake-Resistant RCC Shear Wall Structure",
            "Imported Marble & Engineered Wooden Flooring",
        ),
        "heroImageAlt": "The Balmoral Riverside by Kasturi Housing in Balewadi, Pune",
        "imageAlt": "The Balmoral Riverside Balewadi Architecture",
        "seoKeywords": [
            "The Balmoral Riverside Balewadi",
            "Kasturi Balmoral Riverside price",
            "3 BHK 4 BHK Balewadi",
            "P52100052436",
        ],
        "metaDescription": (
            "The Balmoral Riverside by Kasturi Housing in Balewadi, Pune. 3 BHK (1,377 sq.ft., ₹2.77 Cr*) "
            "& 4 BHK (1,851 sq.ft., ₹3.88 Cr*). MahaRERA P52100052436."
        ),
        "faqs": [
            {
                "question": "What configurations and prices are available at The Balmoral Riverside?",
                "answer": "3 BHK (1,377 sq.ft.) starts from ₹2.77 Cr* and 4 BHK (1,851 sq.ft.) starts from ₹3.88 Cr*.",
            },
            {
                "question": "What are the MahaRERA numbers of The Balmoral Riverside?",
                "answer": "Tower A: P52100052436, Tower B: P52100048216, Tower C: P52100028816, Tower D: P52100028803.",
            },
        ],
    },
    {
        "id": "p-kasturi-the-balmoral-towers",
        "title": "Kasturi The Balmoral Towers",
        "slug": "kasturi-the-balmoral-towers",
        "builderId": "b-kasturi",
        "location": "Balewadi",
        "city": "Pune",
        "priceRange": "₹2.37 Cr - ₹3.04 Cr+",
        "exactPrice": "₹2.37 Cr",
        "pricePerSqft": 17211,
        "configurations": ["3 BHK", "4 BHK"],
        "configurationDetails": [
            {
                "type": "3 BHK",
                "carpetArea": "1,377 sq.ft.",
                "priceRange": "Starting from ₹2.37 Cr*",
            },
            {
                "type": "4 BHK",
                "carpetArea": "1,851 sq.ft.",
                "priceRange": "Starting from ₹3.04 Cr*",
            },
        ],
        "status": "Under Construction",
        "type": "Residential",
        "possessionDate": "Dec 2027",
        "image": "https://kasturi.com/images/projects-balmoral-tower/tower-banner.png",
        "heroImage": "https://kasturi.com/images/projects-balmoral-tower/tower-banner.png",
        "images": [
            "https://kasturi.com/images/projects-balmoral-tower/tower-banner.png",
            "https://kasturi.com/images/projects-balmoral-tower/tower1.png",
            "https://kasturi.com/images/projects-balmoral-tower/am1.png",
            "https://kasturi.com/images/projects-balmoral-tower/am2.png",
            "https://kasturi.com/images/projects-balmoral-tower/am3.png",
            "https://kasturi.com/images/projects-balmoral-tower/am4.png",
            "https://kasturi.com/images/projects-balmoral-tower/am5.png",
            "https://kasturi.com/images/projects-balmoral-tower/am6.png",
        ],
        "floorPlans": [
            "https://kasturi.com/images/projects-balmoral-tower/config-1.png",
            "https://kasturi.com/images/projects-balmoral-tower/config-2.png",
        ],
        "lat": 18.5786,
        "lng": 73.7691,
        "reraId": "P52100047008",
        "website": "https://kasturi.com/projects/the-balmoral-tower",
        "featured": True,
        "verificationStatus": "Verified",
        "verificationSource": "https://maharera.maharashtra.gov.in/?rera=P52100047008",
        "description": (
            "At the pinnacle of the High Life. The Balmoral Towers by Kasturi Housing offers "
            "limited-edition 3 & 4-bed luxury residences in Balewadi, minutes from Balewadi High Street.\n\n"
            "3 BHK residences span 1,377 sq.ft. (starting from ₹2.37 Cr*) and 4 BHK residences span "
            "1,851 sq.ft. (starting from ₹3.04 Cr*). MahaRERA registered across Towers A–D: "
            "PR1260002600483 (Tower A), P52100077258 (Tower B), P52100047008 (Tower C), P52100047009 (Tower D)."
        ),
        "amenities": [
            "Swimming Pool & Kids Pool",
            "Indoor Badminton Court",
            "Squash Court",
            "Gymnasium",
            "Table Tennis",
            "Community Centre",
        ],
        "features": [
            "Swimming Pool & Kids Pool",
            "Indoor Badminton Court",
            "Squash Court",
            "Gymnasium",
            "Balewadi High Street Access",
        ],
        "highlights": [
            "Iconic ultra-luxury towers in Balewadi by Kasturi Housing",
            "3 BHK (1,377 sq.ft.) from ₹2.37 Cr* & 4 BHK (1,851 sq.ft.) from ₹3.04 Cr*",
            "MahaRERA verified: P52100047008, P52100047009, P52100077258, PR1260002600483",
            "100% Zero Brokerage direct developer allotment",
        ],
        "specs": make_specs(
            "1,377 - 1,851 sq.ft.",
            "Earthquake-Resistant RCC Shear Wall Structure",
            "Imported Marble & Designer Vitrified Flooring",
        ),
        "heroImageAlt": "The Balmoral Towers by Kasturi Housing in Balewadi, Pune",
        "imageAlt": "The Balmoral Towers Balewadi High Life Residences",
        "seoKeywords": [
            "The Balmoral Towers Balewadi",
            "Kasturi The Balmoral Towers price",
            "3 BHK 4 BHK Balewadi High Street",
            "P52100047008",
        ],
        "metaDescription": (
            "The Balmoral Towers by Kasturi Housing in Balewadi, Pune. 3 BHK (1,377 sq.ft., ₹2.37 Cr*) "
            "& 4 BHK (1,851 sq.ft., ₹3.04 Cr*). MahaRERA P52100047008."
        ),
        "faqs": [
            {
                "question": "What are the sizes and prices at The Balmoral Towers?",
                "answer": "3 BHK is 1,377 sq.ft. starting from ₹2.37 Cr* and 4 BHK is 1,851 sq.ft. starting from ₹3.04 Cr*.",
            },
            {
                "question": "What are the MahaRERA IDs for The Balmoral Towers?",
                "answer": "Tower A: PR1260002600483, Tower B: P52100077258, Tower C: P52100047008, Tower D: P52100047009.",
            },
        ],
    },
    {
        "id": "p-kasturi-eon-homes",
        "title": "Kasturi Eon Homes",
        "slug": "kasturi-eon-homes",
        "builderId": "b-kasturi",
        "location": "Hinjewadi",
        "city": "Pune",
        "priceRange": "₹1.15 Cr - ₹1.91 Cr+",
        "exactPrice": "₹1.15 Cr",
        "pricePerSqft": 13707,
        "configurations": ["2 BHK", "3 BHK"],
        "configurationDetails": [
            {
                "type": "2 BHK (Comfort)",
                "carpetArea": "839 sq.ft.",
                "priceRange": "Starting from ₹1.15 Cr*",
            },
            {
                "type": "3 BHK (Mini Comfort)",
                "carpetArea": "973 sq.ft.",
                "priceRange": "Starting from ₹1.42 Cr*",
            },
            {
                "type": "3 BHK (Luxury)",
                "carpetArea": "1,149 sq.ft.",
                "priceRange": "Starting from ₹1.91 Cr*",
            },
        ],
        "status": "Under Construction",
        "type": "Residential",
        "possessionDate": "Dec 2027",
        "image": "https://kasturi.com/images/projects-eon-homes/Eon-banner-page.jpg",
        "heroImage": "https://kasturi.com/images/projects-eon-homes/Eon-banner-page.jpg",
        "images": [
            "https://kasturi.com/images/projects-eon-homes/Eon-banner-page.jpg",
            "https://kasturi.com/images/projects-eon-homes/eoneon1.png",
            "https://kasturi.com/images/projects-eon-homes/eon1.png",
            "https://kasturi.com/images/projects-eon-homes/am1.png",
            "https://kasturi.com/images/projects-eon-homes/am2.png",
            "https://kasturi.com/images/projects-eon-homes/am3.png",
            "https://kasturi.com/images/projects-eon-homes/am4.png",
            "https://kasturi.com/images/projects-eon-homes/am5.png",
        ],
        "lat": 18.5809,
        "lng": 73.6865,
        "reraId": "P52100055358",
        "website": "https://kasturi.com/projects/the-eon-homes",
        "totalAcres": "22 Acres",
        "floorsAndAcres": "12 contemporary towers across 22 acres with Club EON",
        "verificationStatus": "Verified",
        "verificationSource": "https://maharera.maharashtra.gov.in/?rera=P52100055358",
        "description": (
            "Modern Living, Perfected. Eon Homes by Kasturi Housing spans 22 acres with 12 contemporary "
            "towers and Club EON in Hinjawadi Phase 3, Pune.\n\n"
            "Offering 2 BHK Comfort (839 sq.ft. from ₹1.15 Cr*), 3 BHK Mini Comfort (973 sq.ft. from ₹1.42 Cr*), "
            "and 3 BHK Luxury (1,149 sq.ft. from ₹1.91 Cr*). MahaRERA registered: Tower C1 P52100055358, "
            "Tower C2 P52100046679, Tower B2 P52100048176, Tower B3 P52100080318."
        ),
        "amenities": [
            "Club EON",
            "Lap Pool & Kids Pool",
            "Badminton Court",
            "Squash Court",
            "Gymnasium",
            "Table Tennis",
            "Banquet Hall",
            "Aerobics & Meditation Room",
            "Sports Bar With Billiards Room",
            "Executive Flexible Workspace",
            "Cinema Theatre",
            "Cafeteria",
        ],
        "features": [
            "22-Acre Township",
            "Club EON",
            "Lap Pool & Kids Pool",
            "Cinema Theatre",
            "Executive Workspace",
            "Squash & Badminton Courts",
        ],
        "highlights": [
            "22 acres | 12 Towers | 1 Exclusive Club EON in Hinjawadi Phase 3",
            "2 BHK (839 sq.ft.) from ₹1.15 Cr* & 3 BHK (973–1,149 sq.ft.) from ₹1.42 Cr*",
            "Finished interiors with concealed lighting & premium fittings",
            "MahaRERA verified: P52100055358, P52100046679, P52100048176, P52100080318",
        ],
        "specs": make_specs(
            "839 - 1,149 sq.ft.",
            "Earthquake-Resistant RCC Structure",
            "Polished Surfaces with Concealed Lighting & Premium Fittings",
        ),
        "heroImageAlt": "Eon Homes by Kasturi Housing in Hinjawadi Phase 3, Pune",
        "imageAlt": "Kasturi Eon Homes 22-Acre Township Hinjawadi",
        "seoKeywords": [
            "Eon Homes Kasturi Hinjawadi",
            "Kasturi Eon Homes Phase 3 price",
            "2 BHK 3 BHK Hinjawadi Phase 3",
            "P52100055358",
        ],
        "metaDescription": (
            "Eon Homes by Kasturi Housing in Hinjawadi Phase 3, Pune. 22 acres, 12 towers, Club EON. "
            "2 & 3 BHK (839–1,149 sq.ft.) starting ₹1.15 Cr*. MahaRERA P52100055358."
        ),
        "faqs": [
            {
                "question": "What configurations are available at Kasturi Eon Homes?",
                "answer": "2 BHK Comfort (839 sq.ft., from ₹1.15 Cr*), 3 BHK Mini Comfort (973 sq.ft., from ₹1.42 Cr*), and 3 BHK Luxury (1,149 sq.ft., from ₹1.91 Cr*).",
            },
            {
                "question": "What are the MahaRERA numbers of Eon Homes?",
                "answer": "Tower C1: P52100055358, Tower C2: P52100046679, Tower B2: P52100048176, Tower B3: P52100080318.",
            },
        ],
    },
    {
        "id": "p-kasturi-lords-estate",
        "title": "Kasturi Lord's Estate",
        "slug": "kasturi-lords-estate",
        "builderId": "b-kasturi",
        "location": "Shivaji Nagar",
        "city": "Pune",
        "priceRange": "On Request",
        "exactPrice": "On Request",
        "pricePerSqft": 35000,
        "configurations": ["4 BHK", "Penthouse"],
        "configurationDetails": [
            {
                "type": "Full-Floor Residence / Penthouse",
                "carpetArea": "~3,900 sq.ft.",
                "priceRange": "On Request",
            }
        ],
        "status": "Under Construction",
        "type": "Residential",
        "possessionDate": "2027",
        "image": "https://kasturi.com/images/projects-lords-estate/lordbannerimg.jpg",
        "heroImage": "https://kasturi.com/images/projects-lords-estate/lordbannerimg.jpg",
        "images": [
            "https://kasturi.com/images/projects-lords-estate/lordbannerimg.jpg",
            "https://kasturi.com/images/projects-lords-estate/lordE-11.png",
            "https://kasturi.com/images/projects-lords-estate/lordE-2.png",
            "https://kasturi.com/images/projects-balmoral-hillside/am1.png",
            "https://kasturi.com/images/projects-balmoral-hillside/am2.png",
            "https://kasturi.com/images/projects-balmoral-hillside/am3.png",
        ],
        "lat": 18.5326,
        "lng": 73.8419,
        "website": "https://kasturi.com/projects/the-lords-estate",
        "totalFloors": "13 Storeys (9 Residences + 3 Penthouse Levels)",
        "floorsAndAcres": "13 Storeys | 9 Residences | 3 Penthouse Levels in Modibaug, Shivaji Nagar",
        "verificationStatus": "Verified",
        "description": (
            "An Address of Lordship in Modibaug, Shivaji Nagar, Pune. Rising 13 storeys above "
            "Shivaji Nagar, Lord's Estate by Kasturi Housing is an ultra-private enclave of just "
            "9 residences with 3 penthouse levels and one residence per floor.\n\n"
            "Spanning nearly 3,900 sq.ft. of centrally air-conditioned carpet area with Italian marble "
            "flooring, 180-degree uninterrupted greenery views, a rooftop golf green, and an elevated "
            "podium swimming pool."
        ),
        "amenities": [
            "Rooftop Golf Green",
            "Elevated Podium Swimming Pool & Kids Pool",
            "Indoor Badminton Court",
            "Squash Court",
            "Gymnasium",
            "Table Tennis",
            "Community Centre",
        ],
        "features": [
            "One Residence Per Floor",
            "Rooftop Golf Green",
            "Elevated Podium Pool",
            "Centrally Air-Conditioned",
            "3,900 sq.ft. Carpet Residences",
        ],
        "highlights": [
            "13 Storeys | 9 Residences | 3 Penthouse Levels in Modibaug, Shivaji Nagar",
            "One residence per floor with ~3,900 sq.ft. centrally AC carpet area",
            "180-degree uninterrupted greenery views in the heart of Pune",
            "Rooftop golf green & elevated podium swimming pool",
        ],
        "specs": make_specs(
            "~3,900 sq.ft.",
            "Boutique 13-Storey RCC Structure (1 Residence Per Floor)",
            "Italian Marble Flooring with Central Air-Conditioning",
        ),
        "heroImageAlt": "Kasturi Lord's Estate in Modibaug, Shivaji Nagar, Pune",
        "imageAlt": "Kasturi Lord's Estate Modibaug Luxury Residences",
        "seoKeywords": [
            "Kasturi Lords Estate Modibaug",
            "Lord's Estate Shivaji Nagar Pune",
            "3900 sq ft luxury flat Shivaji Nagar",
            "Kasturi Housing Modibaug",
        ],
        "metaDescription": (
            "Lord's Estate by Kasturi Housing in Modibaug, Shivaji Nagar, Pune. 13 storeys, 9 residences, "
            "3 penthouse levels (~3,900 sq.ft. carpet). Rooftop golf green & elevated pool."
        ),
        "faqs": [
            {
                "question": "Where is Kasturi Lord's Estate located?",
                "answer": "Lord's Estate is located in Modibaug, Shivaji Nagar, Pune.",
            },
            {
                "question": "How many residences are in Lord's Estate?",
                "answer": "It is a 13-storey boutique tower with just 9 residences and 3 penthouse levels (one residence per floor), ~3,900 sq.ft. carpet area.",
            },
        ],
    },
    {
        "id": "p-abil-castel-royale-tower-nine",
        "title": "Castel Royalé Tower Nine",
        "slug": "castel-royale-tower-nine",
        "builderId": "b-abil-group",
        "location": "Shivaji Nagar",
        "city": "Pune",
        "priceRange": "₹10.50 Cr - ₹20.00 Cr+",
        "exactPrice": "₹10.50 Cr",
        "pricePerSqft": 36752,
        "configurations": ["3 BHK", "4 BHK", "5 BHK"],
        "configurationDetails": [
            {
                "type": "3 BHK",
                "carpetArea": "2,857 sq.ft.",
                "priceRange": "₹10.50 Cr*",
            },
            {
                "type": "4 BHK",
                "carpetArea": "3,338 sq.ft.",
                "priceRange": "₹12.00 Cr*",
            },
            {
                "type": "5 BHK",
                "carpetArea": "5,398 sq.ft.",
                "priceRange": "₹20.00 Cr*",
            },
        ],
        "status": "Under Construction",
        "type": "Residential",
        "possessionDate": "Dec 2028",
        "image": "https://castelroyalet9.abilgroup.com/media/images/banner/banner1-xl-15-1-25.webp",
        "heroImage": "https://castelroyalet9.abilgroup.com/media/images/banner/banner1-xl-15-1-25.webp",
        "images": [
            "https://castelroyalet9.abilgroup.com/media/images/banner/banner1-xl-15-1-25.webp",
            "https://castelroyalet9.abilgroup.com/media/images/overview/overview-1.webp",
            "https://castelroyalet9.abilgroup.com/media/images/overview/overview-2.webp",
            "https://castelroyalet9.abilgroup.com/media/images/overview/overview-3-02-01.webp",
            "https://castelroyalet9.abilgroup.com/media/images/gallery/building.webp",
            "https://castelroyalet9.abilgroup.com/media/images/gallery/building-top-view.webp",
            "https://castelroyalet9.abilgroup.com/media/images/amenities/swimming-pool.webp",
            "https://castelroyalet9.abilgroup.com/media/images/amenities/indoor-banquet.webp",
        ],
        "lat": 18.5529,
        "lng": 73.8295,
        "reraId": "P52100052260",
        "website": "https://castelroyalet9.abilgroup.com/",
        "totalAcres": "15 Acres",
        "floorsAndAcres": "Spread over 15 acres at Range Hills, Bhosale Nagar Extn.",
        "verificationStatus": "Verified",
        "verificationSource": "https://maharera.maharashtra.gov.in/?rera=P52100052260",
        "description": (
            "Nestled in a lush, green natural setting spread over 15 acres at Range Hills, "
            "Bhosale Nagar Extension (near Pune University & Khadki), Castel Royalé Tower Nine "
            "by ABIL Group delivers ultra-luxury residential living at its highest level of refinement.\n\n"
            "Offering palatial 3 BHK (2,857 sq.ft. at ₹10.50 Cr*), 4 BHK (3,338 sq.ft. at ₹12.00 Cr*), "
            "and 5 BHK (5,398 sq.ft. at ₹20.00 Cr*) residences with Daily Treats by Westin, Looks Salon, "
            "Indoor Banquet, Swimming Pool & Kids Pool. MahaRERA registered: P52100052260."
        ),
        "amenities": [
            "Indoor Banquet",
            "Badminton Court",
            "Gymnasium",
            "Swimming Pool & Kids Pool",
            "Daily Treats by Westin",
            "Games Room",
            "Looks Salon",
        ],
        "features": [
            "15-Acre Lush Estate",
            "Daily Treats by Westin",
            "Looks Salon",
            "Swimming Pool & Kids Pool",
            "Indoor Banquet",
            "Games Room & Gym",
        ],
        "highlights": [
            "15-acre ultra-luxury estate at Range Hills, Bhosale Nagar Extn., Pune",
            "3 BHK (2,857 sq.ft.) ₹10.50 Cr* | 4 BHK (3,338 sq.ft.) ₹12.00 Cr* | 5 BHK (5,398 sq.ft.) ₹20.00 Cr*",
            "Curated lifestyle: Daily Treats by Westin, Looks Salon, Indoor Banquet & Pool",
            "MahaRERA verified: P52100052260 | 300m from Pune University",
        ],
        "specs": make_specs(
            "2,857 - 5,398 sq.ft.",
            "Ultra-Luxury High-Rise RCC Structure",
            "Imported Italian Marble & Bespoke Luxury Finishes",
        ),
        "heroImageAlt": "Castel Royalé Tower Nine by ABIL Group in Pune",
        "imageAlt": "Castel Royalé Tower Nine Range Hills Bhosale Nagar Pune",
        "seoKeywords": [
            "Castel Royale Tower Nine ABIL Group",
            "Castel Royale T9 Pune price",
            "ABIL Group Bhosale Nagar Range Hills",
            "P52100052260",
            "ultra luxury 4 BHK 5 BHK Pune",
        ],
        "metaDescription": (
            "Castel Royalé Tower Nine by ABIL Group in Range Hills, Bhosale Nagar Extn., Pune. "
            "3, 4 & 5 BHK (2,857–5,398 sq.ft.) starting ₹10.50 Cr*. MahaRERA P52100052260."
        ),
        "faqs": [
            {
                "question": "What are the configurations and prices at Castel Royalé Tower Nine?",
                "answer": "3 BHK (2,857 sq.ft.) is ₹10.50 Cr*, 4 BHK (3,338 sq.ft.) is ₹12.00 Cr*, and 5 BHK (5,398 sq.ft.) is ₹20.00 Cr*.",
            },
            {
                "question": "What is the MahaRERA registration number of Castel Royalé Tower Nine?",
                "answer": "Castel Royalé Tower Nine is registered under MahaRERA number P52100052260.",
            },
            {
                "question": "Where is Castel Royalé Tower Nine located?",
                "answer": "It is located at Range Hills, Bhosale Nagar Extn., Bopodi, near Khadki Station and 300m from Pune University, Pune 411020.",
            },
        ],
    },
]

ABIL_BUILDER = {
    "id": "b-abil-group",
    "name": "ABIL Group",
    "slug": "abil-group",
    "logo": "/images/builders/abil-group.svg",
    "heroImage": "https://castelroyalet9.abilgroup.com/media/images/banner/banner1-xl-15-1-25.webp",
    "description": (
        "ABIL Group (Avinash Bhosale Group) is a premier Pune luxury real estate and hospitality "
        "developer known for landmark ultra-luxury residential estates like Castel Royalé in "
        "Range Hills, Bhosale Nagar Extension."
    ),
    "establishedYear": 1979,
    "totalProjects": 15,
    "ongoingProjects": 3,
    "locations": ["Shivaji Nagar", "Bhosale Nagar", "Koregaon Park"],
    "experience": 45,
    "trustScore": 9.4,
    "isVerified": True,
    "mobile": "+91 9011 388 889",
    "website": "https://castelroyalet9.abilgroup.com/",
}


def update_kasturi_builder(b: dict):
    b["heroImage"] = "https://kasturi.com/images/projects-balmoral-hillside/Project-page-banner_1.jpg"
    b["website"] = "https://kasturi.com/"
    b["description"] = (
        "Kasturi Housing is Pune's leading boutique luxury developer since 1999, renowned for "
        "architectural precision and iconic developments including The Balmoral Towers, The Balmoral "
        "Hillside, The Balmoral Riverside, Eon Homes, Apostrophe Hinjawadi, and Lord's Estate."
    )
    b["totalProjects"] = 12
    b["ongoingProjects"] = 6
    b["locations"] = ["Hinjewadi", "Baner", "Balewadi", "Shivaji Nagar", "Wakad"]


def main():
    # 1. Update mockData.ts
    with open(MOCK_DATA_PATH, "r", encoding="utf-8") as f:
        content = f.read()

    m_loc = re.search(r"export const LOCATIONS: Locality\[\] = (\[[\s\S]*?\]);\s*export const BUILDERS", content)
    m_bld = re.search(r"export const BUILDERS: Builder\[\] = (\[[\s\S]*?\]);\s*export const PROJECTS", content)
    m_prj = re.search(r"export const PROJECTS: Project\[\] = (\[[\s\S]*?\]);\s*$", content)
    if not (m_loc and m_bld and m_prj):
        raise ValueError("Could not parse LOCATIONS, BUILDERS, or PROJECTS from mockData.ts")

    locations = json.loads(m_loc.group(1))
    builders = json.loads(m_bld.group(1))
    projects = json.loads(m_prj.group(1))

    has_abil = False
    for b in builders:
        if b.get("id") == "b-kasturi":
            update_kasturi_builder(b)
        elif b.get("id") == "b-abil-group":
            b.update(ABIL_BUILDER)
            has_abil = True
    if not has_abil:
        builders.append(ABIL_BUILDER)

    official_by_id = {p["id"]: p for p in OFFICIAL_PROJECTS}
    updated_count = 0
    added_count = 0
    seen_ids = set()
    new_projects = []

    for p in projects:
        pid = p.get("id")
        if pid in official_by_id:
            merged = dict(p)
            merged.update(official_by_id[pid])
            new_projects.append(merged)
            seen_ids.add(pid)
            updated_count += 1
        else:
            new_projects.append(p)

    for p in OFFICIAL_PROJECTS:
        if p["id"] not in seen_ids:
            new_projects.append(p)
            added_count += 1

    new_mock = (
        "import { Locality, Builder, Project } from '../types';\n\n"
        f"export const LOCATIONS: Locality[] = {json.dumps(locations, indent=2, ensure_ascii=False)};\n\n"
        f"export const BUILDERS: Builder[] = {json.dumps(builders, indent=2, ensure_ascii=False)};\n\n"
        f"export const PROJECTS: Project[] = {json.dumps(new_projects, indent=2, ensure_ascii=False)};\n"
    )
    with open(MOCK_DATA_PATH, "w", encoding="utf-8") as f:
        f.write(new_mock)
    print(f"Updated mockData.ts: {updated_count} updated, {added_count} added. Total projects: {len(new_projects)}")

    # 2. Update buildersData.ts
    with open(BUILDERS_DATA_PATH, "r", encoding="utf-8") as f:
        b_content = f.read()
    bm = re.search(r"export const BUILDERS: Builder\[\] = (\[[\s\S]*\]);", b_content)
    if bm:
        b_list = json.loads(bm.group(1))
        found_abil = False
        for b in b_list:
            if b.get("id") == "b-kasturi":
                update_kasturi_builder(b)
            elif b.get("id") == "b-abil-group":
                b.update(ABIL_BUILDER)
                found_abil = True
        if not found_abil:
            b_list.append(ABIL_BUILDER)
        new_b_content = (
            "import { Builder } from '../types';\n\n"
            f"export const BUILDERS: Builder[] = {json.dumps(b_list, indent=2, ensure_ascii=False)};\n"
        )
        with open(BUILDERS_DATA_PATH, "w", encoding="utf-8") as f:
            f.write(new_b_content)
        print(f"Updated buildersData.ts ({len(b_list)} builders)")

    # 3. Update featuredProjects.ts if any matching project is there
    with open(FEATURED_DATA_PATH, "r", encoding="utf-8") as f:
        f_content = f.read()
    fm = re.search(r"export const FEATURED_PROJECTS: Project\[\] = (\[[\s\S]*\]);", f_content)
    if fm:
        f_list = json.loads(fm.group(1))
        f_updated = 0
        for idx, fp in enumerate(f_list):
            if fp.get("id") in official_by_id:
                merged = dict(fp)
                merged.update(official_by_id[fp["id"]])
                f_list[idx] = merged
                f_updated += 1
        if f_updated:
            new_f_content = (
                f_content[: fm.start()]
                + f"export const FEATURED_PROJECTS: Project[] = {json.dumps(f_list, indent=2, ensure_ascii=False)};"
                + f_content[fm.end() :]
            )
            with open(FEATURED_DATA_PATH, "w", encoding="utf-8") as f:
                f.write(new_f_content)
            print(f"Updated featuredProjects.ts ({f_updated} projects)")

    # 4. Generate MahaRERA QR SVGs
    all_reras = [
        "P52100080628",
        "P52100048177",
        "P52100052022",
        "P52100046444",
        "P52100052436",
        "P52100048216",
        "P52100028816",
        "P52100028803",
        "P52100047008",
        "P52100047009",
        "P52100077258",
        "P52100055358",
        "P52100046679",
        "P52100048176",
        "P52100080318",
        "P52100052260",
    ]
    factory = qrcode.image.svg.SvgPathImage
    qr_count = 0
    for rera in all_reras:
        qr_file = os.path.join(QR_DIR, f"{rera}-qr.svg")
        if not os.path.exists(qr_file):
            img = qrcode.make(f"https://maharera.maharashtra.gov.in/?rera={rera}", image_factory=factory)
            img.save(qr_file)
            qr_count += 1
    print(f"Generated {qr_count} new MahaRERA QR SVGs")

    # 5. Generate D1 migration SQL
    with open(MIGRATION_PATH, "w", encoding="utf-8") as sql_f:
        sql_f.write("-- Migration 0009: Official Kasturi Housing (kasturi.com) & ABIL Group Castel Royalé Tower Nine Sync\n\n")
        abil_desc = ABIL_BUILDER["description"].replace("'", "''")
        abil_locs = json.dumps(ABIL_BUILDER["locations"]).replace("'", "''")
        sql_f.write(
            f"INSERT INTO builders (id, name, slug, logo, hero_image, description, established_year, total_projects, ongoing_projects, locations, is_verified, website) "
            f"VALUES ('b-abil-group', 'ABIL Group', 'abil-group', '{ABIL_BUILDER['logo']}', '{ABIL_BUILDER['heroImage']}', '{abil_desc}', 1979, 15, 3, '{abil_locs}', 1, '{ABIL_BUILDER['website']}') "
            f"ON CONFLICT(id) DO UPDATE SET hero_image=excluded.hero_image, description=excluded.description, website=excluded.website;\n\n"
        )
        for p in OFFICIAL_PROJECTS:
            pid = p["id"]
            title = p["title"].replace("'", "''")
            slug = p["slug"].replace("'", "''")
            loc = p["location"].replace("'", "''")
            desc = p["description"].replace("'", "''")
            configs = json.dumps(p["configurations"]).replace("'", "''")
            config_details = json.dumps(p["configurationDetails"]).replace("'", "''")
            images = json.dumps(p["images"]).replace("'", "''")
            amenities = json.dumps(p["amenities"]).replace("'", "''")
            rera = p.get("reraId", "")
            sql_f.write(
                f"INSERT INTO projects (id, title, slug, builder_id, location, city, price_range, exact_price, configurations, status, type, possession_date, image, hero_image, images, rera_id, description, amenities, configuration_details, lat, lng, is_verified) "
                f"VALUES ('{pid}', '{title}', '{slug}', '{p['builderId']}', '{loc}', 'Pune', '{p['priceRange']}', '{p['exactPrice']}', '{configs}', '{p['status']}', '{p['type']}', '{p['possessionDate']}', '{p['image']}', '{p['heroImage']}', '{images}', '{rera}', '{desc}', '{amenities}', '{config_details}', {p['lat']}, {p['lng']}, 1) "
                f"ON CONFLICT(id) DO UPDATE SET title=excluded.title, slug=excluded.slug, location=excluded.location, price_range=excluded.price_range, exact_price=excluded.exact_price, configurations=excluded.configurations, status=excluded.status, possession_date=excluded.possession_date, image=excluded.image, hero_image=excluded.hero_image, images=excluded.images, rera_id=excluded.rera_id, description=excluded.description, amenities=excluded.amenities, configuration_details=excluded.configuration_details, lat=excluded.lat, lng=excluded.lng, is_verified=1;\n\n"
            )
    print(f"Generated {MIGRATION_PATH}")


if __name__ == "__main__":
    main()
