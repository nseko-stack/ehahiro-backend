const express = require('express');
const Crop = require('../models/Crop');
const Category = require('../models/Category');
const { auth, requireRole } = require('../middleware/auth');
const router = express.Router();

const isValidId = (id) => Number.isSafeInteger(Number(id)) && Number(id) > 0;

const getCategoryId = (value) => {
    if (value === null) return null;
    if (!isValidId(value)) return undefined;
    return Number(value);
};

const validateCategory = async (categoryId) => {
    if (categoryId === null) return true;
    if (categoryId === undefined) return true;
    return Boolean(await Category.findById(categoryId));
};

router.get('/', async (req, res) => {
    try {
        let categoryId = null;
        if (req.query.category_id !== undefined) {
            categoryId = getCategoryId(req.query.category_id);
            if (categoryId === undefined) {
                return res.status(400).json({ error: 'Invalid category_id' });
            }
        }

        const crops = await Crop.findAll(categoryId);
        res.json(crops);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', auth, requireRole(['admin']), async (req, res) => {
    try {
        const body = req.body || {};
        if (typeof body.name !== 'string' || !body.name.trim()) {
            return res.status(400).json({ error: 'name is required' });
        }

        const categoryId = body.category_id === undefined
            ? undefined
            : getCategoryId(body.category_id);
        if (categoryId === undefined && body.category_id !== undefined) {
            return res.status(400).json({ error: 'Invalid category_id' });
        }
        if (!await validateCategory(categoryId)) {
            return res.status(400).json({ error: 'Invalid category_id' });
        }

        const cropData = { ...body, name: body.name.trim() };
        if (categoryId !== undefined) cropData.category_id = categoryId;
        const cropId = await Crop.create(cropData);
        res.status(201).json({ id: cropId, message: 'Crop added successfully' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.put('/:id', auth, requireRole(['admin']), async (req, res) => {
    try {
        const { id } = req.params;
        const body = req.body || {};
        if (!isValidId(id)) {
            return res.status(400).json({ error: 'Invalid crop id' });
        }
        if (body.name === undefined && body.category_id === undefined) {
            return res.status(400).json({ error: 'name or category_id is required' });
        }
        if (body.name !== undefined && (typeof body.name !== 'string' || !body.name.trim())) {
            return res.status(400).json({ error: 'name cannot be empty' });
        }

        const categoryId = body.category_id === undefined
            ? undefined
            : getCategoryId(body.category_id);
        if (categoryId === undefined && body.category_id !== undefined) {
            return res.status(400).json({ error: 'Invalid category_id' });
        }
        if (!await validateCategory(categoryId)) {
            return res.status(400).json({ error: 'Invalid category_id' });
        }

        const cropData = { ...body };
        if (body.name !== undefined) cropData.name = body.name.trim();
        if (categoryId !== undefined) cropData.category_id = categoryId;
        const success = await Crop.update(id, cropData);
        if (!success) {
            return res.status(404).json({ error: 'Crop not found' });
        }
        res.json({ message: 'Crop updated successfully' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.delete('/:id', auth, requireRole(['admin']), async (req, res) => {
    try {
        const { id } = req.params;
        const success = await Crop.delete(id);
        if (!success) {
            return res.status(404).json({ error: 'Crop not found' });
        }
        res.json({ message: 'Crop deleted successfully' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;