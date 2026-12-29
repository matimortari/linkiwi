export default defineEventHandler(async (event) => {
  // Rate limit: 120 requests per hour per IP
  const ip = getRequestIP(event, { xForwardedFor: true }) || "unknown"
  await enforceRateLimit(event, `auth:validate:${ip}`, 120)

  const session = await getUserSession(event)
  const validSession = await assertValidUserSession(event, session, { touch: false })

  return { valid: true, expiresAt: validSession.expiresAt }
})

defineRouteMeta({
  openAPI: {
    summary: "Validate session",
    description: "Checks whether the current session is still valid and returns its expiration date. Does not count as session activity.",
    tags: ["Auth"],
    responses: {
      200: { description: "Session is valid, with its expiration date" },
      401: { description: "Missing, invalid, expired, or revoked session" },
      429: { description: "Rate limit exceeded" },
    },
  },
})
