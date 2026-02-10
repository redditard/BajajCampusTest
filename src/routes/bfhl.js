const router = require('express').Router();
const { handlePost } = require('../controllers/bfhlController');
const { validateBfhlInput } = require('../middleware/validate');

router.post('/', validateBfhlInput, handlePost);

module.exports = router;
