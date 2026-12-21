import os
from urllib.parse import urlparse
import httpx

SAFE_BROWSING_ENDPOINT = "https://safebrowsing.googleapis.com/v4/threatMatches:find"


async def check_safe_browsing(url: str) -> dict:
    parsed = urlparse(url if url.startswith(("http://", "https://")) else f"http://{url}")
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise ValueError("Only valid HTTP/HTTPS URLs are supported.")

    api_key = os.getenv("GOOGLE_SAFE_BROWSING_API_KEY", "").strip()
    if not api_key:
        return {
            "provider": "Google Safe Browsing v4",
            "status": "unavailable",
            "threat_types": [],
            "message": "GOOGLE_SAFE_BROWSING_API_KEY is not configured.",
        }

    payload = {
        "client": {"clientId": "cyberguard-lk-research", "clientVersion": "1.0.0"},
        "threatInfo": {
            "threatTypes": ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE"],
            "platformTypes": ["ANY_PLATFORM"],
            "threatEntryTypes": ["URL"],
            "threatEntries": [{"url": parsed.geturl()}],
        },
    }

    async with httpx.AsyncClient(timeout=5.0) as client:
        resp = await client.post(f"{SAFE_BROWSING_ENDPOINT}?key={api_key}", json=payload)
        if resp.status_code != 200:
            return {
                "provider": "Google Safe Browsing v4",
                "status": "unavailable",
                "threat_types": [],
                "message": f"Provider returned HTTP {resp.status_code}.",
            }
        matches = resp.json().get("matches", [])
        if matches:
            return {
                "provider": "Google Safe Browsing v4",
                "status": "unsafe",
                "threat_types": sorted({m.get("threatType", "UNKNOWN") for m in matches}),
                "message": "Known unsafe URL reported by Google Safe Browsing.",
            }
        return {
            "provider": "Google Safe Browsing v4",
            "status": "no_match",
            "threat_types": [],
            "message": "No match found. Unknown URLs may still be malicious.",
        }
