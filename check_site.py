"""Check project links, site assets and the public CV without browser dependencies."""
from html.parser import HTMLParser
from pathlib import Path
import re
from urllib.parse import urlsplit

import pymupdf


# Assemble the terms so the check can scan its own source.
blocked = re.compile(rb"(?:pi" rb"sence|18\s+" rb"months)", re.IGNORECASE)
PUBLIC_CV = Path("cyril-doss-isac-joseph-cv.pdf")
PORTFOLIO_URL = "https://cyril-doss14.github.io"


def check_public_content():
    violations = []
    for path in sorted(Path(".").rglob("*")):
        if ".git" in path.parts or not path.is_file():
            continue
        content = path.read_bytes()
        found = blocked.search(content)
        if path.suffix.lower() == ".pdf" or content.startswith(b"%PDF-"):
            with pymupdf.open(stream=content, filetype="pdf") as pdf:
                if pdf.is_encrypted:
                    raise SystemExit(f"Could not inspect encrypted PDF: {path}")
                text = "\n".join(page.get_text(sort=True) for page in pdf)
                if "\u00ad" in text:
                    raise SystemExit(f"Soft hyphen (U+00AD) in PDF text: {path}")
                if path == PUBLIC_CV and PORTFOLIO_URL not in text.split():
                    raise SystemExit(f"Portfolio URL must extract as {PORTFOLIO_URL}: {path}")
                metadata = "\n".join(str(value) for value in pdf.metadata.values())
                found = found or blocked.search(f"{text}\n{metadata}".encode("utf-8"))
        if found:
            violations.append(str(path))
    if violations:
        raise SystemExit("Restricted CV wording in:\n" + "\n".join(violations))


class Portfolio(HTMLParser):
    def __init__(self):
        super().__init__()
        self.cards = 0
        self.links = []
        self.ids = set()

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "article":
            self.cards += 1
        if "href" in attributes:
            self.links.append(attributes["href"])
        if "id" in attributes:
            self.ids.add(attributes["id"])


document = Portfolio()
document.feed(Path("index.html").read_text(encoding="utf-8"))
code = {u for u in document.links if u.startswith("https://github.com/cyril-doss14/")}
assert document.cards == len(code) == 11
for link in document.links:
    url = urlsplit(link)
    if not url.scheme and not url.netloc:
        if url.path:
            assert Path(url.path).is_file(), link
        if url.fragment:
            assert url.fragment in document.ids, link
assert PUBLIC_CV.read_bytes().startswith(b"%PDF-")
check_public_content()
