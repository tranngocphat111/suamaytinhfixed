import { cpSync, existsSync } from "fs";
import path from "path";

const root = process.cwd();
const standaloneDir = path.join(root, ".next", "standalone");

if (existsSync(standaloneDir)) {
  const pubSrc = path.join(root, "public");
  const pubDest = path.join(standaloneDir, "public");
  if (existsSync(pubSrc)) {
    cpSync(pubSrc, pubDest, { recursive: true, force: true });
  }

  const staticSrc = path.join(root, ".next", "static");
  const staticDest = path.join(standaloneDir, ".next", "static");
  if (existsSync(staticSrc)) {
    cpSync(staticSrc, staticDest, { recursive: true, force: true });
  }
  console.log("✓ Synced public/ and .next/static into .next/standalone/");
}
