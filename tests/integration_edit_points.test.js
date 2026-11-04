const assert = require('assert');
const { shouldUpdateSalePoints, applyPointsUpdateToSales } = require('../points_helper.js');

console.log('Running Integration Test: Multi-module points recomputation with cut-off date...');

// Mock initial data
const initialSales = [
    {
        id: 'sale-1',
        os: '1001',
        vendedor_nome: 'Vendedor Alpha',
        loja: 'Óptica Conceição I',
        data_venda: '2026-10-15', // BEFORE cut-off
        lente_familia: '1.61 Gold',
        ar_familia: 'Filtro Azul',
        pontos_lente: 30,
        pontos_ar: 15,
        status: 'Pago'
    },
    {
        id: 'sale-2',
        os: '1002',
        vendedor_nome: 'Vendedor Alpha',
        loja: 'Óptica Conceição I',
        data_venda: '2026-11-04', // ON cut-off
        lente_familia: '1.61 Gold',
        ar_familia: 'Filtro Azul',
        pontos_lente: 30,
        pontos_ar: 15,
        status: 'Validado' // A Pagar
    },
    {
        id: 'sale-3',
        os: '1003',
        vendedor_nome: 'Vendedor Beta',
        loja: 'Óptica Conceição II',
        data_venda: '2026-11-10', // AFTER cut-off
        lente_familia: '1.61 Gold',
        ar_familia: 'Sem Tratamento',
        pontos_lente: 30,
        pontos_ar: 0,
        status: 'Validado'
    },
    {
        id: 'sale-4',
        os: '1004',
        vendedor_nome: 'Vendedor Alpha',
        loja: 'Óptica Conceição I',
        data_venda: '2026-11-12', // AFTER cut-off, DIFFERENT lens
        lente_familia: 'Linha Tradicional',
        ar_familia: 'Filtro Azul',
        pontos_lente: 20,
        pontos_ar: 15,
        status: 'Pendente'
    }
];

const cutOffDate = '2026-11-04';

// 1. Initial State Checks
// Initial total points across all sales: (30+15) + (30+15) + (30+0) + (20+15) = 45 + 45 + 30 + 35 = 155
const initialTotalPts = initialSales.reduce((acc, s) => acc + s.pontos_lente + s.pontos_ar, 0);
assert.strictEqual(initialTotalPts, 155);

// 2. Perform Points Update on product '1.61 Gold' (new points: 50) and 'Filtro Azul' (new points: 25)
const updateResult = applyPointsUpdateToSales(initialSales, {
    lenteNome: '1.61 Gold',
    newLentePts: 50,
    arNome: 'Filtro Azul',
    newArPts: 25
}, cutOffDate);

assert.strictEqual(updateResult.affectedCount, 3); // sale-2, sale-3, sale-4
const updatedSales = updateResult.updatedSales;

// 3. Verify Sale-1 (Past sale before cut-off date): MUST REMAIN UNCHANGED
const s1 = updatedSales.find(s => s.id === 'sale-1');
assert.strictEqual(s1.pontos_lente, 30, 'Historical lens points must not change');
assert.strictEqual(s1.pontos_ar, 15, 'Historical AR points must not change');
assert.strictEqual(s1.pontos_lente + s1.pontos_ar, 45);

// 4. Verify Sale-2 (On cut-off date): MUST BE UPDATED
const s2 = updatedSales.find(s => s.id === 'sale-2');
assert.strictEqual(s2.pontos_lente, 50, 'Lens points updated to 50');
assert.strictEqual(s2.pontos_ar, 25, 'AR points updated to 25');
assert.strictEqual(s2.pontos_lente + s2.pontos_ar, 75);

// 5. Verify Sale-3 (After cut-off date, matching lens): MUST BE UPDATED
const s3 = updatedSales.find(s => s.id === 'sale-3');
assert.strictEqual(s3.pontos_lente, 50);
assert.strictEqual(s3.pontos_ar, 0); // AR didn't match 'Filtro Azul'

// 6. Verify Sale-4 (After cut-off date, matching AR only): MUST BE UPDATED
const s4 = updatedSales.find(s => s.id === 'sale-4');
assert.strictEqual(s4.pontos_lente, 20); // Lens was different
assert.strictEqual(s4.pontos_ar, 25); // AR updated to 25

// 7. Verify Module: Dashboard Metrics
// New total points: 45 + 75 + 50 + 45 = 215
const newDashTotalPoints = updatedSales.reduce((acc, s) => acc + s.pontos_lente + s.pontos_ar, 0);
assert.strictEqual(newDashTotalPoints, 215, 'Dashboard total points recomputed accurately');

// 8. Verify Module: Apuração (Only sales with status Validado / A Pagar)
// Validated sales are sale-2 (75 pts) and sale-3 (50 pts).
const apuracaoSales = updatedSales.filter(s => s.status === 'Validado');
const apuracaoTotalPts = apuracaoSales.reduce((acc, s) => acc + s.pontos_lente + s.pontos_ar, 0);
assert.strictEqual(apuracaoTotalPts, 125, 'Apuração validated points recomputed');

// 9. Verify Module: Histórico de Pagos (Only status Pago)
// Paid sale is sale-1 (45 pts - kept historical points!)
const histPagosSales = updatedSales.filter(s => s.status === 'Pago');
const histPagosTotalPts = histPagosSales.reduce((acc, s) => acc + s.pontos_lente + s.pontos_ar, 0);
assert.strictEqual(histPagosTotalPts, 45, 'Histórico paid sales preserve historical points');

// 10. Verify Module: Extrato & Stats do Vendedor (Vendedor Alpha)
// Alpha has sale-1 (45 pts, Pago), sale-2 (75 pts, Validado), sale-4 (45 pts, Pendente)
const alphaSales = updatedSales.filter(s => s.vendedor_nome === 'Vendedor Alpha');
const alphaPagoPts = alphaSales.filter(s => s.status === 'Pago').reduce((acc, s) => acc + s.pontos_lente + s.pontos_ar, 0);
const alphaValidadoPts = alphaSales.filter(s => s.status === 'Validado').reduce((acc, s) => acc + s.pontos_lente + s.pontos_ar, 0);
const alphaPendentePts = alphaSales.filter(s => s.status === 'Pendente').reduce((acc, s) => acc + s.pontos_lente + s.pontos_ar, 0);

assert.strictEqual(alphaPagoPts, 45, 'Vendedor Alpha Pontos Pagos');
assert.strictEqual(alphaValidadoPts, 75, 'Vendedor Alpha Pontos Validados');
assert.strictEqual(alphaPendentePts, 45, 'Vendedor Alpha Pontos Pendentes');

console.log('✓ Integration Test PASSED with 100% accuracy across all 4 target modules!');
