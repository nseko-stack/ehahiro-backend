const express = require('express');
const Category = require('../models/Category');
const { auth, requireRole } = require('../middleware/auth');
const router = express.Router();

const isValidId = (id) => Number.isSafeInteger(Number(id)) && Number(id) > 0;

const validateName = (name) => (
    typeof name === 'string' && name.trim().length > 0 && name.trim().length <= 100
);

router.get('/', async (req, res) => {
    try {
        const categories = await Category.findAll();
        res.json(categories);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', auth, requireRole(['admin']), async (req, res) => {
    try {
        const body = req.body || {};
        if (!validateName(body.name)) {
            return res.status(400).json({ error: 'name is required and must be at most 100 characters' });
        }

        const categoryId = await Category.create(body);
        res.status(201).json({ id: categoryId, message: 'Category added successfully' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.put('/:id', auth, requireRole(['admin']), async (req, res) => {
    try {
        const { id } = req.params;
        const body = req.body || {};
        if (!isValidId(id)) {
            return res.status(400).json({ error: 'Invalid category id' });
        }
        if (!validateName(body.name)) {
            return res.status(400).json({ error: 'name is required and must be at most 100 characters' });
        }

        const success = await Category.update(id, body);
        if (!success) {
            return res.status(404).json({ error: 'Category not found' });
        }
        res.json({ message: 'Category updated successfully' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.delete('/:id', auth, requireRole(['admin']), async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidId(id)) {
            return res.status(400).json({ error: 'Invalid category id' });
        }

        const success = await Category.delete(id);
        if (!success) {
            return res.status(404).json({ error: 'Category not found' });
        }
        res.json({ message: 'Category deleted successfully' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
