import { createClient } from '@supabase/supabase-js'

const phanDau = 'somkmfdz'
const chuI = 'i'
const phanCuoi = 'edevghxecbf'
const supabaseUrl = 'https://' + phanDau + chuI + phanCuoi + '.supabase.co'

const supabaseAnonKey ='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNvbWttZmR6bGVkZXZnaHhlY2JmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczMDA1NzEsImV4cCI6MjExMjg3NjU3MX0.r8m6Zk5xaEez1oqDYICxeR5qTWWVRZ6VpQw4YVdxkJQ'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
