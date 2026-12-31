# Civ n configuration transfer trust boundary

![Civ n configuration transfer trust boundary](../../assets/diagrams/product/civn/p-c.svg)

[Full-size SVG](../../assets/diagrams/product/civn/p-c.svg) · [Editable Mermaid](diagrams/p-c.mermaid)

Control owns reservation, transfer and version writes and artifact handling. Broker supplies context-bound wrapping and unwrapping material; the figure represents implemented roles, not proven hosted routing.

**Text equivalent.** Control checks reservation authority and conditionally creates a pending version. When the internal transfer route is registered, a trusted caller presents a scoped, unexpired capability to start transfer. Control sends the transfer context to Broker for wrapping. A Broker refusal or missing material returns 503 before transfer insertion; unexpected call errors reach Control's generic boundary. Broker checks the supplied context but does not check workspace grants or write application records. Control rechecks the pending state, expiry, workspace and applicable authority at insertion; a failed fence returns 409. The upload URL is constructed after insertion, so signer failure can leave a transfer row to expire. Local staging uses a conditional internal PUT; the other mode supplies a signed storage PUT. Commit checks the receipt, size and ETag, conditionally writes an artifact and fences settlement. A matching replay is bounded by the existing transfer, size and digest. A failed settlement can cause attempted object cleanup; an already deleted workspace returns 404. Scheduled cleanup is limited to staging. Direct upload checks the version grant and pending state and bypasses Broker. A transferred archive read unwraps before opening the object; missing requirements yield a bounded refusal. URL selection uses nullish precedence while internal route registration uses truthiness; neither establishes live routing.

The inspected direct-handler double exercises revocation after staging; wrap rejection, mid-wrap drift and live wiring remain source-only. No hosted transport or binding identity is established.

## Source references

- [workers/civn--broker/src/broker.ts (L12–56)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--broker/src/broker.ts#L12-L56)
- [workers/civn--broker/src/broker.ts (L68–73)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--broker/src/broker.ts#L68-L73)
- [workers/civn--broker/src/http.ts (L30–68)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--broker/src/http.ts#L30-L68)
- [workers/civn--broker/src/broker.ts (L45–73)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--broker/src/broker.ts#L45-L73)
- [workers/civn--control/src/control.ts (L782–786)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/control.ts#L782-L786)
- [workers/civn--control/src/configuration-versions.ts (L29–86)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/configuration-versions.ts#L29-L86)
- [workers/civn--control/src/control.ts (L948–950)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/control.ts#L948-L950)
- [workers/civn--control/src/control.ts (L1039–1054)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/control.ts#L1039-L1054)
- [workers/civn--control/src/index.ts (L126–137)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/index.ts#L126-L137)
- [workers/civn--control/src/configuration-transfer.ts (L19–65)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/configuration-transfer.ts#L19-L65)
- [workers/civn--broker/src/broker.ts (L33–56)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--broker/src/broker.ts#L33-L56)
- [workers/civn--control/src/index.ts (L159–167)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/index.ts#L159-L167)
- [workers/civn--control/src/configuration-transfer.ts (L127–133)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/configuration-transfer.ts#L127-L133)
- [workers/civn--control/src/configuration-transfer.ts (L19–33)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/configuration-transfer.ts#L19-L33)
- [workers/civn--control/src/configuration-transfer.ts (L67–122)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/configuration-transfer.ts#L67-L122)
- [workers/civn--control/src/configuration-versions.ts (L78–81)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/configuration-versions.ts#L78-L81)
- [workers/civn--control/src/configuration-versions.ts (L89–119)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/configuration-versions.ts#L89-L119)
- [workers/civn--control/src/configure-archive.ts (L13–38)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/src/configure-archive.ts#L13-L38)
- [workers/civn--broker/src/broker.ts (L58–66)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--broker/src/broker.ts#L58-L66)
- [workers/civn--control/test/configuration-transfer.fixture.mjs (L27–107)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/test/configuration-transfer.fixture.mjs#L27-L107)
- [workers/civn--control/test/run-configuration-transfer.mjs (L19–37)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/test/run-configuration-transfer.mjs#L19-L37)
- [workers/civn--control/test/configuration-versions/configuration-versions.fixture.mjs (L43–113)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/test/configuration-versions/configuration-versions.fixture.mjs#L43-L113)
- [workers/civn--control/test/configure-handoff.test.mjs (L29–49)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/test/configure-handoff.test.mjs#L29-L49)
- [workers/civn--control/test/configure-handoff.test.mjs (L124–133)](https://github.com/skyjaflaum/dev/blob/b0519f311dd75befc6628f3c5ca07ed392552ce6/workers/civn--control/test/configure-handoff.test.mjs#L124-L133)
