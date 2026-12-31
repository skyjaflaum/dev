import { parseObject, toApiObject } from "./fixtures";

export interface CallResult<T = any> {
  status: number;
  headers: Headers;
  body: T;
}

/** Thin JSON client for SpiceDB's HTTP API. Works against the gateway or a SpiceDB directly. */
export class SpiceClient {
  constructor(
    readonly baseUrl: string,
    private readonly token: string,
  ) {}

  async raw(path: string, body: unknown, headers: Record<string, string> = {}): Promise<Response> {
    return fetch(`${this.baseUrl.replace(/\/+$/, "")}${path}`, {
      method: "POST",
      headers: { "content-type": "application/json", authorization: `Bearer ${this.token}`, ...headers },
      body: JSON.stringify(body ?? {}),
    });
  }

  async call<T = any>(path: string, body: unknown, headers: Record<string, string> = {}): Promise<CallResult<T>> {
    const response = await this.raw(path, body, headers);
    const text = await response.text();
    let parsed: unknown = text;
    try {
      parsed = JSON.parse(text);
    } catch {
      // keep raw text
    }
    return { status: response.status, headers: response.headers, body: parsed as T };
  }

  /** Server-streaming endpoints return newline-delimited JSON objects shaped {result} or {error}. */
  async stream<T = any>(path: string, body: unknown, headers: Record<string, string> = {}): Promise<T[]> {
    const response = await this.raw(path, body, headers);
    const text = await response.text();
    if (!response.ok) throw new Error(`${path} -> HTTP ${response.status}: ${text}`);
    const results: T[] = [];
    for (const line of text.split("\n")) {
      if (!line.trim()) continue;
      const message = JSON.parse(line) as { result?: T; error?: { message?: string } };
      if (message.error) throw new Error(`${path} stream error: ${message.error.message}`);
      if (message.result !== undefined) results.push(message.result);
    }
    return results;
  }

  schemaRead = () => this.call("/v1/schema/read", {});
  schemaWrite = (schema: string) => this.call("/v1/schema/write", { schema });
  writeRelationships = (updates: unknown[], operation = "OPERATION_TOUCH") =>
    this.call("/v1/relationships/write", { updates: updates.map((relationship) => ({ operation, relationship })) });
  deleteRelationships = (resourceType: string) =>
    this.call("/v1/relationships/delete", { relationshipFilter: { resourceType } });

  async readRelationships(resourceType: string): Promise<unknown[]> {
    return this.stream("/v1/relationships/read", {
      consistency: { fullyConsistent: true },
      relationshipFilter: { resourceType },
    });
  }

  check(
    resource: string,
    permission: string,
    subject: string,
    options: { context?: Record<string, unknown>; consistency?: unknown; headers?: Record<string, string> } = {},
  ) {
    return this.call(
      "/v1/permissions/check",
      {
        consistency: options.consistency ?? { fullyConsistent: true },
        resource: toApiObject(parseObject(resource)),
        permission,
        subject: { object: toApiObject(parseObject(subject)) },
        ...(options.context ? { context: options.context } : {}),
      },
      options.headers,
    );
  }

  checkBulk(items: { resource: string; permission: string; subject: string }[]) {
    return this.call("/v1/permissions/checkbulk", {
      consistency: { fullyConsistent: true },
      items: items.map((item) => ({
        resource: toApiObject(parseObject(item.resource)),
        permission: item.permission,
        subject: { object: toApiObject(parseObject(item.subject)) },
      })),
    });
  }

  async lookupResources(resourceType: string, permission: string, subject: string): Promise<string[]> {
    const results = await this.stream<{ resourceObjectId: string }>("/v1/permissions/resources", {
      consistency: { fullyConsistent: true },
      resourceObjectType: `${resourceType.includes("/") ? "" : "gwtest/"}${resourceType}`,
      permission,
      subject: { object: toApiObject(parseObject(subject)) },
    });
    return results.map((result) => result.resourceObjectId).sort();
  }

  async lookupSubjects(resource: string, permission: string, subjectType: string): Promise<string[]> {
    const results = await this.stream<{ subjectObjectId: string }>("/v1/permissions/subjects", {
      consistency: { fullyConsistent: true },
      resource: toApiObject(parseObject(resource)),
      permission,
      subjectObjectType: `gwtest/${subjectType}`,
    });
    return results.map((result) => result.subjectObjectId).sort();
  }
}
