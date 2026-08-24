import type { SupabaseClient } from '@supabase/supabase-js'
import { createClient } from '@supabase/supabase-js'

let client: SupabaseClient<Database> | undefined

export function useSupabaseClient() {
  const {
    supabase: { secretKey, projectUrl },
  } = useRuntimeConfig()

  if (!client) {
    client = createClient<Database>(projectUrl, secretKey)
  }

  return client
}
