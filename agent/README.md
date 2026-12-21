# Y2K Digicam MCP

Install Node.js 22 or later, Git and Google Chrome. Run from a directory where you can keep the clone.

```sh
git clone https://github.com/y2kdigicam/y2kdigicam.github.io.git
cd y2kdigicam.github.io/agent
npm ci
codex mcp add y2kdigicam -- "$(command -v node)" "$PWD/server.mjs"
```

For other local MCP clients, use stdio with Node as the command and the absolute path to server.mjs as its sole argument. Keep the parent site files alongside agent/. Start a new session after setup. GitHub Pages serves static files only. The separate [remote connector](../remote) serves an interactive editor.

Ask your agent to apply Fisheye ’99 to a local photo and save a square copy.

- `list_presets` returns the eight supported names.
- `render_media` accepts e.g. `{"input":"/absolute/path/photo.jpg","preset":"Y2K Digicam","aspect":"1:1"}`. Defaults to Y2K Digicam and original aspect ratio. Use "preset" to keep the preset framing.

JPEG, PNG and WebP export as PNG. Chrome-decodable MP4, MOV and WebM export as MP4. Output resolution follows the editor. The tool writes a uniquely named sibling file and returns its path. Allow up to ten minutes for video downloads and adjust your client timeout for longer clips.

Use with trusted agents. The server can open supported files accessible to your account and write beside them. Chrome runs the bundled editor locally with external page requests blocked.
