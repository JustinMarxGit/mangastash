"""Stands in for install/mangastash-control in the browser walk-through. Nothing it says is real.

    python3 -I tools/fake-control.py SOCKET LIBRARY
"""
import json, os, socketserver, sys, threading, time

path, state = sys.argv[1], {"shares": [], "job": None, "latest": None, "started": time.time()}
version = open(os.path.join(os.path.dirname(__file__), "../VERSION")).read().strip()
NOTES = "A newer version, for trying the button.\n\n**New**\n\n- **Import folder.** Drop files in and they are sorted.\n- Run `nothing` by hand. See [the project](https://github.com/JustinMarxGit/mangastash)."


def job(action, steps, end="done", items=()):
    made = {"id": time.time_ns(), "action": action, "about": "", "state": "running", "message": steps[0], "items": []}
    state["job"] = made

    def work():
        for step in steps[:-1]:
            made["message"] = step
            time.sleep(0.9)
        made.update(state=end, message=steps[-1], items=list(items))

    threading.Thread(target=work, daemon=True).start()
    return {"job": made["id"]}


def answer(action, v):
    if action == "status":
        return {"version": version, "port": int(os.environ.get("PORT", 8011)), "addresses": ["192.168.1.20"], "up": int(time.time() - state["started"]) + 93600,
                "memory": {"total": 1073741824, "free": 812646400}, "disk": {"total": 8589934592, "free": 5368709120},
                "library": {"total": 8001563222016, "free": 2110000000000} if v[0] else None, "shares": state["shares"], "latest": state["latest"], "job": state["job"]}
    if action == "log":
        return {"log": "2026-12-31T18:00:01+00:00 mangastash[210]: MangaStash listens on port 8010\n2026-12-31T18:00:03+00:00 mangastash[210]: library: 4 chapters in /srv/manga"}
    if action == "check":
        threading.Timer(1, lambda: state.update(latest={"version": os.environ.get("NEWEST", version), "notes": NOTES, "error": "", "checked": int(time.time()) + 1})).start()
        return {"ok": True}
    if action == "share-find":
        if v[1] == "192.168.1.99":
            return job(action, ["Asking 192.168.1.99 for its shared folders", "Nothing answered at 192.168.1.99. Check the address, that the NAS is on, and that this kind of sharing is switched on there."], "failed")
        if v[0] == "smb" and v[3] == "wrong":
            return job(action, ["Asking", "The NAS didn't accept that username and password."], "failed")
        return job(action, ["Asking " + v[1], "Found"], items=["Data Store", "Backups", "media"] if v[0] == "smb" else ["/mnt/pool/media"])
    if action in ("share-smb", "share-nfs"):
        state["shares"].append({"name": v[0], "state": "connected", "kind": action[6:], "address": v[1]})
        return job(action, ["Connecting", f"Connected. It is in /mnt/mangastash/{v[0]}."])
    if action == "share-login":
        return job(action, ["Connecting with the new login", "The NAS didn't allow it. The old login is still in place."], "failed")
    if action == "share-remove":
        state["shares"] = [s for s in state["shares"] if s["name"] != v[0]]
        return job(action, ["Disconnecting", f"Removed {v[0]}. Its files are still on the NAS."])
    if action == "packages":
        return job(action, ["Asking Debian what is new", "Installing 4 Debian updates", "Installed 4 Debian updates."])
    if action == "update":
        return job(action, ["Downloading 9.9.9", "Installing", "MangaStash is now on 9.9.9"])
    return job(action, ["Working", "Done."])


class Request(socketserver.StreamRequestHandler):
    def handle(self):
        action, count = self.rfile.readline().decode().split()
        values = [self.rfile.readline().decode().rstrip("\n") for _ in range(int(count))]
        self.wfile.write((json.dumps(answer(action, values)) + "\n").encode())


if os.path.exists(path):
    os.unlink(path)
socketserver.ThreadingUnixStreamServer(path, Request).serve_forever()
