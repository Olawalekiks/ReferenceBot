const exceljs = require('exceljs');
const { stringify } = require('csv-stringify/sync');
const logger = require('../utils/logger');

/**
 * Generates an Excel file from a list of transactions.
 * @param {Array<object>} transactions - The array of transaction objects.
 * @returns {Promise<Buffer>} A buffer containing the Excel file data.
 */
async function generateExcel(transactions) {
    if (!transactions || transactions.length === 0) {
        throw new Error('No data provided for Excel generation.');
    }

    const workbook = new exceljs.Workbook();
    workbook.creator = 'ReferenceBot';
    workbook.created = new Date();
    
    const worksheet = workbook.addWorksheet('Transactions');

    // Define columns based on the keys of the first transaction object
    const headers = Object.keys(transactions[0]);
    worksheet.columns = headers.map(key => ({
        header: key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()),
        key: key,
        width: 20 // Default width
    }));

    // Add rows
    worksheet.addRows(transactions);

    // Style the header
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF667EEA' }
    };
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };


    logger.info('Excel file generated successfully.');
    return await workbook.xlsx.writeBuffer();
}

/**
 * Generates a CSV file from a list of transactions.
 * @param {Array<object>} transactions - The array of transaction objects.
 * @returns {string} A string containing the CSV data.
 */
function generateCsv(transactions) {
    if (!transactions || transactions.length === 0) {
        throw new Error('No data provided for CSV generation.');
    }

    const headers = Object.keys(transactions[0]);
    const options = {
        header: true,
        columns: headers
    };

    logger.info('CSV file generated successfully.');
    return stringify(transactions, options);
}

module.exports = {
    generateExcel,
    generateCsv
};