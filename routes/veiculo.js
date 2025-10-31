// routes/veiculos.js
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

const Veiculo = mongoose.model('Veiculo');
const Manutencao = mongoose.model('Manutencao');

// POST /api/veiculos - Adicionar novo veículo
router.post('/', async (req, res) => {
    try {
        const novoVeiculo = new Veiculo(req.body);
        await novoVeiculo.save();
        res.status(201).json(novoVeiculo);
    } catch (err) {
        if (err.name === 'ValidationError') {
            const errors = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({ error: 'Erro de validação: ' + errors.join(', ') });
        }
        if (err.code === 11000) {
            return res.status(400).json({ error: 'Já existe um veículo com esta placa.' });
        }
        res.status(500).json({ error: 'Erro ao salvar veículo.' });
    }
});

// GET /api/veiculos - Buscar todos os veículos
router.get('/', async (req, res) => {
    try {
        const veiculos = await Veiculo.find().sort({ createdAt: -1 });
        res.json(veiculos);
    } catch (err) {
        res.status(500).json({ error: 'Erro ao buscar veículos no banco de dados.' });
    }
});

// GET /api/veiculos/:id
router.get('/:id', async (req, res) => {
    try {
        const veiculo = await Veiculo.findById(req.params.id);
        if (!veiculo) return res.status(404).json({ error: 'Veículo não encontrado.' });
        res.json(veiculo);
    } catch (err) {
        if (err.name === 'CastError') return res.status(400).json({ error: 'ID de veículo inválido.' });
        res.status(500).json({ error: 'Erro ao buscar veículo.' });
    }
});

// PUT /api/veiculos/:id - Atualizar veículo
router.put('/:id', async (req, res) => {
    try {
        const veiculo = await Veiculo.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!veiculo) return res.status(404).json({ error: 'Veículo não encontrado.' });
        res.json(veiculo);
    } catch (err) {
        if (err.name === 'ValidationError') {
            const errors = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({ error: 'Erro de validação: ' + errors.join(', ') });
        }
        res.status(500).json({ error: 'Erro ao atualizar veículo.' });
    }
});

// DELETE /api/veiculos/:id - Excluir veículo
router.delete('/:id', async (req, res) => {
    try {
        const veiculo = await Veiculo.findByIdAndDelete(req.params.id);
        if (!veiculo) return res.status(404).json({ error: 'Veículo não encontrado.' });
        
        // Remove também as manutenções associadas
        await Manutencao.deleteMany({ veiculo: req.params.id });

        res.json({ message: 'Veículo e manutenções excluídos com sucesso!' });
    } catch (err) {
        res.status(500).json({ error: 'Erro ao excluir veículo.' });
    }
});

// POST /api/veiculos/:id/manutencoes - Adicionar nova manutenção
router.post('/:veiculoId/manutencoes', async (req, res) => {
    try {
        const veiculo = await Veiculo.findById(req.params.veiculoId);
        if (!veiculo) return res.status(404).json({ error: 'Veículo não encontrado.' });

        const novaManutencao = new Manutencao({
            veiculo: req.params.veiculoId,
            ...req.body,
            data: req.body.data || Date.now(),
        });
        
        await novaManutencao.save();
        res.status(201).json(novaManutencao);
        
    } catch (err) {
        if (err.name === 'ValidationError') {
            const errors = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({ error: 'Erro de validação: ' + errors.join(', ') });
        }
        res.status(500).json({ error: 'Erro ao salvar manutenção.' });
    }
});

// GET /api/veiculos/:id/manutencoes - Buscar manutenções
router.get('/:veiculoId/manutencoes', async (req, res) => {
    try {
        const manutenoces = await Manutencao.find({ veiculo: req.params.veiculoId }).sort({ data: -1 });
        res.json(manutenoces);
    } catch (err) {
        res.status(500).json({ error: 'Erro ao buscar manutenções.' });
    }
});

module.exports = router;