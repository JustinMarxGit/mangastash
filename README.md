# MangaStash

A manga and comics server you run yourself, with an extension for [Mihon](https://mihon.app) on Android.

Press Download on a chapter in Mihon. Your server fetches it, saves it to your library as a CBZ file, and passes it on to your phone. The library is an ordinary folder that Jellyfin can read too. Deleting a chapter on the phone never deletes it on the server.

> **Early version.** The download chain, the web console and the Proxmox installer work. It has not been tested with Jellyfin or a real NAS yet, so keep a copy of anything you can't replace.

## Install on Proxmox

Run this on the Proxmox host, as root:

```sh
bash -c "$(curl -fsSL https://raw.githubusercontent.com/JustinMarxGit/mangastash/main/ct/mangastash.sh)"
```

It creates a Debian 13 container and installs MangaStash in it. Default settings ask nothing. Advanced settings let you choose the address, storage, VLAN and more. The container is privileged, because it needs that to connect network shares itself.

Already have a Debian 13 machine or container? Run this in it as root:

```sh
curl -fsSL https://raw.githubusercontent.com/JustinMarxGit/mangastash/main/install/install.sh | bash
```

## First steps

1. Open `http://YOUR-SERVER:8010` in a browser and sign in as `admin` with the password `mangastash`. You have to choose your own password before anything else opens. **A setup tour then walks you through the rest**, step by step. These are the same steps by hand:
2. **Using a NAS?** Run `mangastash-setup` in the container's console and connect the share. It then appears under `/mnt/mangastash`. Without a NAS, use `/srv/manga`.
3. Choose that folder on the Library page.
4. On your phone, install [the extension](https://github.com/JustinMarxGit/mangastash/releases/latest/download/mangastash-extension.apk). In Mihon, go to Browse, then Extensions, and trust MangaStash. Enter the server address, your username and your password in its settings.

| Command in the container | What it does |
|---|---|
| `mangastash-setup` | Connect or disconnect network shares, or reset the admin login |
| `mangastash-update` | Install the newest version. If it doesn't start, the previous one is put back |
| `journalctl -u mangastash -f` | Show the log |

**Don't open the port to the internet.** The server speaks plain HTTP. To use it away from home, go through a VPN such as NetBird or WireGuard, or put a reverse proxy with HTTPS in front that sends `X-Forwarded-Proto`.

## What it does

- **Keeps what you have.** Chapters already in your folder are found and used. Nothing in it is renamed, replaced or deleted.
- **Has a web console** for the library folder, people and their phones, and a live view of downloads.
- **Gives everyone their own login.** Admins add people, block them, or sign out a single phone.
- **Waits for your network share.** If the library folder goes offline, downloads pause and carry on when it is back.

## Where chapters come from

MangaStash only gets chapters from places that allow downloading:

- [Pepper&Carrot](https://www.peppercarrot.com) by David Revoy (CC BY 4.0).
- [Give My Regards to Black Jack](https://densho810.com/free/) by SHUHO SATO: all 13 volumes in English, which the author's own company lets anyone copy. A volume is about 400 MB, and unpacking one needs about 1 GB free on the server's own disk.

**Your own manga** works too. Copy CBZ files into the library folder, one folder for each series, and press Look for new files. Volumes may have folders of their own inside it. OPDS catalogues and more formats are planned.

There are no add-ons for sites that share comics without permission.

## Build it yourself

**The server** needs Linux, `clang`, `lld`, `curl`, `unzip`, `poppler-utils` and [Blood](https://github.com/anomalyco/blood) 0.0.28. Blood changes quickly, so other versions may not work.

```sh
cd server
blood build mangastash_app.main -o mangastash
mkdir -p ~/mangastash-data
./mangastash serve ~/mangastash-data 8010
```

**The extension** needs JDK 17, Gradle 9 and the Android SDK.

```sh
cd extension
echo "sdk.dir=$HOME/Android/Sdk" > local.properties
gradle assembleDebug
```

## Working on it

| Folder | What is in it |
|---|---|
| `server/core` | The server, with its tests beside each file |
| `server/console` | The web console. Run `python3 tools/embed.py` after changing it |
| `server/app` | The program people run |
| `server/dev` | A server for development only |
| `extension` | The Mihon extension, in Kotlin |
| `ct`, `install` | The Proxmox script, installer, setup menu and updater |

`tools/release.sh` builds the files of a release. Run one test file with `blood test core/library_tests.blood` from the `server` folder.

## Licence

MangaStash is free and open source under the [GNU AGPL 3.0](LICENSE) or any later version. You may use, change and share it. If you share a changed version, or let others use one over a network, you must offer them its source code under the same licence.

The fonts in `server/console/fonts` are under the SIL Open Font License; their licence texts are beside them. Pepper&Carrot belongs to David Revoy and its contributors. Give My Regards to Black Jack belongs to SHUHO SATO.
