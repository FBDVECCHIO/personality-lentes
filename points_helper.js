/**
 * Helper com regras de negócio para atualização de pontuação com corte por data.
 * Compatível com Node.js (CommonJS) e navegador (window).
 */

function getSaleDateString(sale) {
    if (!sale) return '';
    const dateSource = sale.data_venda || sale.created_at;
    if (!dateSource) return '';
    return String(dateSource).substring(0, 10);
}

function shouldUpdateSalePoints(sale, productCategory, productName, cutOffDate) {
    if (!sale || !productName || !cutOffDate) return false;
    const saleDate = getSaleDateString(sale);
    if (!saleDate || saleDate < cutOffDate) return false;

    const normTarget = productName.trim().toLowerCase();
    if (productCategory === 'lente') {
        return (sale.lente_familia || '').trim().toLowerCase() === normTarget;
    }
    if (productCategory === 'antirreflexo') {
        return (sale.ar_familia || '').trim().toLowerCase() === normTarget;
    }
    return false;
}

function applyPointsUpdateToSales(salesList, updates, cutOffDate) {
    if (!Array.isArray(salesList)) return { updatedSales: [], affectedCount: 0 };
    const { lenteNome, newLentePts, arNome, newArPts } = updates || {};
    let affectedCount = 0;

    const updatedSales = salesList.map(sale => {
        let changed = false;
        const newSale = { ...sale };

        if (lenteNome && newLentePts !== undefined && shouldUpdateSalePoints(newSale, 'lente', lenteNome, cutOffDate)) {
            newSale.pontos_lente = Number(newLentePts) || 0;
            changed = true;
        }

        if (arNome && newArPts !== undefined && shouldUpdateSalePoints(newSale, 'antirreflexo', arNome, cutOffDate)) {
            newSale.pontos_ar = Number(newArPts) || 0;
            changed = true;
        }

        if (changed) {
            affectedCount++;
        }
        return newSale;
    });

    return { updatedSales, affectedCount };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        getSaleDateString,
        shouldUpdateSalePoints,
        applyPointsUpdateToSales
    };
}

if (typeof window !== 'undefined') {
    window.PointsHelper = {
        getSaleDateString,
        shouldUpdateSalePoints,
        applyPointsUpdateToSales
    };
}
