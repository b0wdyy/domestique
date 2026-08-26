const BASE_URL = 'https://www.strava.com'
const BASE_URL_API = `${BASE_URL}/api/v3`
const TOKEN_URL = `${BASE_URL}/oauth/token`

export const exchangeCode = async (code: string): Promise<TokenResponse> => {
  const {
    strava: { clientId, clientSecret },
  } = useRuntimeConfig()

  const response = await $fetch<TokenResponse>(TOKEN_URL, {
    method: 'POST',
    body: {
      code,
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'authorization_code',
    },
  })

  return response
}

export const refreshTokens = async (refreshToken: string): Promise<RefreshTokenResponse> => {
  const {
    strava: { clientId, clientSecret },
  } = useRuntimeConfig()

  const response = await $fetch<RefreshTokenResponse>(TOKEN_URL, {
    method: 'POST',
    body: {
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    },
  })

  return response
}

export const getActivities = async (accessToken: string) => {
  const response = await $fetch(`${BASE_URL_API}/athlete/activities`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  })

  return response
}
