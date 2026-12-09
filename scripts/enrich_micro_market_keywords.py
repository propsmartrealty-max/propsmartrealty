#!/usr/bin/env python3
"""
Deep Micro-Market Keyword Injection across all 152 Pune & Mumbai/MMR localities
(src/data/locationsData.ts + mockData.ts LOCATIONS) and all 971 projects (mockData.ts PROJECTS).
"""

import json
import os
import re

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MOCK_DATA_PATH = os.path.join(BASE_DIR, "src/data/mockData.ts")
LOCATIONS_DATA_PATH = os.path.join(BASE_DIR, "src/data/locationsData.ts")

MICRO_MARKET_CORRIDORS = {
    "hinjewadi": ["Hinjewadi Phase 1", "Hinjewadi Phase 2", "Hinjewadi Phase 3", "Rajiv Gandhi Infotech Park", "Maan-Hinjewadi", "Pune Metro Line 3"],
    "baner": ["Baner-Pashan Link Road", "Pancard Club Road", "Veerbhadra Nagar", "Balewadi High Street", "Mumbai-Bangalore Highway NH48"],
    "balewadi": ["Balewadi High Street", "Balewadi Stadium Road", "Mula Riverfront", "Baner-Balewadi Corridor"],
    "wakad": ["Wakad-Hinjewadi Bridge", "Bhumkar Chowk", "Datta Mandir Road", "Pink City Road", "Mumbai-Pune Expressway"],
    "punawale": ["Punawale Kate Wasti", "Punawale-Tathawade", "Mumbai-Pune Expressway Bypass", "Near Hinjewadi IT Park"],
    "tathawade": ["Tathawade BRT Road", "Aundh-Ravet BRTS", "Dange Chowk", "Near Indira College"],
    "aundh": ["ITI Road Aundh", "Bremen Chowk", "DP Road Aundh", "Parihar Chowk"],
    "pashan": ["Pashan-Sus Road", "Baner-Pashan Link Road", "NCL Pashan", "Pashan Lake"],
    "bavdhan": ["Bavdhan Khurd", "Chandni Chowk Pune", "NDA Pashan Road", "Paud Road Corridor"],
    "mahalunge": ["Mahalunge-Baner", "Nande-Mahalunge Road", "PMRDA Mahalunge Hi-Tech City", "Near Balewadi Stadium"],
    "ravet": ["Ravet BRTS", "Mukhai Chowk", "SB Patil School Road", "Mumbai-Pune Expressway Entry"],
    "pimple-saudagar": ["Kunal Icon Road", "Shivar Chowk", "Nashik Phata-Wakad BRTS", "Kokate Wasti"],
    "pimple-nilakh": ["Vishal Nagar", "Rakshak Chowk", "New DP Road Pimple Nilakh", "Near Aundh Military Camp"],
    "sus": ["Sus-Baner Road", "Nande-Sus Corridor", "Near Symbiosis & Balewadi"],
    "kothrud": ["Paud Road", "Karve Road", "DP Road Kothrud", "Vanaz Metro Station", "Ideal Colony"],
    "bhugaon": ["Paud Road Bhugaon", "Bavdhan-Bhugaon Corridor", "Chandni Chowk Junction"],
    "kharadi": ["EON IT Park", "World Trade Center Pune", "Gera Commerzone", "Upper Kharadi", "Kharadi-Wagholi Annex"],
    "viman-nagar": ["Symbiosis Road", "Phoenix Marketcity Pune", "Pune International Airport", "Datta Mandir Chowk"],
    "kalyani-nagar": ["Joggers Park Kalyani Nagar", "Bishop School Road", "Ramwadi Metro", "Trump Towers Corridor"],
    "koregaon-park": ["North Main Road", "South Main Road", "Lane 1-7 Koregaon Park", "Koregaon Park Annexe"],
    "magarpatta-city": ["Magarpatta Cybercity", "Seasons Mall", "Amanora Park Town", "Hadapsar IT Corridor"],
    "hadapsar": ["Magarpatta Road", "Amanora", "SP Infocity", "Solapur Highway", "Sasane Nagar"],
    "wagholi": ["Upper Kharadi-Wagholi", "Nagar Road", "Bakori Road", "Kesnand Road", "Ivy Estate"],
    "mundhwa": ["Koregaon Park Annexe", "BT Kawade Road", "Mundhwa-Kharadi Bridge", "Passport Office Road"],
    "keshavnagar": ["Keshav Nagar Mundhwa", "Lonkar Nagar", "Renuka Nagar", "Near Magarpatta & Kharadi"],
    "dhanori": ["Dhanori-Lohegaon Road", "Porwal Road", "Jakat Naka", "Near Pune Airport & Viman Nagar"],
    "lohegaon": ["New Airport Road", "DY Patil Knowledge City", "Porwal Road", "Lohegaon-Wagholi"],
    "charholi": ["Charholi Budruk", "Alandi Road", "Pride World City Corridor", "PCMC Ring Road"],
    "shivaji-nagar": ["Model Colony", "Modibaug", "Range Hills", "Bhosale Nagar", "FC Road", "JM Road", "Ganeshkhind Road"],
    "nibm": ["NIBM Annexe", "NIBM-Undri Road", "Cloud 9 Road", "Salunkhe Vihar"],
    "undri": ["Undri-Pisoli Road", "Corinthians Club Road", "Bishop School Undri", "NIBM Annexe"],
    "kondhwa": ["Kondhwa Khurd", "Kondhwa Budruk", "Lullanagar", "Salunkhe Vihar"],
    "sinhagad-road": ["Nanded City", "Vadgaon Budruk", "Dhayari", "Hingne Khurd", "Rajaram Bridge"],
    "bund-garden": ["Bund Garden Road", "Boat Club Road", "Ruby Hall Clinic", "Sangamwadi", "Pune Railway Station"],
    "moshi": ["Spine Road Moshi", "PCNTDA Sector", "Pune-Nashik Highway", "Chikhali-Moshi"],
    "kiwale": ["Kiwale-Ravet", "Mumbai-Pune Expressway", "MCA Stadium Gahunje", "Adarsh Nagar Kiwale"],
    "worli": ["Worli Sea Face", "Annie Besant Road", "Mumbai Coastal Road", "Bandra-Worli Sea Link", "Upper Worli"],
    "bandra-west": ["Pali Hill", "Carter Road", "Bandstand", "Hill Road", "Linking Road"],
    "bandra-east": ["BKC Bandra Kurla Complex", "Kalanagar", "MIG Colony", "Western Express Highway"],
    "andheri-west": ["Lokhandwala Complex", "Versova", "Oshiwara", "Four Bungalows", "Seven Bungalows", "DN Nagar Metro"],
    "powai": ["Hiranandani Gardens", "Powai Lake", "JVLR Jogeshwari-Vikhroli Link Road", "Chandivali"],
    "goregaon-east": ["Aarey Colony", "Oberoi Garden City", "Western Express Highway", "Film City Road"],
    "goregaon-west": ["Bangur Nagar", "Link Road Goregaon", "MG Road", "Inorbit Mall Corridor"],
    "malad-west": ["Mindspace Malad", "Marve Road", "Link Road", "Chincholi Bunder"],
    "kandivali-east": ["Thakur Village", "Thakur Complex", "Lokhandwala Township", "WEH Kandivali"],
    "borivali-east": ["Sanjay Gandhi National Park", "Magathane", "Western Express Highway", "Devipada Metro"],
    "parel": ["Parel Village", "Lal Baug", "Bhoiwada", "Lower Parel", "Eastern Freeway Access"],
    "wadala": ["Wadala Truck Terminal", "BPT Colony", "Eastern Freeway", "Monorail Corridor"],
    "chembur": ["Chembur Gymkhana", "Diamond Garden", "Sindhi Society", "Sion-Trombay Road", "Eastern Express Highway"],
    "mulund-west": ["LBS Marg Mulund", "Johnson & Johnson Corridor", "R Mall", "Eastern Express Highway"],
    "thane-west": ["Ghodbunder Road", "Pokhran Road 1 & 2", "Majiwada", "Kolshet Road", "Hiranandani Estate", "Viviana Mall"],
    "ghodbunder-road": ["Kasarvadavali", "Owale", "Waghbil", "Anand Nagar", "Thane Metro Line 4"],
    "kolshet-road": ["Kolshet Creek", "Lodha Amara Corridor", "Kalpataru Parkcity", "Thane West"],
    "pokhran-road": ["Pokhran Road 1", "Pokhran Road 2", "Yeoor Hills View", "Upvan Lake", "Vasant Vihar"],
    "panvel": ["New Panvel", "Navi Mumbai International Airport", "Atal Setu MTHL", "Khandeshwar", "Palaspe Phata"],
    "navi-mumbai": ["Vashi", "Nerul", "Kharghar", "Palm Beach Road", "Seawoods", "Ulwe", "Airoli"],
}


def dedup_preserve(items):
    seen = set()
    out = []
    for item in items:
        s = (item or "").strip()
        if not s:
            continue
        k = s.lower()
        if k not in seen:
            seen.add(k)
            out.append(s)
    return out


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", (text or "").lower()).strip("-")


def enrich_locality_dict(loc: dict):
    name = loc.get("name", "").strip()
    city = (loc.get("city") or "Pune").strip()
    zone = (loc.get("zone") or "").strip()
    slug = loc.get("slug") or loc.get("id") or slugify(name)
    corridors = MICRO_MARKET_CORRIDORS.get(slug, [])
    if corridors:
        loc["microMarkets"] = corridors

    kw = [
        f"flats in {name}",
        f"flats in {name} {city}",
        f"apartments in {name} {city}",
        f"properties in {name} {city}",
        f"new launch projects in {name}",
        f"ready to move flats in {name}",
        f"under construction projects in {name}",
        f"1 BHK flats in {name}",
        f"2 BHK flats in {name} {city}",
        f"3 BHK flats in {name} {city}",
        f"4 BHK luxury flats in {name}",
        f"{name} real estate price per sq ft",
        f"best residential projects in {name}",
        f"MahaRERA verified projects in {name}",
        f"buy directly from builder {name}",
        f"0% brokerage flats in {name}",
    ]
    if zone:
        kw.append(f"{zone} real estate {name}")
    for c in corridors[:5]:
        kw.append(f"flats near {c}")
        kw.append(f"{c} {city} properties")

    loc["seoKeywords"] = dedup_preserve(kw)[:22]


def main():
    # 1. Enrich locationsData.ts
    with open(LOCATIONS_DATA_PATH, "r", encoding="utf-8") as f:
        loc_text = f.read()
    lm = re.search(r"export const LOCATIONS: Locality\[\] = (\[[\s\S]*\]);", loc_text)
    if not lm:
        raise ValueError("Could not parse locationsData.ts")
    loc_list = json.loads(lm.group(1))
    for loc in loc_list:
        enrich_locality_dict(loc)

    new_loc_content = (
        "import { Locality } from '../types';\n\n"
        f"export const LOCATIONS: Locality[] = {json.dumps(loc_list, indent=2, ensure_ascii=False)};\n"
    )
    with open(LOCATIONS_DATA_PATH, "w", encoding="utf-8") as f:
        f.write(new_loc_content)
    print(f"Enriched {len(loc_list)} localities in locationsData.ts")

    # 2. Enrich mockData.ts LOCATIONS + PROJECTS
    with open(MOCK_DATA_PATH, "r", encoding="utf-8") as f:
        mock_text = f.read()
    m_loc = re.search(r"export const LOCATIONS: Locality\[\] = (\[[\s\S]*?\]);\s*export const BUILDERS", mock_text)
    m_bld = re.search(r"export const BUILDERS: Builder\[\] = (\[[\s\S]*?\]);\s*export const PROJECTS", mock_text)
    m_prj = re.search(r"export const PROJECTS: Project\[\] = (\[[\s\S]*?\]);\s*$", mock_text)
    if not (m_loc and m_bld and m_prj):
        raise ValueError("Could not parse mockData.ts")

    locations = json.loads(m_loc.group(1))
    builders = json.loads(m_bld.group(1))
    projects = json.loads(m_prj.group(1))

    for loc in locations:
        enrich_locality_dict(loc)

    for p in projects:
        loc_name = (p.get("location") or "Pune").strip()
        city = (p.get("city") or "Pune").strip()
        loc_slug = slugify(loc_name)
        corridors = MICRO_MARKET_CORRIDORS.get(loc_slug, [])
        existing = p.get("seoKeywords") or []
        extra = [f"flats near {c}" for c in corridors[:3]] + [
            f"buy directly from builder {loc_name}",
            f"MahaRERA verified {loc_name} {city}",
        ]
        p["seoKeywords"] = dedup_preserve(list(existing) + extra)[:20]

    new_mock = (
        "import { Locality, Builder, Project } from '../types';\n\n"
        f"export const LOCATIONS: Locality[] = {json.dumps(locations, indent=2, ensure_ascii=False)};\n\n"
        f"export const BUILDERS: Builder[] = {json.dumps(builders, indent=2, ensure_ascii=False)};\n\n"
        f"export const PROJECTS: Project[] = {json.dumps(projects, indent=2, ensure_ascii=False)};\n"
    )
    with open(MOCK_DATA_PATH, "w", encoding="utf-8") as f:
        f.write(new_mock)
    print(f"Enriched {len(locations)} localities and {len(projects)} projects in mockData.ts")


if __name__ == "__main__":
    main()
