const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const root = path.resolve(__dirname, '..');
const source = path.join(root, 'src');
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile() && full.endsWith('.js')) files.push(full);
  }
}
walk(source);
let failed = 0;
for (const file of files) {
  const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
  if (result.status !== 0) { failed++; console.error(`SYNTAX ERROR: ${path.relative(root, file)}\n${result.stderr}`); }
}
if (failed) { console.error(`\n${failed}/${files.length} JavaScript files failed syntax checks.`); process.exit(1); }
try {
  require(path.join(source, 'core/branding'));
  require(path.join(source, 'config'));
  if (require.resolve('pg')) {
    require(path.join(source, 'repositories/databaseRepository'));
    console.log(`Syntax check passed for ${files.length} JavaScript files; core and database modules loaded.`);
  }
} catch (error) {
  if (error.code === 'MODULE_NOT_FOUND' && error.message.includes("'pg'")) {
    console.log(`Syntax check passed for ${files.length} JavaScript files; database module load skipped because dependencies are not installed (run npm install).`);
  } else { console.error('Core module load failed:', error.stack || error); process.exit(1); }
}
