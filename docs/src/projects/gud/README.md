# GuD

GuD is a proposed version control system for repositories of data. Its design describes staging changes, inspecting a candidate, publishing through policy, and giving consumers an immutable revision. The material below is a captured design draft, not runtime evidence or a claim of implementation.

## Product design

The [design overview](../../../gud/design/index.md) and [feature inventory](../../../gud/design/features.md) describe the target product. The inventory includes tenant scoped repositories, workspaces, atomic commits, branches, history, data aware diffs, merge review, validation, and client access. Treat these as proposed capabilities until their own implementation and qualification evidence exists.

The [worker specification index](../../../gud/worker-specs/index.md) links to proposed responsibilities and operations. The [API surface](../../../gud/worker-specs/api.md) and [contracts](../../../gud/worker-specs/contracts.md) describe candidate boundaries and contracts; they do not establish a deployed service or verified interface.

## Existing references

The design revision is `308087eddcf31aecc85ac951aeff4ab81c2b8483`. The [original decision register](https://github.com/aRustyDev/GuD/blob/308087eddcf31aecc85ac951aeff4ab81c2b8483/docs/design/decisions.md) is linked at its exact source revision because it differs from the existing staged decisions page. See the existing [GuD testing guide](../../../testing/gud/README.md) for its test scope and the existing [license](../../../gud/LICENSE).

This chapter changes documentation only. No serving role or hosted behavior is qualified here.
