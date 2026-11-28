const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const ref = JSON.parse(fs.readFileSync(path.join(__dirname, 'avito-api-openapi.json'), 'utf8'));

function loadOp(operationId) {
  return JSON.parse(fs.readFileSync(path.join(__dirname, `op-${operationId}.json`), 'utf8'));
}

function stripAvitoMeta(op) {
  const clone = structuredClone(op);
  delete clone['x-avito-section'];
  delete clone['x-avito-also-in'];
  if (Array.isArray(clone.tags)) {
    // keep human tags; ok
  }
  return clone;
}

function rewriteRefs(value, rewrites) {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map((v) => rewriteRefs(v, rewrites));
  if (!value || typeof value !== 'object') return value;
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (k === '$ref' && typeof v === 'string' && rewrites[v]) out[k] = rewrites[v];
    else out[k] = rewriteRefs(v, rewrites);
  }
  return out;
}

function collectLocalRefs(node, set = new Set()) {
  if (!node || typeof node !== 'object') return set;
  if (typeof node.$ref === 'string') set.add(node.$ref);
  for (const v of Object.values(node)) collectLocalRefs(v, set);
  return set;
}

function ensureSchemas(targetDoc, ops, refDoc, rewrites) {
  const needed = new Set();
  for (const got of ops) {
    collectLocalRefs(got.op, needed);
    if (got.pathItemParams) collectLocalRefs(got.pathItemParams, needed);
  }
  targetDoc.components ||= {};
  targetDoc.components.schemas ||= {};
  targetDoc.components.parameters ||= {};
  targetDoc.components.securitySchemes ||= {};

  const queue = [...needed];
  while (queue.length) {
    const refName = queue.shift();
    const rewritten = rewrites[refName] || refName;
    const m = rewritten.match(/^#\/components\/(schemas|parameters|securitySchemes)\/(.+)$/);
    if (!m) continue;
    const [, kind, name] = m;
    if (targetDoc.components[kind][name]) continue;

    // try exact, then without __suffix rename reverse
    let srcName = name;
    let src = refDoc.components?.[kind]?.[srcName];
    if (!src) {
      // search ref for any key that ends with name or matches before __
      const keys = Object.keys(refDoc.components?.[kind] || {});
      const hit = keys.find((k) => k === name || k.startsWith(name + '__') || k.endsWith('__' + name));
      if (hit) {
        srcName = hit;
        src = refDoc.components[kind][hit];
      }
    }
    if (!src) {
      console.warn('schema not found in ref:', kind, name);
      continue;
    }
    const cleaned = rewriteRefs(structuredClone(src), rewrites);
    targetDoc.components[kind][name] = cleaned;
    collectLocalRefs(cleaned, needed);
    for (const r of needed) {
      const rr = rewrites[r] || r;
      const mm = rr.match(/^#\/components\/(schemas|parameters|securitySchemes)\/(.+)$/);
      if (!mm) continue;
      if (!targetDoc.components[mm[1]][mm[2]]) queue.push(rr);
    }
  }
}

function mergeFile(swaggerRel, operationIds, rewrites = {}) {
  const file = path.join(root, 'swaggers', swaggerRel);
  const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
  const ops = operationIds.map(loadOp).map((got) => ({
    ...got,
    op: rewriteRefs(stripAvitoMeta(got.op), rewrites),
    pathItemParams: got.pathItemParams
      ? rewriteRefs(structuredClone(got.pathItemParams), rewrites)
      : null,
  }));

  for (const got of ops) {
    doc.paths[got.path] ||= {};
    // prefer existing path-level params style from local file: inline auth headers like other ops
    doc.paths[got.path][got.method] = got.op;
  }

  // Mark known deprecated
  if (swaggerRel === 'account-hierarchy.json' && doc.paths['/checkAhUserV1']?.get) {
    doc.paths['/checkAhUserV1'].get.deprecated = true;
    const d = doc.paths['/checkAhUserV1'].get.description || '';
    if (!/checkAhUserV2|getAhInfoV1/.test(d)) {
      doc.paths['/checkAhUserV1'].get.description =
        'Устаревший метод, используйте /checkAhUserV2 либо /getAhInfoV1. ' + d;
    }
  }
  if (swaggerRel === 'promotion.json' && doc.paths['/promotion/v1/items/services/get']?.post) {
    doc.paths['/promotion/v1/items/services/get'].post.deprecated = true;
  }

  ensureSchemas(doc, ops, ref, rewrites);

  // For autoload: parameters often use authHeader__autoload in merged ref; map to local authHeader if present
  fs.writeFileSync(file, JSON.stringify(doc, null, 2) + '\n', 'utf8');
  console.log('updated', swaggerRel, 'paths now', Object.keys(doc.paths).length);
}

// Local swaggers usually use authHeader / Authorization inline; map renamed merged refs.
const ahRewrites = {
  '#/components/schemas/OpenApiError__accounts-hierarchy': '#/components/schemas/OpenApiError',
};
const autoloadRewrites = {
  '#/components/parameters/authHeader__autoload': '#/components/parameters/authHeader',
};
const promoRewrites = {
  '#/components/parameters/AuthHeader__promotion': '#/components/parameters/AuthHeader',
  '#/components/parameters/XAhEmployeeId': '#/components/parameters/XIsEmployee',
  '#/components/parameters/XAhEmployeeId__promotion': '#/components/parameters/XIsEmployee',
};

mergeFile('account-hierarchy.json', ['checkAhUserV2', 'getAhInfoV1'], ahRewrites);
mergeFile(
  'autoload.json',
  [
    'getUploads',
    'getCurrentUpload',
    'getCurrentUploadItems',
    'getLastSuccessfulUpload',
    'getLastSuccessfulUploadItems',
  ],
  autoloadRewrites,
);
mergeFile('promotion.json', ['get_services_by_items_v2'], promoRewrites);

console.log('done');
