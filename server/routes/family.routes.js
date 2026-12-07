const express = require('express');
const controller = require('../controllers/family.controller');

const router = express.Router();

router.get('/', controller.getAllMembers);        // GET /api/family?branch=...&generation=2
router.get('/search', controller.searchMembers);  // GET /api/family/search?q=name   (declare before /:id)
router.get('/:id', controller.getMemberById);     // GET /api/family/:id  (includes parents, spouse, children)

module.exports = router;
