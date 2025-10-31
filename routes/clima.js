// routes/clima.js
const express = require('express');
const router = express.Router();
const axios = require('axios');

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
const BASE_WEATHER_URL = 'https://api.openweathermap.org/data/2.5';
const DEFAULT_CITY = 'Campinas';

// GET /clima?cidade=X&tipo=Y
router.get('/', async (req, res) => {
    const cidade = req.query.cidade || DEFAULT_CITY;
    const tipo = req.query.tipo || 'weather'; 

    if (!OPENWEATHER_API_KEY) {
        return res.status(500).json({ error: "Chave da API de Clima não configurada no .env." });
    }

    let endpoint = (tipo === 'forecast') ? `${BASE_WEATHER_URL}/forecast` : `${BASE_WEATHER_URL}/weather`;

    try {
        const response = await axios.get(endpoint, {
            params: {
                q: cidade,
                appid: OPENWEATHER_API_KEY,
                units: 'metric',
                lang: 'pt_br'
            }
        });

        res.json(response.data);

    } catch (error) {
        const status = error.response ? error.response.status : 500;
        const message = error.response ? error.response.data.message : "Erro interno do servidor.";
        res.status(status).json({
            cod: status,
            message: `Falha ao buscar o clima para ${cidade}: ${message}`
        });
    }
});

module.exports = router;