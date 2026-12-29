export default defineEventHandler(async (event) => {
  // Rate limit: 20 requests per hour per IP
  const ip = getRequestIP(event, { xForwardedFor: true }) || "unknown"
  await enforceRateLimit(event, `auth:logout:${ip}`, 20)

  const session = await getUserSession(event)
  if (!session.user) {
    throw createError({ statusCode: 401, statusMessage: "Not authenticated" })
  }

  await destroyAuthenticatedSession(event)

  return { success: true }
})

defineRouteMeta({
  openAPI: {
    summary: "Sign out",
    description: "Ends the current session and clears the session cookie.",
    tags: ["Auth"],
    responses: {
      200: { description: "Signed out" },
      401: { description: "Unauthenticated" },
      429: { description: "Rate limit exceeded" },
    },
  },
})
