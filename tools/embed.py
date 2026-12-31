#!/usr/bin/env python3
"""Packs server/console into server/core/console_files.blood, so the server is one file.

Run it after changing anything in server/console, or VERSION. `--check` only says whether that was done.
"""
import base64, pathlib, re, sys

root = pathlib.Path(__file__).resolve().parent.parent / "server"
console = root / "console"
target = root / "core" / "console_files.blood"

# One script in the end. The order matters only for shell, which starts everything
SCRIPTS = ["base", "account", "library", "downloads", "storage", "people", "server", "tour", "shell"]

style = (console / "console.css").read_text()
style = re.sub(r"url\((fonts/[\w.]+)\)", lambda m: "url(data:font/woff2;base64," + base64.b64encode((console / m[1]).read_bytes()).decode() + ")", style)
files = {"PAGE": (console / "index.html").read_text(), "STYLE": style, "SCRIPT": "\n".join((console / "js" / f"{part}.js").read_text() for part in SCRIPTS).replace("__VERSION__", (root.parent / "VERSION").read_text().strip())}


def literal(text):
    marks = "#"
    while '"' + marks in text:
        marks += "#"
    return f'r{marks}"{text}"{marks}'


made = "/// Made by tools/embed.py from server/console. Change the files there, not this one.\nnamespace mangastash.console_files\n\n"
made += "\n\n".join(f"pub const {name}: str = {literal(text)}" for name, text in files.items()) + "\n"
if "--check" in sys.argv:
    sys.exit(0 if target.exists() and target.read_text() == made else "console_files.blood is out of date: run tools/embed.py")
target.write_text(made)
