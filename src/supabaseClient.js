import { createClient } from '@supabase/supabase-js'

// ★★★ 請去 Supabase Settings -> API 複製貼上 ★★★
const supabaseUrl = 'https://tspgaqeaffpohfkkkfuc.supabase.co' 
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRzcGdhcWVhZmZwb2hma2trZnVjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjcwNjY4NjUsImV4cCI6MjA4MjY0Mjg2NX0.EZRiA3EJCI_gtSmA3GrJWQD5O9f68CgEU1_EUPvU9b4'
export const supabase = createClient(supabaseUrl, supabaseKey)