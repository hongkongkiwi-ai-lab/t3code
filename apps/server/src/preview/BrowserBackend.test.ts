import { describe, expect, it } from "vite-plus/test";
import { browserBackend } from "./BrowserBackend.ts";

describe("browserBackend", () => {
  it("preserves native routing by default, even when a driver path is present", () => {
    for (const value of [undefined, "", " default "]) {
      expect(
        browserBackend({ T3CODE_BROWSER_BACKEND: value, T3CODE_PATCHRIGHT_PATH: "invalid" }),
      ).toBeUndefined();
    }
  });

  it("uses an installed Chromium executable with the bundled driver", async () => {
    const backend = browserBackend({
      T3CODE_BROWSER_BACKEND: "cloakbrowser",
      T3CODE_CLOAKBROWSER_PATH: process.execPath,
    });
    expect(backend?.browserType).toBeUndefined();
    expect(await backend?.executable()).toBe(process.execPath);
  });

  it.each(["patchright", "cloakbrowser"])(
    "rejects project-relative paths for %s when a tab opens",
    async (name) => {
      const backend = browserBackend({
        T3CODE_BROWSER_BACKEND: name,
        T3CODE_PATCHRIGHT_PATH: "./driver",
        T3CODE_CLOAKBROWSER_PATH: "./chrome",
      });
      await expect(backend?.executable()).rejects.toThrow("absolute path");
    },
  );

  it("does not silently launch the default browser for unsupported engines", async () => {
    await expect(
      browserBackend({ T3CODE_BROWSER_BACKEND: "camoufox" })?.executable(),
    ).rejects.toThrow("Chromium CDP");
  });
});
