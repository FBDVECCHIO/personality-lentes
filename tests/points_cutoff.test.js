const assert = require('assert');
const { getSaleDateString, shouldUpdateSalePoints, applyPointsUpdateToSales } = require('../points_helper.js');

console.log('Running extended tests for points_helper.js...');

// Test: getSaleDateString
assert.strictEqual(getSaleDateString({ data_venda: '2026-11-04' }), '2026-11-04');
assert.strictEqual(getSaleDateString({ created_at: '2026-11-04T13:45:00.000Z' }), '2026-11-04');
assert.strictEqual(getSaleDateString({}), '');
assert.strictEqual(getSaleDateString(null), '');

// Test: Case-insensitivity & whitespace trimming
const saleWithSpaces = {
    data_venda: '2026-11-04',
    lente_familia: '  1.61 gold  ',
    ar_familia: ' FILTRO AZUL '
};
assert.strictEqual(shouldUpdateSalePoints(saleWithSpaces, 'lente', '1.61 Gold', '2026-11-01'), true);
assert.strictEqual(shouldUpdateSalePoints(saleWithSpaces, 'antirreflexo', 'filtro azul', '2026-11-01'), true);

// Test: Exactly on cut-off date
assert.strictEqual(shouldUpdateSalePoints(saleWithSpaces, 'lente', '1.61 Gold', '2026-11-04'), true);
// One day before cut-off date
assert.strictEqual(shouldUpdateSalePoints(saleWithSpaces, 'lente', '1.61 Gold', '2026-11-05'), false);

// Test: Batch update with only lens points
const list = [
    { id: 1, data_venda: '2026-10-31', lente_familia: '1.61 Gold', pontos_lente: 30, pontos_ar: 10 },
    { id: 2, data_venda: '2026-11-01', lente_familia: '1.61 Gold', pontos_lente: 30, pontos_ar: 10 },
];
const resOnlyLens = applyPointsUpdateToSales(list, { lenteNome: '1.61 Gold', newLentePts: 45 }, '2026-11-01');
assert.strictEqual(resOnlyLens.affectedCount, 1);
assert.strictEqual(resOnlyLens.updatedSales[0].pontos_lente, 30);
assert.strictEqual(resOnlyLens.updatedSales[1].pontos_lente, 45);
assert.strictEqual(resOnlyLens.updatedSales[1].pontos_ar, 10);

console.log('All extended tests passed!');
