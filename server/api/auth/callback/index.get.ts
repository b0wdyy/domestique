import { FetchError } from 'ofetch'
import { upsertAthleteTokens } from '~~/server/repositories/athlete.repository'
import { exchangeCode } from '~~/server/repositories/strava.repository'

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

  if (!code) {
    throw createError({ statusCode: 400, statusMessage: 'Code is required' })
  }

  if (typeof code !== 'string') {
    throw createError({ statusCode: 400, statusMessage: 'Code must be a string' })
  }

  const scopeArray = typeof scope === 'string' ? scope.split(',') : []

  if (!scopeArray.includes('activity:read_all')) {
    return await sendRedirect(event, '/connect?error=wrong_scopes')
  }

  try {
    const response = await exchangeCode(code)

    await upsertAthleteTokens(response.athlete.id, response)

    return await sendRedirect(event, '/')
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
