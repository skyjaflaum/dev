# Thrust integration tests

- When the packed Space suite is present, follow its procedure in `tests/thrust/README.md` with the verified build artifact from the same candidate and locked Miniflare. Keep the HTTP service on an ephemeral loopback port with synthetic headers, metadata fetching disabled, and outbound Worker traffic denied.
- Update `ci/catalog.json` on branches that run the packed suite if its Worker, spec, harness, or other required input moves. Preserve teardown through the harness and keep this proof scoped to the local artifact.
