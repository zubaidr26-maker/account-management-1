const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

async function checkVendors() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  const { data, error } = await supabase
    .from('vendors')
    .select('id, name, is_active')
    .limit(5);

  if (error) {
    console.error('Error:', error);
    return;
  }

  console.log('Vendors:', JSON.stringify(data, null, 2));
}

checkVendors();
