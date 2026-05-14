import json
import os
from datetime import datetime, timezone


def parse_label_values(label_values: list) -> dict:
    """Extract flat fields from Instagram's nested label_values structure."""
    result = {
        "url": None,
        "caption": None,
        "title": None,
        "username": None,
        "hashtags": [],
    }

    for item in label_values:
        label = item.get("label")
        value = item.get("value", "")
        title = item.get("title")

        if label == "URL":
            result["url"] = value
        elif label == "Caption":
            result["caption"] = value
        elif label == "Title":
            result["title"] = value if value else None

        elif title == "Owner":
            for sub in item.get("dict", []):
                for field in sub.get("dict", []):
                    if field.get("label") == "Username":
                        result["username"] = field.get("value")

        elif title == "Hashtags":
            for sub in item.get("dict", []):
                for field in sub.get("dict", []):
                    if field.get("label") == "Name":
                        result["hashtags"].append(field.get("value"))

    return result


def build_description(caption: str | None, hashtags: list, username: str | None) -> str:
    """Build a meaningful description string for classification from available fields."""
    parts = []

    if caption:
        # Strip hashtag lines from caption body — they're already in hashtags list
        clean_lines = [
            line for line in caption.splitlines()
            if not line.strip().startswith("#")
        ]
        clean_caption = " ".join(clean_lines).strip()
        if clean_caption:
            parts.append(clean_caption)

    if hashtags:
        parts.append("Tags: " + ", ".join(hashtags))

    if username:
        parts.append(f"Creator: @{username}")

    return " | ".join(parts) if parts else ""


def parse_saved_posts(filepath: str) -> list[dict]:
    """
    Parse Instagram's saved_posts.json export into a list of node dicts
    ready to be passed to the POST /nodes endpoint or context_map directly.

    Each returned dict matches the NodeCreate schema:
    {
        "url": str,
        "platform": "instagram",
        "title": str | None,
        "description": str,
        "thumbnail": None,
        "saved_at": ISO8601 string
    }

    Posts without a URL are skipped (Instagram sometimes includes non-reel saves).
    """
    if not os.path.exists(filepath):
        raise FileNotFoundError(f"Instagram export not found: {filepath}")

    with open(filepath, "r", encoding="utf-8") as f:
        raw = json.load(f)

    nodes = []

    for post in raw:
        timestamp = post.get("timestamp")
        label_values = post.get("label_values", [])

        fields = parse_label_values(label_values)

        # Skip posts with no URL — nothing useful to save
        if not fields["url"]:
            continue

        description = build_description(
            fields["caption"],
            fields["hashtags"],
            fields["username"],
        )

        saved_at = (
            datetime.fromtimestamp(timestamp, tz=timezone.utc).isoformat()
            if timestamp
            else datetime.now(tz=timezone.utc).isoformat()
        )

        nodes.append({
            "url": fields["url"],
            "platform": "instagram",
            "title": fields["title"] or fields["username"] or "Untitled",
            "description": description,
            "thumbnail": None,
            "saved_at": saved_at,
        })

    return nodes


def parse_and_print_sample(filepath: str, n: int = 3):
    """Dev helper — parse and print n sample nodes to check output."""
    nodes = parse_saved_posts(filepath)
    print(f"Parsed {len(nodes)} nodes total\n")
    for node in nodes[:n]:
        print(json.dumps(node, indent=2, ensure_ascii=False))
        print("---")


if __name__ == "__main__":
    import sys
    path = sys.argv[1] if len(sys.argv) > 1 else "saved_posts.json"
    parse_and_print_sample(path)
