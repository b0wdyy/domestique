export default defineNitroPlugin(() => {
  const config = useRuntimeConfig()
  const required = {
    NUXT_STRAVA_REDIRECT_URI: String(config.strava.redirectUri).trim(),
    NUXT_STRAVA_CLIENT_ID: String(config.strava.clientId).trim(),
    NUXT_STRAVA_CLIENT_SECRET: String(config.strava.clientSecret).trim(),
    NUXT_SUPABASE_PROJECT_URL: String(config.supabase.projectUrl).trim(),
    NUXT_SUPABASE_SECRET_KEY: String(config.supabase.secretKey).trim(),
  }

  const missing = Object.entries(required)
    .filter(([_key, value]) => !value)
    .map(([key]) => key)

  if (missing.length) {
    throw new Error(`Missing ${missing.join(', ')}`)
  }
})
