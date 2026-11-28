const fs = require('fs');
const path = require('path');

const fork = path.resolve(__dirname, '..', '..');
const ref = JSON.parse(fs.readFileSync(path.join(__dirname, 'avito-api-openapi.json'), 'utf8'));

const needed = [
  'GET /checkAhUserV2',
  'GET /getAhInfoV1',
  'GET /autoload/v4/uploads',
  'GET /autoload/v4/uploads/current',
  'GET /autoload/v4/uploads/current/items',
  'GET /autoload/v4/uploads/last_successful',
  'GET /autoload/v4/uploads/last_successful/items',
  'POST /promotion/v2/items/services/get',
];

function getOp(methodPath) {
  const [method, ...rest] = methodPath.split(' ');
  const p = rest.join(' ');
  const item = ref.paths[p];
  if (!item) return null;
  const op = item[method.toLowerCase()];
  if (!op) return null;
  return {
    path: p,
    method: method.toLowerCase(),
    op,
    pathItemParams: item.parameters || null,
  };
}

for (const key of needed) {
  const got = getOp(key);
  if (!got) {
    console.error('MISSING IN REF', key);
    continue;
  }
  const file = path.join(__dirname, `op-${got.op.operationId}.json`);
  fs.writeFileSync(file, JSON.stringify(got, null, 2));
  console.log('OK', key, '->', got.op.operationId, 'dep=' + !!got.op.deprecated);
}

console.log(
  'v1 services/get deprecated?',
  !!(ref.paths['/promotion/v1/items/services/get']?.post?.deprecated),
);
console.log('checkAhUserV1 deprecated?', !!(ref.paths['/checkAhUserV1']?.get?.deprecated));
