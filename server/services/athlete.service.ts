import { getAthleteTokens, upsertAthleteTokens } from '~~/server/repositories/athlete.repository'
import { refreshTokens } from '~~/server/repositories/strava.repository'

const REFRESH_MARGIN_MS = 5 * 60 * 1000 // 5 minutes

export const getValidAccessToken = async (athleteId: number): Promise<string> => {
  const tokens = await getAthleteTokens(athleteId)

  if (!tokens) {
    throw new Error(`No tokens found for athlete ID ${athleteId}`)
  }

  const expiresAt = new Date(tokens.expires_at).getTime()
  const now = Date.now()

  if (expiresAt - now < REFRESH_MARGIN_MS) {
    // Token is expired or about to expire, refresh it
    const response = await refreshTokens(tokens.refresh_token)

    await upsertAthleteTokens(athleteId, response)

    return response.access_token
  }

  // Token is still valid
  return tokens.access_token
}
