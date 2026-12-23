import simpleGit from "simple-git";
import semver from "semver";
import dateFormat from "dateformat";
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const src = simpleGit(__dirname + "/../binaryen");
const tags = await src.tags({ "--sort": "-committerdate" });
const tag = tags.all.find(tag => /^version_\d+$/.test(tag)); // see: https://github.com/WebAssembly/binaryen/issues/1156
if (!tag) throw Error("No matching Binaryen tag");

if (process.argv[2] === "tag") {
  console.log(tag);
} else {
  const dst = simpleGit(__dirname + "/..");
  const refs = await dst.listRemote(["--tags", "--refs", "--sort=-version:refname", "origin", "refs/tags/v*"]);
  const latest = /\trefs\/tags\/v(\d+\.\d+\.\d+)(?:-|$)/m.exec(refs);
  if (!latest) throw Error("No matching binaryen.js tag");

  const version = tag.slice("version_".length) + ".0.0";
  if (semver.gt(version, latest[1]))
    console.log(version);
  else
    console.log(version + "-nightly." + dateFormat(Date.UTC(), "yyyymmdd"));
}
