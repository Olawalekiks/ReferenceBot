const { getPool } = require('../config/database');
const logger = require('../utils/logger');

class TransactionRepository {
    constructor() {
        this.pool = getPool();
        // Map filter keys to their respective SQL column clauses
        this.filterMap = {
            customerReference: 't.customerReference = ?',
            responseCode: 't.responseCode = ?',
            providerName: 'p.name = ?',
            dateFrom: 't.creationTime >= ?',
            dateTo: 't.creationTime <= ?'
        };
    }

    /**
     * Builds the WHERE clause and parameters dynamically
     * @param {Object} filters 
     * @returns {Object} { whereClause, params }
     */
    _buildWhereClause(filters) {
        const params = [];
        const conditions = [];

        // Add mapped filters
        Object.keys(this.filterMap).forEach(key => {
            if (filters[key]) {
                conditions.push(this.filterMap[key]);
                params.push(filters[key]);
            }
        });

        // Add global search logic
        if (filters.search) {
            conditions.push('(t.reference LIKE ? OR t.narration LIKE ? OR t.customerReference LIKE ?)');
            const searchVal = `%${filters.search}%`;
            params.push(searchVal, searchVal, searchVal);
        }

        return {
            whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
            params
        };
    }

    /**
     * Finds transactions based on various filters with pagination
     */
    async findWithFilters(filters = {}) {
        try {
            const { whereClause, params } = this._buildWhereClause(filters);

            // 1. Get Total Count for Pagination
            const countQuery = `
                SELECT COUNT(*) as total 
                FROM flw_account_card.transaction t
                INNER JOIN flw_account_card.provider p ON t.provider_id = p.id
                ${whereClause}
            `;
            // Using .query() for more robust handling of dynamic queries
            const [[{ total }]] = await this.pool.query(countQuery, params);

            // 2. Sorting & Pagination Logic
            const sortBy = ['creationTime', 'amount', 'responseCode'].includes(filters.sortBy) 
                ? filters.sortBy 
                : 'creationTime';
            const order = filters.order?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
            const page = Math.max(1, parseInt(filters.page) || 1);
            const limit = Math.max(1, parseInt(filters.limit) || 20);
            const offset = (page - 1) * limit;

            // 3. Fetch Data
            const dataQuery = `
                SELECT p.name AS provider_name, t.* FROM flw_account_card.transaction t
                INNER JOIN flw_account_card.provider p ON t.provider_id = p.id
                ${whereClause}
                ORDER BY t.${sortBy} ${order}
                LIMIT ? OFFSET ?
            `;

            // Using .query() for more robust handling of dynamic queries
            const [rows] = await this.pool.query(dataQuery, [...params, limit, offset]);

            return {
                data: rows,
                meta: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit)
                }
            };
        } catch (error) {
            logger.error('Repository Error: findWithFilters failed', { error: error.message, filters });
            throw new Error(`Database error: ${error.message}`);
        }
    }

    async findById(id) {
        try {
            const query = `
                SELECT p.name AS provider_name, t.* FROM flw_account_card.transaction t
                INNER JOIN flw_account_card.provider p ON t.provider_id = p.id
                WHERE t.reference = ? OR t.customerReference = ?
                LIMIT 1
            `;
            // Using .query() for consistency
            const [rows] = await this.pool.query(query, [id, id]);
            return rows.length > 0 ? rows[0] : null;
        } catch (error) {
            logger.error('Repository Error: findById failed', { id, error: error.message });
            throw error;
        }
    }

    async findByIds(ids = []) {
        if (!Array.isArray(ids) || ids.length === 0) {
            return [];
        }
        try {
            const placeholders = ids.map(() => '?').join(',');
            const query = `
                SELECT
                    p.name AS provider_name,
                    t.creationTime, t.bankName, t.cardScheme, t.mode, t.amount,
                    t.customerId, t.customerReference, t.reference, t.providerReference,
                    t.responseMessage, t.providerResponseMessage, t.responseCode, t.narration
                FROM flw_account_card.transaction AS t
                INNER JOIN flw_account_card.provider AS p ON t.provider_id = p.id
                WHERE t.reference IN (${placeholders}) OR t.customerReference IN (${placeholders})
                ORDER BY t.creationTime DESC
            `;

            const [rows] = await this.pool.query(query, [...ids, ...ids]);
            return rows;
        } catch (error) {
            logger.error('Repository Error: findByIds failed', { error: error.message });
            throw new Error(`Database error: ${error.message}`);
        }
    }
}

module.exports = new TransactionRepository();