import { Schema } from "effect";
import { describe, expect, it } from "vite-plus/test";

import { PersonFile, SongFile, VideoFile } from "./files.ts";

const acceptsVideo = (title: string): boolean =>
  Schema.is(VideoFile)({ title, kind: "medley", url: "https://www.nicovideo.jp/watch/sm9" });

describe("データの文字", () => {
  it("記号をそのまま書いた題名は通す", () => {
    expect(acceptsVideo(`"R&B" <メドレー> Rock & Roll`)).toBe(true);
  });

  it.each(["&quot;メドレー&quot;", "Rock &amp; Roll", "&lt;合作&gt;", "It&#39;s"])(
    "HTML の書き方が残った題名 %s は断る",
    (title) => {
      expect(acceptsVideo(title)).toBe(false);
    },
  );

  it("曲名と人の別名でも断る", () => {
    expect(Schema.is(SongFile)({ title: "A &amp; B" })).toBe(false);
    expect(Schema.is(PersonFile)({ name: "A", aliases: ["A &amp; B"] })).toBe(false);
  });
});
