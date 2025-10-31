// routes/garagem.js
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

const Servico = mongoose.model('Servico');
const Problema = mongoose.model('Problema');

// GET /api/garagem/servicos-oferecidos
router.get('/servicos-oferecidos', async (req, res) => {
    try {
        const servicos = await Servico.find({});
        res.json(servicos);
    } catch (err) {
        res.status(500).json({ error: 'Erro ao buscar a lista de serviços.' });
    }
});

// GET /api/garagem/diagnostico
router.get('/diagnostico', async (req, res) => {
    try {
        const problemas = await Problema.find({});
        res.json(problemas);
    } catch (err) {
        res.status(500).json({ error: 'Erro ao buscar a lista de problemas de diagnóstico.' });
    }
});

module.exports = router;