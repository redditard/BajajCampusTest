// Helper function for GCD using Euclidean algorithm
function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  return b === 0 ? a : gcd(b, a % b);
}

/**
 * Generate Fibonacci sequence up to n numbers
 * @param {number} n - Number of Fibonacci numbers to generate
 * @returns {Array<number>} Array of Fibonacci numbers
 */
function fibonacci(n) {
  if (n < 0) {
    throw new Error("n must be non-negative");
  }
  if (n === 0) {
    return [];
  }
  if (n === 1) {
    return [0];
  }
  
  const result = [0, 1];
  for (let i = 2; i < n; i++) {
    result.push(result[i - 1] + result[i - 2]);
  }
  return result;
}

/**
 * Filter prime numbers from an array
 * @param {Array<number>} arr - Array of integers
 * @returns {Array<number>} Array of prime numbers
 */
function primeFilter(arr) {
  if (arr.length === 0) {
    return [];
  }
  
  // Check if all elements are integers
  for (const num of arr) {
    if (!Number.isInteger(num)) {
      throw new Error("all elements must be integers");
    }
  }
  
  function isPrime(num) {
    if (num < 2) return false;
    if (num === 2) return true;
    if (num % 2 === 0) return false;
    
    const sqrt = Math.sqrt(num);
    for (let i = 3; i <= sqrt; i += 2) {
      if (num % i === 0) return false;
    }
    return true;
  }
  
  return arr.filter(isPrime);
}

/**
 * Calculate LCM of an array of numbers
 * @param {Array<number>} arr - Array of at least 2 integers
 * @returns {number} LCM of all numbers
 */
function lcm(arr) {
  if (arr.length < 2) {
    throw new Error("need at least 2 numbers");
  }
  
  // Check for zero
  for (const num of arr) {
    if (!Number.isInteger(num)) {
      throw new Error("all elements must be integers");
    }
    if (num === 0) {
      throw new Error("LCM undefined for zero");
    }
  }
  
  function lcmTwo(a, b) {
    return Math.abs(a * b) / gcd(a, b);
  }
  
  return arr.reduce(lcmTwo);
}

/**
 * Calculate HCF (GCD) of an array of numbers
 * @param {Array<number>} arr - Array of at least 2 integers
 * @returns {number} HCF of all numbers
 */
function hcf(arr) {
  if (arr.length < 2) {
    throw new Error("need at least 2 numbers");
  }
  
  // Check if all elements are integers
  for (const num of arr) {
    if (!Number.isInteger(num)) {
      throw new Error("all elements must be integers");
    }
  }
  
  return arr.reduce(gcd);
}

module.exports = { fibonacci, primeFilter, lcm, hcf };

// Self-verification
if (require.main === module) {
  const assert = (cond, msg) => { if (!cond) throw new Error(`FAIL: ${msg}`) };
  assert(JSON.stringify(fibonacci(7)) === '[0,1,1,2,3,5,8]', 'fibonacci(7)');
  assert(JSON.stringify(fibonacci(0)) === '[]', 'fibonacci(0)');
  assert(JSON.stringify(fibonacci(1)) === '[0]', 'fibonacci(1)');
  assert(JSON.stringify(primeFilter([2,4,7,9,11])) === '[2,7,11]', 'primeFilter');
  assert(JSON.stringify(primeFilter([])) === '[]', 'primeFilter empty');
  assert(lcm([12,18,24]) === 72, 'lcm');
  assert(hcf([24,36,60]) === 12, 'hcf');
  console.log('✅ All math assertions passed');
}
