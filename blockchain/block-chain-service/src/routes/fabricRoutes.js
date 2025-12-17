// src/routes/fabricRoutes.js
const express = require('express');
const router = express.Router();
const { getContract } = require('../fabricClient');

/**
 * Health check del microservicio
 */
router.get('/ping', (_req, res) => {
    res.json({ ok: true, message: 'Microservicio Fabric OK 🟢' });
});

/**
 * Registrar un nuevo producto en la blockchain
 * Body JSON:
 * {
 *   "id": "P001",
 *   "name": "Tomate",
 *   "owner": "Granja1",
 *   "timestamp": "2025-12-07"
 * }
 */
router.post('/product/register', async (req, res) => {
    const { id, name, owner, timestamp } = req.body;

    if (!id || !name || !owner || !timestamp) {
        return res.status(400).json({ ok: false, error: "Faltan campos requeridos" });
    }

    let gateway;

    try {
        const { contract, gateway: gw } = await getContract();
        gateway = gw;

        await contract.submitTransaction(
            "RegisterProduct",
            id,
            name,
            owner,
            timestamp
        );

        res.json({ ok: true, message: "Producto registrado correctamente" });
    } catch (err) {
        console.error("❌ Error en /product/register:", err);
        res.status(500).json({ ok: false, error: err.message });
    } finally {
        gateway?.disconnect();
    }
});

/**
 * Obtener datos de un producto por ID
 */
router.get('/product/:id', async (req, res) => {
    const { id } = req.params;
    let gateway;

    try {
        const { contract, gateway: gw } = await getContract();
        gateway = gw;

        const result = await contract.evaluateTransaction("GetProduct", id);
        const product = JSON.parse(result.toString());

        res.json({ ok: true, product });
    } catch (err) {
        console.error("❌ Error en GET /product/:id:", err);
        res.status(500).json({ ok: false, error: err.message });
    } finally {
        gateway?.disconnect();
    }
});

/**
 * Añadir un evento al producto
 * Body JSON:
 * {
 *   "id": "P001",
 *   "stage": "Transporte",
 *   "location": "Camión 12",
 *   "timestamp": "2025-12-08"
 * }
 */
router.post('/product/event', async (req, res) => {
    const { id, stage, location, timestamp } = req.body;

    if (!id || !stage || !location || !timestamp) {
        return res.status(400).json({ ok: false, error: "Faltan campos requeridos" });
    }

    let gateway;

    try {
        const { contract, gateway: gw } = await getContract();
        gateway = gw;

        await contract.submitTransaction(
            "AddEvent",
            id,
            stage,
            location,
            timestamp
        );

        res.json({ ok: true, message: "Evento añadido correctamente" });
    } catch (err) {
        console.error("❌ Error en /product/event:", err);
        res.status(500).json({ ok: false, error: err.message });
    } finally {
        gateway?.disconnect();
    }
});

module.exports = router;
