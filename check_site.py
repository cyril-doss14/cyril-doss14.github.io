"""Check project links, site assets and the public CV without browser dependencies."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit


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
assert document.cards == len(code) == 10
for link in document.links:
    url = urlsplit(link)
    if not url.scheme and not url.netloc:
        if url.path:
            assert Path(url.path).is_file(), link
        if url.fragment:
            assert url.fragment in document.ids, link
assert Path("cyril-doss-isac-joseph-cv.pdf").read_bytes().startswith(b"%PDF-")
