const express = require('express');
const { validateTask, validateQueryParams } = require('../middleware/validation');
const taskController = require('../controllers/taskController');

const router = express.Router();

router.post('/', validateTask, taskController.createTask);
router.get('/', validateQueryParams, taskController.getTasks);
router.get('/:id', taskController.getTask);
router.delete('/:id', taskController.cancelTask);

module.exports = router;