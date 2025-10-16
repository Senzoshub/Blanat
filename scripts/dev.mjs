import kill from "kill-port";
import { spawn } from "node:child_process";

const port = Number(process.env.NEXT_PORT || process.env.PORT || 3000);

(async () => {
  try {
    await kill(port);
    console.log(`[dev] freed port ${port}`);
  } catch (e) {
    console.log(`[dev] port ${port} was free or couldn't be freed, continuing…`);
  }
  const child = spawn("next", ["dev", "-p", String(port)], { stdio: "inherit", shell: true });
  child.on("exit", (code) => process.exit(code ?? 0));
})();

