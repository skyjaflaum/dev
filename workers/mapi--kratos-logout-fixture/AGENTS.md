# Kratos synthetic logout fixture

- Use the [documented fixture](README.md) and run the original witness only in its isolated guest with the pinned tools and fresh private SQLite state. Check cleanup of owned processes, listeners, the temporary descriptor, and SQLite state on every exit. For a failed or ambiguous attempt, discard guest state before a reviewed retry.
- Prepare the Kratos Control and Verifier OBS-v1 observations separately. Verify the task, candidate, and local configuration before refinement. Keep the serving holds and disabled paths. Resume the affected slice after independent review of local results and cleanup and a matching gate pass. The Verifier result needs independent proof of its own operation.
- Use the assigned evidence handoff for outcomes and cleanup. Keep synthetic callbacks within their fixture scope and preserve existing privacy controls.
