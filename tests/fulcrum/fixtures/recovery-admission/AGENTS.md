# Fulcrum Recovery Admission fixture

- Keep this fixture opt-in and outside default discovery. Use the [local commands and fixtures](README.md) with the original dependency lock, disposable state, and loopback isolation.
- Keep the hosted Recovery Admission gate disabled. The retained local Worker config allows the test gate only in `local` with test faults enabled. Preserve that restriction when changing the fixture.
