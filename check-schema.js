const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

async function run() {
  const res = await fetch(`${url}/rest/v1/?apikey=${key}`);
  const data = await res.json();
  
  const tables = ['users', 'teachers', 'students', 'classes'];
  for (const t of tables) {
    console.log(`\n\n--- TABLE: ${t} ---`);
    if (data.definitions && data.definitions[t]) {
      const props = data.definitions[t].properties;
      console.log(Object.keys(props).map(k => `${k} (${props[k].type})`).join(', '));
    } else {
      console.log("NOT FOUND in definitions");
    }
  }
}

run();
