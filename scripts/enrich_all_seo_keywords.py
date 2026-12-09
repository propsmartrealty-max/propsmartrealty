#!/usr/bin/env python3
"""
Enrich all projects in src/data/mockData.ts with comprehensive Pune & Mumbai
real estate market seoKeywords (12-16 high-intent keywords per project) and
SERP-hardened metaDescription (145-160 chars).
"""

import json
import os
import re

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MOCK_DATA_PATH = os.path.join(BASE_DIR, "src/data/mockData.ts")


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


def main():
    with open(MOCK_DATA_PATH, "r", encoding="utf-8") as f:
        content = f.read()

    m_loc = re.search(r"export const LOCATIONS: Locality\[\] = (\[[\s\S]*?\]);\s*export const BUILDERS", content)
    m_bld = re.search(r"export const BUILDERS: Builder\[\] = (\[[\s\S]*?\]);\s*export const PROJECTS", content)
    m_prj = re.search(r"export const PROJECTS: Project\[\] = (\[[\s\S]*?\]);\s*$", content)
    if not (m_loc and m_bld and m_prj):
        raise ValueError("Failed to parse mockData.ts")

    locations = json.loads(m_loc.group(1))
    builders = json.loads(m_bld.group(1))
    projects = json.loads(m_prj.group(1))

    builder_names = {b["id"]: b["name"] for b in builders}

    enriched_kw = 0
    enriched_meta = 0

    for p in projects:
        title = p.get("title", "").strip()
        loc = p.get("location", "Pune").strip()
        city = p.get("city", "Pune").strip() or "Pune"
        bname = builder_names.get(p.get("builderId", ""), "").strip()
        rera = (p.get("reraId") or "").strip()
        configs = [c.strip() for c in (p.get("configurations") or []) if c]
        status = (p.get("status") or "Under Construction").strip()
        price = (p.get("exactPrice") or p.get("priceRange") or "On Request").strip()

        existing_kw = p.get("seoKeywords") or []
        generated_kw = [
            f"{title} {loc}",
            f"{title} {city} price",
            f"{title} floor plan",
            f"{title} brochure",
            f"{title} possession date",
            f"{title} reviews",
        ]
        if rera and rera.startswith(("P5", "PR")):
            generated_kw.append(f"{title} MahaRERA {rera}")
        if bname:
            generated_kw.append(f"{bname} projects in {loc}")
            generated_kw.append(f"{bname} {city}")
        for cfg in configs[:2]:
            generated_kw.append(f"{cfg} flats in {loc} {city}")
            generated_kw.append(f"buy {cfg} in {loc}")
        generated_kw.extend([
            f"flats in {loc} {city}",
            f"new residential projects in {loc}",
            f"{status.lower()} flats in {loc}",
            f"0% brokerage flats in {loc}",
            f"buy directly from builder {city}",
        ])

        merged_kw = dedup_preserve(list(existing_kw) + generated_kw)[:16]
        if len(merged_kw) > len(existing_kw):
            enriched_kw += 1
        p["seoKeywords"] = merged_kw

        if not p.get("metaDescription") or len(p.get("metaDescription", "")) < 60:
            cfg_str = " & ".join(configs[:2]) if configs else "Luxury"
            price_str = f"Starting {price}. " if price and "request" not in price.lower() else ""
            rera_str = f"MahaRERA {rera}. " if rera and rera.startswith(("P5", "PR")) else "MahaRERA Verified. "
            by_str = f" by {bname}" if bname else ""
            meta = f"Buy {cfg_str} in {title}{by_str}, {loc} {city}. {price_str}0% Brokerage. {rera_str}Floor plans & direct builder pricing."
            p["metaDescription"] = meta[:160].strip()
            enriched_meta += 1

    new_mock = (
        "import { Locality, Builder, Project } from '../types';\n\n"
        f"export const LOCATIONS: Locality[] = {json.dumps(locations, indent=2, ensure_ascii=False)};\n\n"
        f"export const BUILDERS: Builder[] = {json.dumps(builders, indent=2, ensure_ascii=False)};\n\n"
        f"export const PROJECTS: Project[] = {json.dumps(projects, indent=2, ensure_ascii=False)};\n"
    )
    with open(MOCK_DATA_PATH, "w", encoding="utf-8") as f:
        f.write(new_mock)

    print(f"Enriched {len(projects)} projects: {enriched_kw} keyword sets updated, {enriched_meta} metaDescriptions added.")


if __name__ == "__main__":
    main()
