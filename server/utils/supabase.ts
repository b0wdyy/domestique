import type { SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@supabase/supabase-js'
import type { H3Event } from 'h3'

let client: SupabaseClient

export function createSupabaseClient(event: H3Event) {
  const {
    supabase: { secretKey, projectUrl },
  } = useRuntimeConfig(event)

  if (!secretKey || !projectUrl) {
    throw createError('Invalid credentials')
  }

  if (!client) {
    client = createClient(projectUrl, secretKey)
  }

  return client
}
