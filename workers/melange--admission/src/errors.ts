/** gRPC status codes, as used by SpiceDB's grpc-gateway JSON error bodies. */
export const GrpcCode = {
  INVALID_ARGUMENT: 3,
  NOT_FOUND: 5,
  PERMISSION_DENIED: 7,
  UNIMPLEMENTED: 12,
  INTERNAL: 13,
  UNAVAILABLE: 14,
  UNAUTHENTICATED: 16,
} as const;

/** JSON error in the same shape SpiceDB's HTTP gateway returns, so clients need no special casing. */
export function errorResponse(
  status: number,
  code: number,
  message: string,
  headers: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify({ code, message, details: [] }), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });
}
