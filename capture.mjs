// Takes the four dossier screenshots with headless Chrome against the
// local static server. Each ?shot=N state is a real staged run.
import { execFileSync, spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const chrome = join(homedir(), ".cache/ms-playwright/chromium-1148/chrome-linux/chrome");
if (!existsSync(chrome)) throw new Error(`chrome not found at ${chrome}`);

const server = spawn("node", ["serve.ts"], { stdio: "ignore" });
await new Promise((resolve) => setTimeout(resolve, 900));

const shots = [
  ["1-cover", 1],
  ["2-mirror", 2],
  ["3-blackout", 3],
  ["4-map", 4],
];
try {
  for (const [name, n] of shots) {
    execFileSync(chrome, [
      "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
      "--window-size=1440,810", "--virtual-time-budget=2500",
      `--screenshot=screenshots/${name}.png`,
      `http://localhost:8080/?shot=${n}`,
    ], { stdio: "pipe" });
    // Transcode the raw render to a 1280x720 JPEG inside the size cap.
    execFileSync("python3", ["-c",
      "from PIL import Image; import sys; " +
      "im = Image.open(sys.argv[1]).convert('RGB').resize((1280, 720), Image.LANCZOS); " +
      "im.save(sys.argv[2], quality=86)",
      `screenshots/${name}.png`, `screenshots/${name}.jpg`]);
    execFileSync("rm", [`screenshots/${name}.png`]);
    console.log("captured", `${name}.jpg`);
  }
} finally {
  server.kill();
}
