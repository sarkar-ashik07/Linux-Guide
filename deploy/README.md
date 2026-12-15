# Production deployment

The public site is https://linux.karwalo.in.

Coolify builds `deploy/compose.yaml` from `main`. A signed GitHub push webhook
triggers updates. The runtime runs as an unprivileged user, with a 512 MB memory
limit and automatic restart. Port 18089 binds only to loopback.

Cloudflare Tunnel forwards the hostname to `http://127.0.0.1:80`. The existing
Traefik proxy routes that hostname to the web container on port 3000.

The terminal runs entirely in the visitor's browser. Progress stays in that
browser's local storage. This deployment needs no database, server shell or
application secrets. Accounts and cross-device progress sync are not implemented.

The Docker build checks the web app and its curriculum and shell dependencies.
The separate SQL workspace is not included in the website. Full `pnpm verify`
currently fails its fixture test because nine subscriptions end before they start.
That existing SQL fixture issue is unchanged by this deployment.

To build and start manually:

```sh
docker compose -f deploy/compose.yaml up -d --build
```

Run this from the repository root on a host with the external `coolify` network.
