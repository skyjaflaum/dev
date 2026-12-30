# Source Worker

The source handles one synthetic message per batch. It acknowledges the successful message and records a receipt through the fixture's `SOURCE_RECEIPT` service binding. The deliberately failing message requests a retry. Once workerd exhausts the configured retry limit, workerd forwards it to the dead-letter queue.

The [original test](../upstream/mlflow-dlq-provider-fixture.mjs) asserts exactly one source acknowledgment and checks that later dead-letter delivery does not duplicate it. The [fixture README](../README.md) shows how to run the paired check.
