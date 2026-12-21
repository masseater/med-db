import { enableCompileCache } from "node:module";

enableCompileCache();

const { runCommentTracklists } = await import("#/read-comments/index.ts");

runCommentTracklists();
