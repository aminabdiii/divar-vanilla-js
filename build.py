import json
from pathlib import Path
from shutil import copy2, copytree
from urllib.parse import urlsplit

root = Path(__file__).resolve().parent
env_file = root / ".env"
if not env_file.is_file():
    raise SystemExit("Create .env from .env.example before building.")

api_url = ""
for line in env_file.read_text(encoding="utf-8").splitlines():
    key, _, value = line.partition("=")
    if key.strip() == "DIVAR_API_URL":
        api_url = value.strip().rstrip("/")

parsed_url = urlsplit(api_url)
if parsed_url.scheme not in {"http", "https"} or not parsed_url.hostname:
    raise SystemExit("Set DIVAR_API_URL to an HTTP or HTTPS URL in .env.")

dist = root / "dist"
dist.mkdir(exist_ok=True)
copy2(root / "index.html", dist / "index.html")
for directory in ("pages", "public", "utils", "vendor"):
    copytree(root / directory, dist / directory, dirs_exist_ok=True)

(dist / "utils" / "config.js").write_text(
    f"export const baseUrl = {json.dumps(api_url)};\n", encoding="utf-8"
)
