# Y2K Digicam for MCP Apps

Connect via Streamable HTTP at https://y2kdigicam.vercel.app/mcp with no authentication. In ChatGPT, use the custom MCP creation option if enabled by your account or administrator. No local server required.

Ask to open Y2K Digicam with a preset. Choose a photo or short clip in the widget, apply the preset and download the result. Requires browser WebGL, compatible codecs and download support. Chat attachments are separate. The server does not accept media or local paths.

Tools are list_presets and open_editor. For headless file processing use the local agent connector.

To rebuild, run node build.mjs in remote/ and deploy api/, editor.mjs and vercel.json together to Vercel. The plugin/ files are draft directory metadata.
