const { GoogleGenerativeAI } = require('@google/generative-ai');
const logger = require('../utils/logger');

// It's crucial that GEMINI_API_KEY is set in your .env or config.env file
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
    logger.warn('GEMINI_API_KEY is not set. AI analysis will not be available.');
}

const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;
// Switched to the latest recommended model 'gemini-1.5-flash' which is more likely to be available.
const model = genAI ? genAI.getGenerativeModel({ model: 'gemini-1.5-flash' }) : null;

/**
 * Analyzes a transaction error message using the Gemini AI.
 * @param {object} transaction - The transaction object from the database.
 * @returns {Promise<string>} The AI-generated analysis.
 */
async function analyzeTransactionError(transaction) {
    if (!model) {
        throw new Error('AI service is not configured. Missing API key.');
    }

    const { responseMessage, providerResponseMessage, responseCode, providerReference } = transaction;

    // Construct a detailed prompt for the AI
    const prompt = `
        As a senior technical support engineer specializing in payment gateways, please analyze the following failed transaction and provide a concise, helpful explanation.

        **Transaction Details:**
        - **Response Code:** ${responseCode}
        - **Our System's Response Message:** "${responseMessage}"
        - **Provider's Raw Response Message:** "${providerResponseMessage}"
        - **Provider's Reference:** ${providerReference}

        **Your Task:**
        1.  In simple terms, explain what the error means.
        2.  What is the most likely cause of this failure? (e.g., Insufficient funds, invalid card details, network issue, etc.)
        3.  What is the recommended next step for the user or for us to resolve this?

        Provide the analysis in a clear, easy-to-read format.
    `;

    try {
        logger.info('Sending prompt to Gemini AI for analysis...');
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const analysisText = response.text();
        
        logger.info('Successfully received AI analysis.');
        return analysisText;

    } catch (error) {
        logger.error('Error communicating with Google Gemini AI', { error: error.message });
        throw new Error('Failed to get analysis from AI service.');
    }
}

module.exports = {
    analyzeTransactionError
};