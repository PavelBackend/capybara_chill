"""Copy the shared web scene into the iOS app bundle before opening Xcode."""
from pathlib import Path
import re
import shutil

root = Path(__file__).resolve().parents[1]
destination = root / "mobile" / "ios" / "CapybaraFM" / "Web"
shutil.copytree(root / "static", destination, dirs_exist_ok=True)
css = destination / "style.css"
css.write_text(re.sub(r"@import url\([^;]+;", "", css.read_text(encoding="utf-8"), count=1), encoding="utf-8")
print(destination)
