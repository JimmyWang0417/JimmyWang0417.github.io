"""Copy the profile banner and toolkit from a local JimmyWang0417 checkout."""

from html import escape
from pathlib import Path
from shutil import copyfile
import json
import re
import sys
import xml.etree.ElementTree as ET

site = Path(__file__).resolve().parents[1]
profile = Path(sys.argv[1]) if len(sys.argv) > 1 else site.parent / "JimmyWang0417"
readme = (profile / "README.md").read_text()
table = ET.fromstring(readme[readme.index("<table>"):readme.index("</table>") + 8])
page = site / "index.html"
html = page.read_text()
translations = site / "js/i18n.js"
strings = translations.read_text()

# Keep the site's translation keys, including the localized contest title.
keys = {
    "C++": "skCpp", "Python": "skPy", "JavaScript": "skJs", "Git": "skGit",
    "Kotlin": "skKotlin", "ArkTS": "skArkTS", "HarmonyOS": "skHarmonyOS", "Linux": "skLinux",
    "TypeScript": "skTs", "PyQt5": "skQt", "NixOS": "skNix", "GitHub Actions": "skActions",
    "Codex": "skCodex", "Claude Code": "skClaude", "Antigravity": "skAntigravity",
    "Paseo": "skPaseo", "Competitive Programming": "skCp", "AI Infra": "skAi",
    "Markdown": "skMarkdown", "Minecraft": "skMc",
}
items = []
icons = {}
for card in table.iter("td"):
    name = card.findtext("strong")
    key = keys.pop(name)
    caption = card.findtext("sub")
    source = Path(card.find(".//img").attrib["src"]).name
    icon = source.replace("-light.svg", ".svg")
    icons[icon] = source
    title = ' data-i18n="skCpTitle"' if key == "skCp" else ""
    items.append(
        f'            <li>\n'
        f'              <img class="skill-icon" src="assets/icons/{icon}" width="32" height="32" alt="">\n'
        f'              <strong{title}>{escape(name)}</strong><span data-i18n="{key}">{escape(caption)}</span>\n'
        f'            </li>'
    )
    # Only the English caption comes from the profile.
    strings, count = re.subn(rf'^    {key}: ".*",$', lambda _: f'    {key}: {json.dumps(caption)},',
                             strings, count=1, flags=re.MULTILINE)
    if not count:
        raise ValueError(f"Add translations for {name} in js/i18n.js")
if keys:
    raise ValueError(f"Missing profile cards: {list(keys)}")

start = html.index("\n", html.index('<ul class="skills-grid"')) + 1
end = html.index("          </ul>", start)
banner = (profile / "assets/profile-banner-light.svg").read_text()
(site / "assets/banner.svg").write_text(banner.replace("Jimmy Wang", "Junrui Wang"))
icons["NOTICE.txt"] = "NOTICE.txt"
for dst, src in icons.items():
    copyfile(profile / "assets/icons" / src, site / "assets/icons" / dst)
page.write_text(html[:start] + "\n".join(items) + "\n" + html[end:])
translations.write_text(strings)
