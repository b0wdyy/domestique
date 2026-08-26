import { getActivities } from '~~/server/repositories/strava.repository'
import { getValidAccessToken } from '~~/server/services/athlete.service'

export default defineEventHandler(async (event) => {
  const { athleteId } = getQuery(event)

  if (!athleteId) {
    throw createError({ statusCode: 400, statusMessage: 'athleteId is required' })
  }

  if (typeof athleteId !== 'number') {
    throw createError({ statusCode: 400, statusMessage: 'athleteId must be a number' })
  }

  const accessToken = await getValidAccessToken(athleteId)

  const activities = await getActivities(accessToken)

  return activities
})
