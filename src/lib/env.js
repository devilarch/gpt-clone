import fs from 'fs';
import path from 'path';

let cachedEnv = null;

export function loadEnv() {
  if (cachedEnv) return cachedEnv;

  const parsedEnv = {};
  try {
    const paths = [
      '/home/devil/comp/hire/.env.local',
      path.resolve(process.cwd(), '.env.local'),
      path.resolve(process.cwd(), 'comp/hire/.env.local'),
    ];
    
    let envPath = null;
    for (const p of paths) {
      if (fs.existsSync(p)) {
        envPath = p;
        break;
      }
    }

    if (envPath) {
      const envFile = fs.readFileSync(envPath, 'utf-8');
      envFile.split('\n').forEach(line => {
        const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
        if (match) {
          const key = match[1];
          let value = (match[2] || '').trim();
          
          const commentIdx = value.indexOf('#');
          if (commentIdx !== -1) {
            value = value.substring(0, commentIdx).trim();
          }

          if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
          if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1);
          
          parsedEnv[key] = value;
          // Still try to set it globally just in case
          process.env[key] = value;
        }
      });
    } else {
      console.warn("loadEnv helper: Could not find .env.local file!");
    }
  } catch (e) {
    console.error("Failed to load env helper:", e);
  }
  
  cachedEnv = parsedEnv;
  return parsedEnv;
}
