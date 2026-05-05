import { createClient } from '../utils/supabase/server';

async function check() {
  const supabase = await createClient();
  const { data, error } = await supabase.from('citations').select('*').limit(1);
  if (error) {
    console.log('Error:', error.message);
  } else {
    console.log('Success: Table exists');
  }
}
check();
