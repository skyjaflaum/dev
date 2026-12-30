# Dead-letter sink Worker

The sink records the failed message through the fixture's `RECEIPT` service binding, then acknowledges it. The [original test](../upstream/mlflow-dlq-provider-fixture.mjs) checks the dead-letter queue name, the expected failed message, and an integer delivery-attempt count. It gives the successful source message time to reach the sink and checks that the receipt inventory remains one.

The [fixture README](../README.md) shows how to run both Workers together.
