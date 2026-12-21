# Reading tracklist comments

The `comment-tracklists` task reads the comments of the Niconico medley videos that have no part list yet and prints the comments that look like a tracklist.

```sh
LIMIT=20 vp run -r comment-tracklists
```

It takes the videos from `data/videos/`, so it works from the checkout and needs no deploy, reads the comments of `LIMIT` Niconico videos that have no parts, and prints one JSON line for each video with its candidates, then a summary. `OFFSET` skips that many videos, `STRIDE` takes every nth video, and `DELAY_MS` sets the pause between requests, 1500 milliseconds by default.

The task sends one request at a time and only reads: it never writes to `data/`, and the comments are printed, not kept.
