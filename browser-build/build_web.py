from pathlib import Path
import re
import shutil
import subprocess
import sys
from urllib.request import urlopen


GAME_DIR = Path(__file__).resolve().parent
REPO_DIR = GAME_DIR.parent
WEB_DIR = GAME_DIR / "build" / "web"
VENDOR_DIR = GAME_DIR / "vendor"
BROWSERFS_FILE = VENDOR_DIR / "browserfs.min.js"
RUNTIME_DIR = WEB_DIR / "runtime"
PYGBAG_CDN = "https://pygame-web.github.io/cdn"
PYGBAG_VERSION_CDN = f"{PYGBAG_CDN}/0.9.3"
RUNTIME_FILES = {
    "0.9.3/pythons.js": f"{PYGBAG_VERSION_CDN}/pythons.js",
    "0.9.3/empty.html": f"{PYGBAG_VERSION_CDN}/empty.html",
    "0.9.3/empty.ogg": f"{PYGBAG_VERSION_CDN}/empty.ogg",
    "0.9.3/cpythonrc.py": f"{PYGBAG_VERSION_CDN}/cpythonrc.py",
    "0.9.3/cpython312/main.js": f"{PYGBAG_VERSION_CDN}/cpython312/main.js",
    "0.9.3/cpython312/main.data": f"{PYGBAG_VERSION_CDN}/cpython312/main.data",
    "0.9.3/cpython312/main.wasm": f"{PYGBAG_VERSION_CDN}/cpython312/main.wasm",
    "vt.js": f"{PYGBAG_CDN}/vt.js",
    "vtx.js": f"{PYGBAG_CDN}/vtx.js",
    "vt/xterm.js": f"{PYGBAG_CDN}/vt/xterm.js",
    "vt/xterm.css": f"{PYGBAG_CDN}/vt/xterm.css",
    "vt/xterm-addon-image.js": f"{PYGBAG_CDN}/vt/xterm-addon-image.js",
}


def download_runtime():
    for relative_path, url in RUNTIME_FILES.items():
        destination = RUNTIME_DIR / relative_path
        destination.parent.mkdir(parents=True, exist_ok=True)
        if destination.is_file() and destination.stat().st_size:
            continue
        with urlopen(url, timeout=180) as response:
            content = response.read()
        if not content:
            raise RuntimeError(f"Pygbag returned an empty runtime asset: {url}")
        destination.write_bytes(content)



def patch_vtx_runtime():
    vtx_file = RUNTIME_DIR / "vtx.js"
    vtx_source = vtx_file.read_text(encoding="utf-8")
    original = 'xterm_cdn = window.Module.config.cdn+"../vt/"'
    corrected = 'xterm_cdn = new URL(window.Module.config.cdn+"../vt/", window.location.href).href'

    if corrected in vtx_source:
        print("VTX runtime URL already corrected.")
        return

    if vtx_source.count(original) != 1:
        raise RuntimeError("Unexpected vtx.js content; no change made.")

    vtx_file.write_text(vtx_source.replace(original, corrected, 1), encoding="utf-8")
    print("Corrected VTX runtime URL.")


def patch_index():
    index_file = WEB_DIR / "index.html"
    index_html = index_file.read_text(encoding="utf-8")
    replacements = (
        (
            'src="https://pygame-web.github.io/cdn/0.9.3/pythons.js"',
            'src="runtime/0.9.3/pythons.js"',
        ),
        (
            'src="https://pygame-web.github.io/cdn/0.9.3/empty.html"',
            'src="runtime/0.9.3/empty.html"',
        ),
        (
            'cdn : "https://pygame-web.github.io/cdn/0.9.3/"',
            'cdn : "./runtime/0.9.3/"',
        ),
        (
            'cdn : "runtime/0.9.3/"',
            'cdn : "./runtime/0.9.3/"',
        ),
        (
            'cdn : "./runtime/0.9.3/"',
            'cdn : "./runtime/0.9.3/"',
        ),
    )
    for original, replacement in replacements:
        if original in index_html:
            index_html = index_html.replace(original, replacement, 1)

    # Use one mobile viewport declaration; pygbag may generate duplicate tags.
    viewport_tag = (
        '<meta name="viewport" content="width=device-width, initial-scale=1, '
        'maximum-scale=1, user-scalable=no, viewport-fit=cover">'
    )
    index_html, viewport_count = re.subn(
        r'\s*<meta name=.viewport.[^>]*>',
        "",
        index_html,
    )
    if viewport_count < 1:
        raise RuntimeError("Could not find the generated viewport meta tag.")

    charset_tag = '    <meta charset="UTF-8">'
    if index_html.count(charset_tag) != 1:
        raise RuntimeError("Unexpected HTML charset structure; no viewport patch made.")
    index_html = index_html.replace(
        charset_tag,
        charset_tag + "\n    " + viewport_tag,
        1,
    )

    mobile_css = """
        /* THREATFORGE mobile browser sizing; preserve the 16:9 game canvas. */
        html, body {
            width: 100%;
            height: 100%;
            min-height: 100%;
            margin: 0;
            padding: 0;
            overflow: hidden;
            background: #000;
        }

        body {
            min-height: 100vh;
            min-height: 100dvh;
            touch-action: none;
            overscroll-behavior: none;
        }

        canvas.emscripten:not([hidden]) {
            width: 100vw;
            height: 100vh;
            height: 100dvh;
            position: fixed;
            inset: 0;
            touch-action: none;
        }
    """
    style_end = "    </style>"
    if index_html.count(style_end) != 1:
        raise RuntimeError("Unexpected HTML style block; no CSS patch made.")
    index_html = index_html.replace(
        style_end,
        mobile_css + "\\n" + style_end,
        1,
    )

    required_settings = (
        'src="runtime/0.9.3/pythons.js"',
        'src="runtime/0.9.3/empty.html"',
        'cdn : "./runtime/0.9.3/"',
    )
    for setting in required_settings:
        if setting not in index_html:
            raise RuntimeError(f"Pygbag generated an unexpected browser index: missing {setting}")

    browserfs_tag = re.compile(r'<script src="(?:[^"]*/)?browserfs\.min\.js"></script>')
    index_html, replacements_count = browserfs_tag.subn(
        '<script src="browserfs.min.js"></script>',
        index_html,
        count=1,
    )
    if replacements_count == 0 and '<script src="browserfs.min.js"></script>' not in index_html:
        raise RuntimeError(f"Expected a Pygbag BrowserFS script tag in {index_file}")
    index_file.write_text(index_html, encoding="utf-8")
    shutil.copyfile(BROWSERFS_FILE, WEB_DIR / BROWSERFS_FILE.name)

    for license_name in ("BROWSERFS-LICENSE.txt", "PYGBAG-LICENSE.txt"):
        shutil.copyfile(VENDOR_DIR / license_name, WEB_DIR / license_name)


def main():
    if not BROWSERFS_FILE.is_file():
        raise FileNotFoundError(f"Missing vendored BrowserFS runtime: {BROWSERFS_FILE}")

    subprocess.run(
        [sys.executable, "-m", "pygbag", "--build", str(GAME_DIR)],
        cwd=REPO_DIR,
        check=True,
    )

    download_runtime()
    patch_vtx_runtime()
    patch_index()
    print(f"Prepared original THREATFORGE web build: {WEB_DIR}")


if __name__ == "__main__":
    main()
