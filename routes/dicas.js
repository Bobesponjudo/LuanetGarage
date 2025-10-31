// routes/dicas.js
const express = require('express');
const router = express.Router();
const fs = require('fs/promises');
const path = require('path');

const DICAS_FILE = path.join(__dirname, '../dicas.json');

async function readDicas() {
    try {
        const data = await fs.readFile(DICAS_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT') return [];
        throw new Error("Falha ao ler o arquivo de dicas.");
    }
}

async function writeDicas(dicas) {
    await fs.writeFile(DICAS_FILE, JSON.stringify(dicas, null, 2), 'utf-8');
}

// GET /api/dicas/:modelo
router.get('/:modelo', async (req, res) => {
    try {
        const modelo = req.params.modelo.trim().toLowerCase();
        const dicas = await readDicas();
        const dica = dicas.find(d => d.modelo.toLowerCase() === modelo);

        if (dica) {
            res.json(dica);
        } else {
            res.status(404).json({ message: `Nenhuma dica encontrada para o modelo ${req.params.modelo}.` });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST /api/dicas
router.post('/', async (req, res) => {
    try {
        const { modelo, dica, autor = 'Anônimo' } = req.body;
        if (!modelo || !dica) return res.status(400).json({ message: "Modelo e dica são obrigatórios." });

        const dicas = await readDicas();
        const modeloBusca = modelo.trim().toLowerCase();
        const index = dicas.findIndex(d => d.modelo.toLowerCase() === modeloBusca);

        if (index !== -1) {
            return res.status(400).json({ message: "Dica para este modelo já existe. Use PUT para atualizar." });
        }

        const novaDica = { modelo: modelo.trim(), dica: dica.trim(), autor: autor.trim() };
        dicas.push(novaDica);
        await writeDicas(dicas);
        res.status(201).json({ message: "Dica adicionada com sucesso!", dica: novaDica });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PUT /api/dicas/:modelo
router.put('/:modelo', async (req, res) => {
    try {
        const modeloParam = req.params.modelo.trim().toLowerCase();
        const { dica, autor = 'Anônimo' } = req.body;
        if (!dica) return res.status(400).json({ message: "O texto da dica é obrigatório." });

        const dicas = await readDicas();
        const index = dicas.findIndex(d => d.modelo.toLowerCase() === modeloParam);

        if (index === -1) return res.status(404).json({ message: `Nenhuma dica encontrada para o modelo ${req.params.modelo}.` });

        dicas[index].dica = dica.trim();
        dicas[index].autor = autor.trim();
        await writeDicas(dicas);
        res.json({ message: "Dica atualizada com sucesso!", dica: dicas[index] });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;