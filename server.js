// server.js
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path'); // Certifique-se de que 'path' está aqui

// Carrega as variáveis de ambiente do arquivo .env
dotenv.config();

const app = express();

// Middleware
app.use(cors()); // Habilita o CORS para todas as requisições (útil para desenvolvimento)
app.use(express.json()); // Habilita o body-parser para JSON
app.use(express.urlencoded({ extended: true })); // Habilita o body-parser para dados de formulário URL-encoded

// --------------------
// CONEXÃO COM O BANCO DE DADOS MONGODB
// --------------------
const MONGODB_URI = process.env.MONGODB_URI; // Pegará do .env

if (!MONGODB_URI) {
    console.error("Erro: A variável de ambiente MONGODB_URI não está definida no arquivo .env");
    process.exit(1); // Encerra a aplicação se a URI do DB não estiver configurada
}

mongoose.connect(MONGODB_URI)
    .then(() => console.log('MongoDB conectado com sucesso!'))
    .catch(err => console.error('Erro de conexão com MongoDB:', err));

// --------------------
// CARREGA OS MODELOS DO MONGOOSE
// (Assumimos que os arquivos dos modelos estão na pasta 'models/')
// --------------------
require('./models/Veiculo');
require('./models/Manutencao');
require('./models/Servico');
require('./models/Problema');
require('./models/User'); // <<-- Certifique-se de que este arquivo existe e está correto


// --------------------
// CARREGA AS ROTAS DA API
// (Assumimos que os arquivos de rotas estão na pasta 'routes/')
// --------------------
const dicasRoutes = require('./routes/dicas');
const climaRoutes = require('./routes/clima');
const garagemRoutes = require('./routes/garagem');
const veiculosRoutes = require('./routes/veiculo');
const authRoutes = require('./routes/auth'); // <<-- IMPORTANTE
const viagensRoutes = require('./routes/viagens');

app.use('/api/dicas', dicasRoutes);
app.use('/clima', climaRoutes);
app.use('/api/garagem', garagemRoutes);
app.use('/api/veiculos', veiculosRoutes);
app.use('/api/auth', authRoutes); // <<-- ESTA É A LINHA CRÍTICA PARA AUTENTICAÇÃO
app.use('/api/viagens-populares', viagensRoutes);

// Serve arquivos estáticos (HTML, CSS, JavaScript do frontend)
// Assumimos que os arquivos HTML (index.html, carro.html, etc.) e as pastas 'css/', 'java/', 'imagens/'
// estão na mesma pasta onde o server.js está sendo executado.
app.use(express.static(__dirname));

// Rota padrão para servir o login.html quando acessar a raiz do servidor
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html')); // Agora aponta para login.html
});

// --------------------
// INICIALIZA O SERVIDOR
// --------------------
const PORT = process.env.PORT || 3000; // Usa a porta do .env ou 3000
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});