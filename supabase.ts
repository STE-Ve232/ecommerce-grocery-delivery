import { createClient } from '@supabase/supabase-js';


// Initialize database client
const supabaseUrl = 'https://zbonpxhcentpupdfvumu.databasepad.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6ImM0NzY0Y2ExLTE1MWItNDg0MS04OTE1LTc5MDRlYTVlNTRlOCJ9.eyJwcm9qZWN0SWQiOiJ6Ym9ucHhoY2VudHB1cGRmdnVtdSIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzc2MTY4ODUzLCJleHAiOjIwOTE1Mjg4NTMsImlzcyI6ImZhbW91cy5kYXRhYmFzZXBhZCIsImF1ZCI6ImZhbW91cy5jbGllbnRzIn0.UIwNfK0ZaieUnA6WePh2JCOO_RJjB_B_lkexf3Wi9IA';
const supabase = createClient(supabaseUrl, supabaseKey);


export { supabase };