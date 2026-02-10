const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemma-3-27b-it' });

/**
 * Ask AI a question and get a single word response
 * @param {string} question - Question to ask the AI
 * @returns {Promise<string>} Single word answer
 */
async function askAI(question) {
  // Validate question
  if (!question || typeof question !== 'string' || question.trim().length === 0) {
    throw new Error("Question cannot be empty");
  }
  
  // Check if API key is configured
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY not configured");
  }
  
  try {
    const prompt = `Answer the following question with EXACTLY ONE WORD only.
No punctuation, no explanation, just one word.
Question: ${question}`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const responseText = response.text();
    
    // Extract single word - first word, no punctuation
    const singleWord = responseText.trim().split(/\s+/)[0].replace(/[^a-zA-Z0-9]/g, '');
    
    return singleWord;
  } catch (err) {
    throw new Error("AI service unavailable: " + err.message);
  }
}

module.exports = { askAI };
