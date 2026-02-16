// Initialize Supabase Client
const supabaseUrl = 'https://smdomndufuewmhspepjh.supabase.co';
const supabaseKey = 'sb_publishable_TT3VnAi86tpbLHJ07DC4aQ_BxkxYbB-'; // User provided key

// The CDN exposes 'supabase' as the library. We must use a different name for our client instance.
const supabaseClient = supabase.createClient(supabaseUrl, supabaseKey);

console.log('Supabase Client Initialized:', supabaseClient);
