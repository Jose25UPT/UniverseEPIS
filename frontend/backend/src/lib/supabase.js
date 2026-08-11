import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY

if (!supabaseUrl || supabaseUrl === 'https://tu-proyecto.supabase.co') {
  console.error('ERROR: Configura SUPABASE_URL y SUPABASE_SERVICE_KEY en backend/.env')
  process.exit(1)
}

export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})
