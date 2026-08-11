export default defineEventHandler(async (event) => {
  const {
    strava: { clientId, redirectUri },
  } = useRuntimeConfig(event)
  const url = new URL('https://www.strava.com/oauth/authorize')

  // Used String since nuxt uses destr to convert their types. This is typed as an int, but we are casting it to a string.
  url.searchParams.set('client_id', String(clientId))
  url.searchParams.set('redirect_uri', redirectUri)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('scope', 'activity:read_all')

  await sendRedirect(event, url.toString())
})
