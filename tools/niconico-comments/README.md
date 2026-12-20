# Niconico comments

The tool that reads the comments of the Niconico medley videos of Med DB that have no part list yet and prints the comments that look like a tracklist. What it needs is in the [README of the repository](../../README.md).

```sh
LIMIT=20 vp run -r comment-tracklists
```

It takes the list of videos from [med-db.masseater.dev/data/videos.json](https://med-db.masseater.dev/data/videos.json), reads the comments of `LIMIT` videos that have no parts, and prints one JSON line for each video with its candidates, then a summary. `OFFSET` skips that many videos, `STRIDE` takes every nth video, and `DELAY_MS` sets the pause between requests, 1500 milliseconds by default.

The tool sends one request at a time and only reads: it never writes to Med DB, and the comments are printed, not kept.
