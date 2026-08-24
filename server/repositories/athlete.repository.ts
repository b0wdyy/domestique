export const upsertAthlete = async (token: TokenResponse): Promise<void> => {
  const supabaseClient = useSupabaseClient()

  const { error } = await supabaseClient.from('athlete_tokens').upsert({
    athlete_id: token.athlete.id,
    access_token: token.access_token,
    // Seconds to milliseconds
    expires_at: new Date(token.expires_at * 1000).toISOString(),
    refresh_token: token.refresh_token,
  })

  if (error) {
    throw new Error(`Failed to upsert athlete tokens: ${error.message}`, {
      cause: error,
    })
  }
}
