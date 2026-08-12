import { randomBytes } from 'node:crypto'

export default defineEventHandler(async (event) => {
  const {
    strava: { clientId, redirectUri },
  } = useRuntimeConfig(event)
  const url = new URL('https://www.strava.com/oauth/authorize')

  const state = randomBytes(16).toString('hex')
  // Used String since nuxt uses destr to convert their types. This is typed as an int, but we are casting it to a string.
  url.searchParams.set('client_id', String(clientId))
  url.searchParams.set('redirect_uri', redirectUri)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('scope', 'activity:read_all')
  url.searchParams.set('state', state)

  setCookie(event, 'strava_oauth_state', state, {
    httpOnly: true,
    secure: !import.meta.dev,
    sameSite: 'lax',
    maxAge: 60 * 10,
    path: '/api/auth',
  })

  await sendRedirect(event, url.toString())
})
