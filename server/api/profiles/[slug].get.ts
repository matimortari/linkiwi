export default defineEventHandler(async (event) => {
  // Rate limit: 300 requests per hour per IP
  const ip = getRequestIP(event, { xForwardedFor: true }) || "unknown"
  await enforceRateLimit(event, `profile:view:${ip}`, 300)

  const slug = getRouterParam(event, "slug")
  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: "Slug is required" })
  }

  const cacheKey = CacheKeys.userProfile(slug)
  const cached = await getCached<any>(cacheKey)
  if (cached) {
    return { profile: cached }
  }

  const now = new Date()

  const profile = await db.user.findUnique({
    where: { slug },
    select: {
      id: true,
      name: true,
      image: true,
      slug: true,
      description: true,
      location: true,
      preferences: true,
      banner: { select: { url: true } },
      items: {
        where: {
          isVisible: true,
          AND: [
            { OR: [{ scheduledStart: null }, { scheduledStart: { lte: now } }] },
            { OR: [{ scheduledEnd: null }, { scheduledEnd: { gte: now } }] },
          ],
        },
        orderBy: { order: "asc" },
        include: { link: true, widget: true, icon: true, photoGrid: { include: { photos: { orderBy: { order: "asc" } } } }, location: true },
      },
    },
  })
  if (!profile) {
    throw createError({ statusCode: 404, statusMessage: `User '${slug}' not found` })
  }

  // Cache for up to 5 minutes, but never past the moment the next item should appear or disappear
  const nextItem = await db.profileItem.findFirst({
    where: { userId: profile.id, isVisible: true, scheduledStart: { gt: now } },
    orderBy: { scheduledStart: "asc" },
    select: { scheduledStart: true },
  })

  const scheduleChanges = [nextItem?.scheduledStart, ...profile.items.map(item => item.scheduledEnd)].filter(date => !!date)
  const ttl = Math.min(300, ...scheduleChanges.map(date => Math.max(1, Math.ceil((date.getTime() - now.getTime()) / 1000))))

  await setCached(cacheKey, profile, ttl)

  return { profile }
})

defineRouteMeta({
  openAPI: {
    summary: "Get user public profile",
    description: "Returns a user's public profile, including visible and currently scheduled items. Cached with long TTL. Rate limited by IP.",
    tags: ["Profiles"],
    parameters: [
      { in: "path", name: "slug", required: true, schema: { type: "string" }, description: "User's unique slug" },
    ],
    responses: {
      200: { description: "Public profile with items, preferences, and banner" },
      400: { description: "Slug is required" },
      404: { description: "Profile not found" },
      429: { description: "Rate limit exceeded" },
    },
  },
})
