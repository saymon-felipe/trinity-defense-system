const express = require('express');
const router = express.Router();
const vestaService = require('./vesta.service');
const { verifyToken, requireAccessLevel } = require('../../shared/middlewares/auth.middleware');

router.use(verifyToken);

router.get('/categories', requireAccessLevel(2), async (req, res) => {
  try {
    const categories = await vestaService.getCategories();
    res.status(200).json({ status: 'SUCCESS', data: categories });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: error.message });
  }
});

router.post('/categories', requireAccessLevel(3), async (req, res) => {
  try {
    const { name, description } = req.body;
    const newCategory = await vestaService.addCategory(name, description);
    res.status(201).json({ status: 'SUCCESS', data: newCategory });
  } catch (error) {
    res.status(400).json({ status: 'ERROR', message: error.message });
  }
});

router.get('/units', requireAccessLevel(2), async (req, res) => {
  try {
    const units = await vestaService.getUnits();
    res.status(200).json({ status: 'SUCCESS', data: units });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: error.message });
  }
});

router.post('/units', requireAccessLevel(3), async (req, res) => {
  try {
    const { symbol, name } = req.body;
    const newUnit = await vestaService.addUnit(symbol, name);
    res.status(201).json({ status: 'SUCCESS', data: newUnit });
  } catch (error) {
    res.status(400).json({ status: 'ERROR', message: error.message });
  }
});

router.get('/inventory', requireAccessLevel(2), async (req, res) => {
  try {
    const items = await vestaService.getInventory();
    res.status(200).json({ status: 'SUCCESS', data: items });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: error.message });
  }
});

// Nível 2 (Morador) também pode registrar e dar baixa em itens
router.post('/inventory', requireAccessLevel(2), async (req, res) => {
  try {
    const newItem = await vestaService.addInventoryItem(req.body);
    res.status(201).json({ status: 'SUCCESS', data: newItem });
  } catch (error) {
    res.status(400).json({ status: 'ERROR', message: error.message });
  }
});

router.post('/inventory/:id/move', requireAccessLevel(2), async (req, res) => {
  try {
    const { delta } = req.body;
    await vestaService.moveStock(req.params.id, delta);
    res.status(200).json({ status: 'SUCCESS' });
  } catch (error) {
    res.status(400).json({ status: 'ERROR', message: error.message });
  }
});

router.delete('/inventory/:id', requireAccessLevel(2), async (req, res) => {
  try {
    await vestaService.deleteInventoryItem(req.params.id);
    res.status(200).json({ status: 'SUCCESS' });
  } catch (error) {
    res.status(400).json({ status: 'ERROR', message: error.message });
  }
});

module.exports = router;