import { FetchError } from 'ofetch'

export default defineEventHandler(async (event) => {
  const { error, state, code, scope } = getQuery(event)
  const cookieState = getCookie(event, 'strava_oauth_state')

  deleteCookie(event, 'strava_oauth_state', {
    path: '/api/auth',
  })

  if (!state || state !== cookieState) {
    throw createError({ statusCode: 403, statusMessage: 'Access denied' })
  }

  if (error) {
    return await sendRedirect(event, '/connect')
  }

  const {
    strava: { clientId, clientSecret },
  } = useRuntimeConfig(event)

  if (!code) {
    throw createError({ statusCode: 400, statusMessage: 'Code is required' })
  }

  const scopeArray = typeof scope === 'string' ? scope.split(',') : []

  if (!scopeArray.includes('activity:read_all')) {
    return await sendRedirect(event, '/connect?error=wrong_scopes', 302)
  }

  try {
    const { access_token, refresh_token, expires_at } = await $fetch<{
      access_token: string
      refresh_token: string
      expires_at: number
    }>('https://www.strava.com/oauth/token', {
      method: 'POST',
      body: {
        code,
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'authorization_code',
      },
    })

    console.log({ access_token, refresh_token, expires_at })

    return {
      ok: true,
    }
  } catch (err) {
    if (err instanceof FetchError) {
      console.error(err.data)

      if (err.statusCode && err.statusCode >= 400 && err.statusCode < 500) {
        throw createError({
          statusCode: err.statusCode,
          message: 'Failed to exchange code for tokens',
          statusMessage: err.statusMessage,
        })
      }

      throw createError({
        statusCode: 502,
        message: 'Bad Gateway',
      })
    }

    console.error(err)
    throw createError({ statusCode: 500, message: 'Internal server error' })
  }
})
