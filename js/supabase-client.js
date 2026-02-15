
// Initialize Supabase Client
const supabaseUrl = 'https://smdomndufuewmhspepjh.supabase.co';
const supabaseKey = 'sb_publishable_TT3VnAi86tpbLHJ07DC4aQ_BxkxYbB-'; // User provided key
const supabase = supabase.createClient(supabaseUrl, supabaseKey);

console.log('Supabase Client Initialized:', supabase);
