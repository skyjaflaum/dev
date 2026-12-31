# Aethersprite local verification

Start with the [Background Worker test guide](../../../workers/aethersprite--background/tests/README.md) for the commands supported by this staging branch. Its targeted cases cover fixture admission, retry scheduling, queue completion, outbound delivery and the receipt observer. The fixture clock and receiver are local and the runner blocks network calls.

- The [Tenjin start verifier fixture](../../../workers/aethersprite--mlflow-start-verifier/README.md) covers the binding between Tenjin's send-permit Worker and an Aethersprite transport start.
- The [Queue retry and dead-letter fixture](../../../workers/aethersprite--mlflow-dlq-fixture/README.md) checks retry exhaustion in local workerd. Delivery settlement and webhook exhaustion require separate receipts.
- The [historical outbound delivery proof](local-outbound-proof.md) records the upstream Hook0 compatibility witness against loopback services.
- The [historical MLflow receipt fixture](local-mlflow-receipts.md) explains the cross-project admission, permit, send-start and settlement checks. Commands in the historical records refer to the pinned donor checkout.

All four witnesses use synthetic inputs. The historical records describe the candidate and fixture setup used at the time. Hosted qualification needs independent deployment, transport and receiver-observed evidence.
