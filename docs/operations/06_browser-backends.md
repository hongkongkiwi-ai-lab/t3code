# Choose a preview browser on the T3 host

The default keeps native desktop tabs and T3's managed browser. An optional backend streams server tabs into the preview panel. Each backend has its own profile directory, so sign in again after switching. HTML rendering and project test runners keep their existing browsers.

Set the relevant environment variable for both the CLI and the server. Only use trusted installations. The Patchright package runs code inside the T3 process.

- Set `T3CODE_PATCHRIGHT_PATH` to the absolute path of the installed Node package directory, such as `$HOME/.local/share/t3-patchright/node_modules/patchright`. Install the matching Chromium binary with the package's `patchright install chromium` command.
- Set `T3CODE_CLOAKBROWSER_PATH` to the absolute path of the installed CloakBrowser Chromium executable. This uses T3's Playwright driver and launch options.

Run `t3 browser backend` to list the configured choices and check executable access. Select one with `t3 browser backend patchright`, `t3 browser backend cloakbrowser` or `t3 browser backend default`. Restart the server. Use the same `--base-dir` as the server. The host environment variable `T3CODE_BROWSER_BACKEND` overrides the saved choice.

The availability check does not launch the browser. Incompatible builds can still fail when a tab opens. The live preview requires Chromium's DevTools Protocol, so Firefox-based browsers such as Camoufox are unsupported.
