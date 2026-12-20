# Med DB

![Med DB logo](.github/logo.svg)

Med DB is a database of which songs and videos were used in [Niconico](https://www.nicovideo.jp) medleys and collaborations and who made their parts, and anyone can read it on its own subdomain of [masseater.dev](https://masseater.dev). This repository holds the data files, the code that builds them into pages, and a tool that finds tracklists in the comments of videos that have no part list yet.

## Usage

You need [Node.js](https://nodejs.org) 26.15.1 and [Vite+](https://viteplus.dev), which runs every task of this repository. The pages are rendered with [plover](https://github.com/masseater/plover), a framework for [Effect](https://effect.website) UI apps on [Cloudflare Workers](https://developers.cloudflare.com/workers/), and deployed with [Alchemy](https://alchemy.run). `vp dev` runs the Worker in [workerd](https://github.com/cloudflare/workerd), the runtime of Cloudflare Workers.

```sh
vp install
cd apps/*
vp dev
```

Vite prints the address of the site. `vp run verify` at the root of the repository runs every check except the tests, and `vp run ci` runs the tests too.

## Adding a song

Every song, video and person is a JSON file named after its id, in a directory of `data/` for its kind. A new entry takes the next free number.

```sh
next=$(( $(ls data/songs | sort -n | tail -1 | cut -d. -f1) + 1 ))
echo '{"title": "Example Song", "artist": "Example Artist"}' > data/songs/$next.json
```

The site now lists the song at `/songs/<id>`, where `<id>` is the number the command chose. The fields of each kind are described in the README of the site under [apps](apps), and the tool that reads tracklist comments in the README of the tool under [tools](tools).
