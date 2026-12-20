# Med DB site

The site of Med DB at [med-db.masseater.dev](https://med-db.masseater.dev), a database of the songs and videos used in Niconico medleys and collaborations that anyone can read. What it needs and how to run it are in the [README of the repository](../../README.md).

A video page lists the parts of a medley or a collaboration with the song of each part, the video it quotes and the people who made it. A song page shows the videos that use the song and, for videos whose parts are in order, the songs played right before and after it and the songs layered over it. A person page lists the parts that person worked on. Every list draws its first 100 rows and adds 100 more as the end of the list comes near the screen.

## Data files

The files in `data/` are the whole database, and a push to main renders every page from them. `data/videos/<id>.json` holds a video, `data/songs/<id>.json` a song and `data/people/<id>.json` a person, and the number in the file name is the id in the address of its page, `/videos/<id>`, `/songs/<id>` or `/people/<id>`. A new entry takes the next free number, and an id is never renumbered because its address is shared.

A field with no value is left out instead of written empty. The shapes are `VideoFile`, `SongFile` and `PersonFile` in `src/catalog/files.ts`, and the build stops on a file that does not match its shape or on a part that names a song, a video or a person that does not exist.

`parts` of a video lists its parts in order. A part names its song with `song`, the video it quotes with `refVideo`, and its makers with `staff`, whose `role` is `audio`, `video` or `other`. `"partsOrdered": true` says that the order of `parts` is the order in the video.
