const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', '..');

function loadOp(operationId) {
  return JSON.parse(fs.readFileSync(path.join(__dirname, `op-${operationId}.json`), 'utf8'));
}

function rewriteRefs(value, rewrites) {
  if (Array.isArray(value)) return value.map((v) => rewriteRefs(v, rewrites));
  if (!value || typeof value !== 'object') return value;
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (k === '$ref' && typeof v === 'string' && rewrites[v]) out[k] = rewrites[v];
    else out[k] = rewriteRefs(v, rewrites);
  }
  return out;
}

// AH: copy path-level params from extracted ops
{
  const file = path.join(root, 'swaggers', 'account-hierarchy.json');
  const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
  const rewrites = {
    '#/components/parameters/XIsEmployee': '#/components/parameters/XIsEmployee',
    '#/components/parameters/XEmployeeOf': '#/components/parameters/XEmployeeOf',
  };
  for (const id of ['checkAhUserV2', 'getAhInfoV1']) {
    const got = loadOp(id);
    if (got.pathItemParams) {
      doc.paths[got.path].parameters = rewriteRefs(structuredClone(got.pathItemParams), rewrites);
    }
  }
  fs.writeFileSync(file, JSON.stringify(doc, null, 2) + '\n');
  console.log('AH path params attached');
}

// Promotion v2: attach path params like v1
{
  const file = path.join(root, 'swaggers', 'promotion.json');
  const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
  const v1params = doc.paths['/promotion/v1/items/services/get']?.parameters;
  if (v1params && doc.paths['/promotion/v2/items/services/get']) {
    doc.paths['/promotion/v2/items/services/get'].parameters = structuredClone(v1params);
  }
  fs.writeFileSync(file, JSON.stringify(doc, null, 2) + '\n');
  console.log('promotion v2 path params attached');
}
