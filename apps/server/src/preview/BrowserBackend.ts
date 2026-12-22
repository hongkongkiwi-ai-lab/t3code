// oxlint-disable effecttsgo/node-builtin-import -- Loads an optional driver installed by the host operator.
import * as NodeFSP from "node:fs/promises";
import * as NodeModule from "node:module";
import * as NodePath from "node:path";
import type { BrowserType } from "playwright-core";

type Environment = Readonly<Record<string, string | undefined>>;

function installedPath(env: Environment, key: string) {
  const path = env[key]?.trim();
  if (!path || !NodePath.isAbsolute(path))
    throw new Error(`Set ${key} to an absolute path on the T3 host.`);
  return path;
}

// Only the host can supply a driver. Never resolve executable code from the open project.
export function browserBackend(env: Environment) {
  const name = env.T3CODE_BROWSER_BACKEND?.trim() || "default";
  if (name === "default") return undefined;
  try {
    if (name !== "patchright" && name !== "cloakbrowser") {
      throw new Error(
        "T3CODE_BROWSER_BACKEND must be default, patchright or cloakbrowser. Preview requires Chromium CDP.",
      );
    }
    const driver =
      name === "patchright"
        ? (
            NodeModule.createRequire(import.meta.url)(
              installedPath(env, "T3CODE_PATCHRIGHT_PATH"),
            ) as {
              chromium: BrowserType;
            }
          ).chromium
        : undefined;
    if (name === "patchright" && !driver?.executablePath)
      throw new Error("Invalid Patchright installation.");
    const path = driver ? driver.executablePath() : installedPath(env, "T3CODE_CLOAKBROWSER_PATH");
    return {
      name,
      ...(driver ? { browserType: driver } : {}),
      executable: async () => {
        if (!(await NodeFSP.stat(path)).isFile())
          throw new Error("Expected a browser executable file.");
        await NodeFSP.access(path, NodeFSP.constants.X_OK);
        return path;
      },
    };
  } catch (cause) {
    // A broken optional installation should only affect opening browser tabs.
    return {
      name: "unavailable",
      executable: async (): Promise<string> => {
        throw new Error("Cannot start the configured preview browser: " + String(cause), { cause });
      },
    };
  }
}
