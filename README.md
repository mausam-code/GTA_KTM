# Kathmandu Drive 0.2
Static files only: no Node, no build step, no game server. Three.js loads from jsDelivr.

Run locally: `python3 -m http.server 8000`, then open http://localhost:8000 (opening index.html directly will not work).
Host: upload this folder to GitHub Pages, Cloudflare Pages, Netlify or any web host.

Characters: add `assets/male.glb` and `assets/female.glb` (about 1.8 m tall, facing +Z, feet at origin).
Clips are matched by name: idle, walk, run, jump, sit/drive, enter, exit. Without them, built-in stand-ins are used.
