const { fibonacci, primeFilter, lcm, hcf } = require('../services/mathService');
const { askAI } = require('../services/aiService');

const EMAIL = process.env.OFFICIAL_EMAIL || 'student@chitkara.edu.in';

const successResponse = (data) => ({
  is_success: true,
  official_email: EMAIL,
  data
});

/**
 * Handle POST /bfhl request
 * Processes one of: fibonacci, prime, lcm, hcf, AI
 */
async function handlePost(req, res) {
  try {
    const key = Object.keys(req.body)[0];
    const value = req.body[key];
    
    let result;
    
    switch (key) {
      case 'fibonacci':
        result = fibonacci(value);
        break;
        
      case 'prime':
        result = primeFilter(value);
        break;
        
      case 'lcm':
        result = lcm(value);
        break;
        
      case 'hcf':
        result = hcf(value);
        break;
        
      case 'AI':
        result = await askAI(value);
        break;
        
      default:
        return res.status(400).json({
          is_success: false,
          error: 'Invalid key'
        });
    }
    
    res.status(200).json(successResponse(result));
    
  } catch (err) {
    res.status(500).json({
      is_success: false,
      error: 'Internal server error'
    });
  }
}

module.exports = { handlePost };
