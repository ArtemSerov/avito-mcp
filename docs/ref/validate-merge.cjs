const fs = require('fs');
const path = require('path');
const f = path.resolve(__dirname, '..', '..');

const ah = JSON.parse(fs.readFileSync(path.join(f, 'swaggers', 'account-hierarchy.json'), 'utf8'));
console.log('AH paths', Object.keys(ah.paths));
console.log('AH params', Object.keys(ah.components.parameters || {}));
console.log('V1 deprecated', !!ah.paths['/checkAhUserV1'].get.deprecated);
console.log('V2 exists', !!ah.paths['/checkAhUserV2']?.get);
console.log('getAhInfo exists', !!ah.paths['/getAhInfoV1']?.get);
console.log('V1 path-level params', !!(ah.paths['/checkAhUserV1'].parameters));
console.log('V2 path-level params', !!(ah.paths['/checkAhUserV2'].parameters));

const al = JSON.parse(fs.readFileSync(path.join(f, 'swaggers', 'autoload.json'), 'utf8'));
console.log(
  'AL v4',
  Object.keys(al.paths).filter((p) => p.includes('/v4/')),
);
const up = al.paths['/autoload/v4/uploads']?.get?.parameters || [];
console.log(
  'getUploads params',
  up.map((p) => p.name || p.$ref),
);

const pr = JSON.parse(fs.readFileSync(path.join(f, 'swaggers', 'promotion.json'), 'utf8'));
console.log(
  'promo services/get',
  Object.keys(pr.paths).filter((p) => p.includes('services/get')),
);
console.log('v2 schema?', !!pr.components.schemas.GetServicesByItemsV2Resp);
console.log('v1 deprecated?', !!pr.paths['/promotion/v1/items/services/get'].post.deprecated);
console.log('v2 path params', pr.paths['/promotion/v2/items/services/get']?.parameters);
