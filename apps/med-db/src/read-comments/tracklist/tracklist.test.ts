import { expect, it } from "@effect/vitest";
import { Array as Arr, pipe } from "effect";

import { candidatesOf } from "./tracklist.ts";
import type { NicoComment } from "./tracklist.ts";

/** @hime5 med-db.read-comments.tracklist.test.tracklist-comment */
const TRACKLIST_COMMENT = 1;

/** @hime5 med-db.read-comments.tracklist.test.chat-comment */
const CHAT_COMMENT = 2;

/** @hime5 med-db.read-comments.tracklist.test.timestamps */
const TIMESTAMPS = 4;

const comment = (no: number, body: string): NicoComment => ({ no, vposMs: no, body });

it("時刻が4つ以上並ぶコメントだけを曲目の候補にする", () => {
  const found = candidatesOf([
    comment(TRACKLIST_COMMENT, "0:00 曲A\n1:10 曲B\n2:20 曲C\n1:02:03 曲D"),
    comment(CHAT_COMMENT, "ここ好き 1:30 から"),
  ]);

  expect(
    pipe(
      found,
      Arr.map(({ no, stamps }) => [no, stamps]),
    ),
  ).toStrictEqual([[TRACKLIST_COMMENT, TIMESTAMPS]]);
});

it("比率や小数は時刻に数えない", () => {
  expect(candidatesOf([comment(CHAT_COMMENT, "16:9 4:3 1.5:2.5 3:2 21:9")])).toStrictEqual([]);
});
