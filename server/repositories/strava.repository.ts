const TOKEN_URL = 'https://www.strava.com/oauth/token'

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
