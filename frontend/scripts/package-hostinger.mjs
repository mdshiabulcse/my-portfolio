// Assembles a ready-to-upload folder for a Node.js host (Hostinger) from a finished `next build`
// (output: "standalone"). Run it on Linux (CI or WSL) so native modules such as `sharp` match the server.
//
//   npm run build && node scripts/package-hostinger.mjs
//
// Result: frontend/dist-hostinger/  (server.js, node_modules, .next/static, public, tmp/restart.txt)
// Upload the CONTENTS of that folder to the Node.js app's folder, then restart the app.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const standalone = join(root, ".next", "standalone");
const out = join(root, "dist-hostinger");

if (!existsSync(join(standalone, "server.js"))) {
  console.error("No standalone build found. Run `npm run build` first (next.config.ts must use output: \"standalone\").");
  process.exit(1);
}

if (process.platform !== "linux" && !process.env.ALLOW_NON_LINUX) {
  console.error(
    [
      `This machine is ${process.platform}. The standalone build bundles native image tools (sharp) for the OS it was built on,`,
      "and Hostinger runs Linux, so next/image would fail there.",
      "Build on Linux instead (GitHub Actions workflow \"Deploy frontend to Hostinger\", WSL, or let Hostinger build it from Git).",
      "Set ALLOW_NON_LINUX=1 to package anyway (only if you know the server needs no image optimisation).",
    ].join("\n"),
  );
  process.exit(1);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

cpSync(standalone, out, { recursive: true });
cpSync(join(root, ".next", "static"), join(out, ".next", "static"), { recursive: true });
if (existsSync(join(root, "public"))) cpSync(join(root, "public"), join(out, "public"), { recursive: true });

// Passenger (used by Hostinger Node.js hosting) restarts the app when tmp/restart.txt changes.
mkdirSync(join(out, "tmp"), { recursive: true });
writeFileSync(join(out, "tmp", "restart.txt"), `${new Date().toISOString()}\n`);

const files = readdirSync(out);
console.log(`Packaged to ${out}`);
console.log(`Top level: ${files.join(", ")}`);
console.log("Start file: server.js   |   Do not upload .htaccess from here — merge frontend/.htaccess by hand (see docs/DEPLOY-HOSTINGER.md).");
