const express = require('express');
const router = express.Router();
const { createToken, stkPush } = require('../Controllers/Token');

// Token generation and STK Push combined route
router.post('/token', createToken, stkPush);

module.exports = router;
