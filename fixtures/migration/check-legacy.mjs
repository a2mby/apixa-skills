import { spawnSync } from "node:child_process";

const result = spawnSync("npx", ["tsc", "--noEmit", "-p", "tsconfig.legacy.json"], {
  stdio: "inherit",
});

if (result.status === 0) {
  console.error("legacy v2 client typechecked against apixa 3.0.0");
  process.exit(1);
}

console.log("legacy v2 client correctly rejected");
