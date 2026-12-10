// Load plain browser scripts (globals, no modules) into one context, as the pages do.
import fs from 'node:fs';
import vm from 'node:vm';

export function load(files, names) {
  const ctx = vm.createContext({ console });
  const src = files.map(f => fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8')).join('\n;\n');
  return vm.runInContext(src + `\n;({${names.join(',')}})`, ctx);
}
