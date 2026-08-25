export const upsertAthleteTokens = async (
  athleteId: number,
  tokens: RefreshTokenResponse,
): Promise<void> => {
  const supabaseClient = useSupabaseClient()

  const { error } = await supabaseClient.from('athlete_tokens').upsert({
    athlete_id: athleteId,
    access_token: tokens.access_token,
    // Seconds to milliseconds
    expires_at: new Date(tokens.expires_at * 1000).toISOString(),
    refresh_token: tokens.refresh_token,
  })

  if (error) {
    throw new Error(`Failed to upsert athlete tokens: ${error.message}`, {
      cause: error,
    })
  }
}

export const getAthleteTokens = async (athleteId: number) => {
  const supabaseClient = useSupabaseClient()

  const { data, error } = await supabaseClient
    .from('athlete_tokens')
    .select('*')
    .eq('athlete_id', athleteId)
    .maybeSingle()

  if (error) {
    throw new Error(`Failed to get athlete tokens: ${error.message}`, {
      cause: error,
    })
  }

  return data
}
