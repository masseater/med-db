import { layer as nodeServices } from "@effect/platform-node/NodeServices";
import { expect, it } from "@effect/vitest";
import { Effect, FileSystem, Path, Record as Rec } from "effect";

import { partLessVideos } from "./part-less-videos.ts";

const video = (fields: string): string =>
  `{"title":"動画","kind":"medley","url":"https://example.com"${fields}}`;

/** @hime5 med-db.read-comments.part-less-videos.test.files */
const FILES: Readonly<Record<string, string>> = {
  "1.json": video(',"videoId":"sm1","parts":[{"song":1}]'),
  "2.json": video(',"videoId":"sm2"'),
  "3.json": video(',"videoId":"EFv9KuB0i_M"'),
  "4.json": video(',"videoId":"nm4","parts":[]'),
  "5.json": video(""),
  "6.json": video(',"videoId":"so6"'),
  "07.json": video(',"videoId":"sm7"'),
  "notes.json": "{}",
};

it.layer(nodeServices)("data/videos", (suite) => {
  suite.effect("パートが無いニコニコ動画の動画だけを data/videos から id の順に返す", () =>
    Effect.gen(function* listing() {
      const fs = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const data = yield* fs.makeTempDirectoryScoped();
      yield* fs.makeDirectory(path.join(data, "videos"));
      yield* Effect.forEach(
        Rec.toEntries(FILES),
        ([name, text]) => fs.writeFileString(path.join(data, "videos", name), text),
        { concurrency: 1 },
      );

      const found = yield* partLessVideos(data);

      expect(found).toStrictEqual([
        { id: 2, videoId: "sm2" },
        { id: 4, videoId: "nm4" },
        { id: 6, videoId: "so6" },
      ]);
    }).pipe(Effect.scoped),
  );

  suite.effect("スキーマに合わない動画のファイルは、ファイル名つきの失敗にする", () =>
    Effect.gen(function* failing() {
      const fs = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const data = yield* fs.makeTempDirectoryScoped();
      yield* fs.makeDirectory(path.join(data, "videos"));
      yield* fs.writeFileString(path.join(data, "videos", "1.json"), "{}");

      const failure = yield* partLessVideos(data).pipe(Effect.flip);

      expect(failure.message).toContain("1.json");
    }).pipe(Effect.scoped),
  );
});
