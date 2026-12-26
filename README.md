# dmt-mobile

Powered by **IPTO** · [MIT licensed](LICENSE)

[Desktop app](https://github.com/ipto-ai/dmt) · [Changelog](CHANGELOG.md) · [Releases](https://github.com/ipto-ai/dmt-mobile/releases) · [Contribute](CONTRIBUTING.md)

<img align="right" src="screenshot.png" alt="Phone upload and message controls" width="210">

Phone browser companion to **dmt**. Send photos, videos, voice recordings, documents, CSVs or messages and optionally view a desktop offer. The desktop owns the library and all selling decisions.

1. Connect both devices to the same trusted LAN or Tailscale network.
2. In the desktop app, open **Mobile**, select the desktop IPv4 address and start a session.
3. Scan the QR code. Choose a file up to 64 MiB or paste a message. The link works for five minutes or until sharing stops. Anyone with the link and network access can submit a file or read the selected offer.
4. Approve and save or reject the pending item on the desktop. Keep your original. One file may wait in memory at a time; stopping the session discards it. Return to the form to send another item.

Use Tailscale for encrypted transport. LAN HTTP is plaintext. Never forward the port. Closing the share cannot erase copies already viewed.

<br clear="right">

## Development

`index.html` is a dependency-free server-rendered template. Keep exactly one `<!--OFFER-->` marker. The desktop Rust server inserts escaped markup for a single offer. Both forms POST multipart data to the current session URL. Preserve the `file` and `message` field names.

Copy the reviewed template into `src-tauri/mobile.html` in dmt and rebuild the desktop app. No sibling checkout is required at runtime. From the desktop checkout with Chrome and npm dependencies installed, run `cargo test --manifest-path src-tauri/Cargo.toml phone_browser_transfer -- --ignored` to test the template with a temporary loopback listener.

MIT licensed. See [LICENSE](LICENSE).
