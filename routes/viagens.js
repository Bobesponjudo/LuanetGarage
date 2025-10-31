const express = require('express');
const router = express.Router();

// Dados simulados de destinos populares
const destinosPopulares = [
    {
        id: 'roma',
        destino: 'Roma',
        pais: 'Itália',
        descricao: 'A Cidade Eterna, rica em história e cultura.',
        imagem_url: 'https://images.unsplash.com/photo-1531572754767-0ef1d23b30d6?q=80&w=1932&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'
    },
    {
        id: 'toquio',
        destino: 'Tóquio',
        pais: 'Japão',
        descricao: 'Uma metrópole vibrante que mistura tradição e tecnologia.',
        imagem_url: 'https://images.unsplash.com/photo-1540959733332-eab4decd8749?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'
    },
    {
        id: 'riodejaneiro',
        destino: 'Rio de Janeiro',
        pais: 'Brasil',
        descricao: 'Conhecido por suas praias deslumbrantes e montanhas icônicas.',
        imagem_url: 'https://images.unsplash.com/photo-1516738901170-fd1596706e23?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'
    },
    {
        id: 'paris',
        destino: 'Paris',
        pais: 'França',
        descricao: 'A capital do amor e da moda, com monumentos famosos.',
        imagem_url: 'https://images.unsplash.com/photo-1502602898668-a4005c31f4e1?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'
    }
];

// Rota GET para /api/viagens-populares
router.get('/', (req, res) => {
    // Retorna a lista de destinos populares
    res.json(destinosPopulares);
});

// Exporta o roteador para ser usado no server.js
module.exports = router;