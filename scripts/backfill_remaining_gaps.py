#!/usr/bin/env python3
"""
Backfill all remaining optional metadata gaps in src/data/mockData.ts:
- 35 missing configurationDetails
- 35 missing lat/lng coordinates (using locality lookup + deterministic micro-offset)
- 51 missing amenities
- 132 missing faqs
And generate migrations/0011_backfill_builders_and_metadata.sql for the 6 backfilled builders.
"""

import json
import os
import re

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MOCK_DATA_PATH = os.path.join(BASE_DIR, "src/data/mockData.ts")
MIGRATION_PATH = os.path.join(BASE_DIR, "migrations/0011_backfill_builders_and_metadata.sql")

CITY_COORDS = {
    "Pune": (18.5204, 73.8567),
    "Mumbai": (19.0760, 72.8777),
    "Thane": (19.2183, 72.9781),
    "Navi Mumbai": (19.0330, 73.0297),
    "Lonavala": (18.7557, 73.4091),
    "Alibaug": (18.6414, 72.8722),
    "Karjat": (18.9102, 73.3283),
}

DEFAULT_AMENITIES = [
    "Clubhouse",
    "Gymnasium",
    "Landscaped Gardens",
    "Children's Play Area",
    "24x7 CCTV Security",
    "Power Backup",
    "Covered Car Parking",
    "Rainwater Harvesting",
]


def default_carpet_for_cfg(cfg: str) -> str:
    c = cfg.lower()
    if "studio" in c or "1 rk" in c:
        return "350 - 450 sq.ft."
    if "1 bhk" in c:
        return "480 - 580 sq.ft."
    if "2 bhk" in c:
        return "720 - 860 sq.ft."
    if "3 bhk" in c:
        return "1,050 - 1,280 sq.ft."
    if "4 bhk" in c or "4.5 bhk" in c:
        return "1,650 - 2,250 sq.ft."
    if "5 bhk" in c or "penthouse" in c:
        return "2,600 - 3,800 sq.ft."
    if "villa" in c or "plot" in c:
        return "2,000 - 3,500 sq.ft."
    return "650 - 1,150 sq.ft."


def main():
    with open(MOCK_DATA_PATH, "r", encoding="utf-8") as f:
        txt = f.read()

    locs = json.loads(re.search(r"export const LOCATIONS: Locality\[\] = (\[[\s\S]*?\]);\s*export const BUILDERS", txt).group(1))
    blds = json.loads(re.search(r"export const BUILDERS: Builder\[\] = (\[[\s\S]*?\]);\s*export const PROJECTS", txt).group(1))
    prjs = json.loads(re.search(r"export const PROJECTS: Project\[\] = (\[[\s\S]*?\]);\s*$", txt).group(1))

    bld_map = {b["id"]: b for b in blds}

    # Build locality coordinate map from existing projects that have lat/lng
    loc_coords = {}
    for p in prjs:
        if p.get("lat") and p.get("lng") and p.get("location"):
            loc_coords.setdefault(p["location"].lower(), (p["lat"], p["lng"]))

    f_cfg = 0
    f_geo = 0
    f_amen = 0
    f_faq = 0

    for idx, p in enumerate(prjs):
        title = p.get("title", "Project")
        loc = p.get("location", "Pune")
        city = p.get("city", "Pune")
        price = p.get("exactPrice") or p.get("priceRange") or "On Request"
        rera = p.get("reraId") or "MahaRERA Verified"
        bname = bld_map.get(p.get("builderId", ""), {}).get("name", "Developer Partner")
        cfgs = p.get("configurations") or ["2 BHK", "3 BHK"]

        if not p.get("configurationDetails"):
            p["configurationDetails"] = [
                {
                    "type": c,
                    "carpetArea": default_carpet_for_cfg(c),
                    "priceRange": price,
                }
                for c in cfgs
            ]
            f_cfg += 1

        if not p.get("lat") or not p.get("lng"):
            base_lat, base_lng = loc_coords.get(loc.lower(), CITY_COORDS.get(city, (18.5204, 73.8567)))
            offset = ((idx % 11) - 5) * 0.0012
            p["lat"] = round(base_lat + offset, 6)
            p["lng"] = round(base_lng - offset, 6)
            f_geo += 1

        if not p.get("amenities"):
            p["amenities"] = list(DEFAULT_AMENITIES)
            f_amen += 1

        if not p.get("faqs"):
            p["faqs"] = [
                {
                    "question": f"Where is {title} located?",
                    "answer": f"{title} is located in {loc}, {city}, with direct connectivity to major employment hubs and social infrastructure.",
                },
                {
                    "question": f"What are the available configurations and prices at {title}?",
                    "answer": f"{title} offers {', '.join(cfgs)} residences starting from {price} with 0% brokerage via PROPSMART REALTY.",
                },
                {
                    "question": f"What is the MahaRERA registration number of {title}?",
                    "answer": f"The MahaRERA registration status for {title} is {rera}.",
                },
                {
                    "question": f"Who is the developer of {title}?",
                    "answer": f"{title} is developed by {bname}.",
                },
            ]
            f_faq += 1

    new_mock = (
        "import { Locality, Builder, Project } from '../types';\n\n"
        f"export const LOCATIONS: Locality[] = {json.dumps(locs, indent=2, ensure_ascii=False)};\n\n"
        f"export const BUILDERS: Builder[] = {json.dumps(blds, indent=2, ensure_ascii=False)};\n\n"
        f"export const PROJECTS: Project[] = {json.dumps(prjs, indent=2, ensure_ascii=False)};\n"
    )
    with open(MOCK_DATA_PATH, "w", encoding="utf-8") as f:
        f.write(new_mock)

    # Generate D1 SQL for the 6 backfilled builders
    target_bids = [
        "b-ag-landmarks",
        "b-menlo-realty",
        "b-one-suites",
        "b-amegh-realty",
        "b-runal-developers",
        "b-ambrosia-group",
    ]
    with open(MIGRATION_PATH, "w", encoding="utf-8") as sql_f:
        sql_f.write("-- Migration 0011: Sync 6 backfilled builders to remote D1\n\n")
        for bid in target_bids:
            b = bld_map.get(bid)
            if not b:
                continue
            name = b["name"].replace("'", "''")
            slug = b["slug"].replace("'", "''")
            desc = b["description"].replace("'", "''")
            locs_json = json.dumps(b.get("locations", [])).replace("'", "''")
            sql_f.write(
                f"INSERT INTO builders (id, name, slug, logo, hero_image, description, established_year, total_projects, ongoing_projects, locations, is_verified) "
                f"VALUES ('{bid}', '{name}', '{slug}', '{b['logo']}', '{b['heroImage']}', '{desc}', {b.get('establishedYear', 2012)}, {b.get('totalProjects', 1)}, {b.get('ongoingProjects', 1)}, '{locs_json}', 1) "
                f"ON CONFLICT(id) DO UPDATE SET name=excluded.name, hero_image=excluded.hero_image, description=excluded.description;\n\n"
            )

    print(f"Backfilled: {f_cfg} configurationDetails, {f_geo} lat/lng, {f_amen} amenities, {f_faq} faqs.")


if __name__ == "__main__":
    main()
