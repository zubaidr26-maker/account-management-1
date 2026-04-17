const fs = require('fs');
const path = require('path');

const replacements = {
  'bg-[#0c1222]': 'bg-background',
  'bg-[#111a2e]': 'bg-card',
  'bg-[#0e1629]': 'bg-sidebar',
  'text-white': 'text-foreground',
  'text-slate-400': 'text-muted-foreground',
  'text-slate-500': 'text-muted-foreground',
  'text-slate-300': 'text-muted-foreground',
  'border-white/10': 'border-border',
  'border-white/5': 'border-border',
  'border-white/\\[0.08\\]': 'border-border',
  'border-white/\\[0.06\\]': 'border-border',
  'bg-white/5': 'bg-muted/50',
  'bg-white/10': 'bg-muted',
  'bg-white/\\[0.02\\]': 'bg-accent/30',
  'bg-white/\\[0.03\\]': 'bg-accent/50',
  'bg-white/\\[0.04\\]': 'bg-accent/60',
  'bg-white/\\[0.05\\]': 'bg-accent/80',
  'bg-white/\\[0.06\\]': 'bg-accent',
};

function processDirectory(dirPath) {
  const files = fs.readdirSync(dirPath);
  for (const file of files) {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let modified = false;

      for (const [search, replace] of Object.entries(replacements)) {
        const regex = new RegExp(search.replace(/\//g, '\\/'), 'g');
        if (regex.test(content)) {
          content = content.replace(regex, replace);
          modified = true;
        }
      }

      if (modified) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated: ${fullPath}`);
      }
    }
  }
}

console.log('Starting theme variable patch...');
processDirectory(path.join(__dirname, 'src'));
console.log('Patch complete!');
