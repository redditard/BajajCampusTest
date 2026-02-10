/**
 * Validate BFHL POST request input
 * Ensures exactly one key, correct content-type, and validates key-specific requirements
 */
function validateBfhlInput(req, res, next) {
  // 1. Content-Type check
  const contentType = req.get('Content-Type') || '';
  if (!contentType.includes('application/json')) {
    return res.status(415).json({
      is_success: false,
      error: 'Content-Type must be application/json'
    });
  }
  
  // 2. Body existence check
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({
      is_success: false,
      error: 'Request body must be a JSON object'
    });
  }
  
  // 3. Key count check
  const keys = Object.keys(req.body);
  if (keys.length === 0) {
    return res.status(400).json({
      is_success: false,
      error: 'Request body must contain exactly one key'
    });
  }
  if (keys.length > 1) {
    return res.status(400).json({
      is_success: false,
      error: 'Request body must contain exactly one key, got multiple'
    });
  }
  
  // 4. Per-key validation
  const key = keys[0];
  const value = req.body[key];
  
  const allowedKeys = ['fibonacci', 'prime', 'lcm', 'hcf', 'AI'];
  
  if (!allowedKeys.includes(key)) {
    return res.status(400).json({
      is_success: false,
      error: `Unknown key: ${key}. Allowed: fibonacci, prime, lcm, hcf, AI`
    });
  }
  
  // Validate fibonacci
  if (key === 'fibonacci') {
    if (!Number.isInteger(value)) {
      return res.status(400).json({
        is_success: false,
        error: 'fibonacci value must be an integer'
      });
    }
    if (value < 0) {
      return res.status(400).json({
        is_success: false,
        error: 'fibonacci value must be non-negative'
      });
    }
    if (value > 100) {
      return res.status(400).json({
        is_success: false,
        error: 'fibonacci value too large (max 100)'
      });
    }
  }
  
  // Validate prime
  if (key === 'prime') {
    if (!Array.isArray(value)) {
      return res.status(400).json({
        is_success: false,
        error: 'prime value must be an array'
      });
    }
    if (value.length === 0) {
      return res.status(400).json({
        is_success: false,
        error: 'prime array must not be empty'
      });
    }
    for (const num of value) {
      if (!Number.isInteger(num)) {
        return res.status(400).json({
          is_success: false,
          error: 'prime array must contain only integers'
        });
      }
    }
  }
  
  // Validate lcm
  if (key === 'lcm') {
    if (!Array.isArray(value)) {
      return res.status(400).json({
        is_success: false,
        error: 'lcm value must be an array'
      });
    }
    if (value.length < 2) {
      return res.status(400).json({
        is_success: false,
        error: 'lcm array must contain at least 2 numbers'
      });
    }
    for (const num of value) {
      if (!Number.isInteger(num)) {
        return res.status(400).json({
          is_success: false,
          error: 'lcm array must contain only integers'
        });
      }
    }
    if (value.includes(0)) {
      return res.status(400).json({
        is_success: false,
        error: 'lcm is undefined when array contains 0'
      });
    }
  }
  
  // Validate hcf
  if (key === 'hcf') {
    if (!Array.isArray(value)) {
      return res.status(400).json({
        is_success: false,
        error: 'hcf value must be an array'
      });
    }
    if (value.length < 2) {
      return res.status(400).json({
        is_success: false,
        error: 'hcf array must contain at least 2 numbers'
      });
    }
    for (const num of value) {
      if (!Number.isInteger(num)) {
        return res.status(400).json({
          is_success: false,
          error: 'hcf array must contain only integers'
        });
      }
    }
  }
  
  // Validate AI
  if (key === 'AI') {
    if (typeof value !== 'string') {
      return res.status(400).json({
        is_success: false,
        error: 'AI value must be a string'
      });
    }
    if (value.trim().length === 0) {
      return res.status(400).json({
        is_success: false,
        error: 'AI question cannot be empty'
      });
    }
    if (value.length > 500) {
      return res.status(400).json({
        is_success: false,
        error: 'AI question too long (max 500 chars)'
      });
    }
  }
  
  next();
}

module.exports = { validateBfhlInput };
