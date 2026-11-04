const assert = require('assert');
const { getSaleDateString, shouldUpdateSalePoints, applyPointsUpdateToSales } = require('../points_helper.js');

console.log('Running Test Suite: Verificação de Correção do Salvamento de Pontos...');

// 1. Verificação da data de corte padrão
const testSale = {
    id: 'sale-sept-1',
    data_venda: '2026-09-14',
    lente_familia: 'LP PERSONALITY 1.61 - ANTIOFUSCANTE AR SH',
    ar_familia: 'AR CLEAN GREEN (VERDE)',
    pontos_lente: 15,
    pontos_ar: 0
};

const todayStr = '2026-11-04';
const saleDate = (testSale.data_venda || (testSale.created_at ? testSale.created_at.substring(0, 10) : ''));
// Antiga lógica (com bug):
const oldBuggyCutOff = saleDate > todayStr ? saleDate : todayStr;
assert.strictEqual(oldBuggyCutOff, '2026-11-04', 'Lógica antiga definia corte no futuro em relação à venda');

// Nova lógica corrigida:
const correctedCutOff = saleDate ? saleDate.substring(0, 10) : todayStr;
assert.strictEqual(correctedCutOff, '2026-09-14', 'Nova lógica define a data de corte como a data da venda');

// 2. Simulação de vendas no banco em Setembro de 2026
const allSales = [
    {
        id: 'sale-sept-early',
        data_venda: '2026-09-10',
        lente_familia: 'LP PERSONALITY 1.61 - ANTIOFUSCANTE AR SH',
        ar_familia: 'AR CLEAN GREEN (VERDE)',
        pontos_lente: 15,
        pontos_ar: 0
    },
    {
        id: 'sale-sept-target',
        data_venda: '2026-09-14',
        lente_familia: 'LP PERSONALITY 1.61 - ANTIOFUSCANTE AR SH',
        ar_familia: 'AR CLEAN GREEN (VERDE)',
        pontos_lente: 15,
        pontos_ar: 0
    },
    {
        id: 'sale-sept-later',
        data_venda: '2026-09-18',
        lente_familia: 'LP PERSONALITY 1.61 - ANTIOFUSCANTE AR SH',
        ar_familia: 'AR CLEAN GREEN (VERDE)',
        pontos_lente: 15,
        pontos_ar: 0
    }
];

// Com o bug antigo (corte em 2026-11-04): 0 vendas eram afetadas!
const buggyResult = applyPointsUpdateToSales(allSales, {
    lenteNome: 'LP PERSONALITY 1.61 - ANTIOFUSCANTE AR SH',
    newLentePts: 25
}, oldBuggyCutOff);
assert.strictEqual(buggyResult.affectedCount, 0, 'Bug antigo: 0 vendas afetadas');

// Com a correção (corte em 2026-09-14): venda-alvo e posteriores são atualizadas, a anterior permanece intacta
const fixedResult = applyPointsUpdateToSales(allSales, {
    lenteNome: 'LP PERSONALITY 1.61 - ANTIOFUSCANTE AR SH',
    newLentePts: 25
}, correctedCutOff, 'sale-sept-target');

assert.strictEqual(fixedResult.affectedCount, 2, 'Correção: 2 vendas afetadas');
const earlySale = fixedResult.updatedSales.find(s => s.id === 'sale-sept-early');
assert.strictEqual(earlySale.pontos_lente, 15, 'Venda anterior a 14/09 permaneceu com 15 pts');

const targetSale = fixedResult.updatedSales.find(s => s.id === 'sale-sept-target');
assert.strictEqual(targetSale.pontos_lente, 25, 'Venda de 14/09 foi atualizada para 25 pts');

const laterSale = fixedResult.updatedSales.find(s => s.id === 'sale-sept-later');
assert.strictEqual(laterSale.pontos_lente, 25, 'Venda posterior a 14/09 foi atualizada para 25 pts');

console.log('✓ Todos os testes de correção do salvamento de pontos passaram com sucesso!');
