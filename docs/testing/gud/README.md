# GuD planned test coverage

These planned cases come from GuD's proposed design decisions. Execution is pending the fixture and runner definitions below. [Design decisions](../../gud/design/decisions.md)

## Planned cases

- **GUD-CONF-PROFILE** · Integration. Exercise the exact reads, managed writes, logical diffs, semantic merges, and policy checks advertised by each adapter and asset profile. Verify that an unsupported operation is denied and that staged data and published refs stay unchanged. [D3 capabilities per adapter and asset type](../../gud/design/decisions.md#dec-capabilities)
- **GUD-CONF-RUNTIME** · Integration. Run the same domain cases against equivalent native and Wasm fixtures. Compare observable success and error results for capabilities supported by both runtimes. [D5 shared domain engine](../../gud/design/decisions.md#dec-runtime)
- **GUD-CONF-PINS** · End to end. Pin one reader to a revision, stage a write through a second client, then publish it. Verify staging leaves the published ref unchanged, publication advances it, and the pinned reader still resolves the original revision. [D6 pinned reads and staged writes](../../gud/design/decisions.md#dec-data-access)

## Fixture evidence needed

Define deterministic repository and ref state, principals and permissions, initial and staged objects, revision pins, and each profile's declared capabilities. Pin the native and Wasm runners and use equivalent inputs. Record the selected case IDs, commands, expected and observed results, and fixture cleanup when the cases run. Worker observation is a separate qualification step.
