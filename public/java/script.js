// --- START OF FILE script.js ---

// A constante BASE_API_URL agora vem de java/config.js
// Ela precisa ser definida no arquivo config.js e incluída antes deste script no HTML.

async function fetchAndDisplayVehicles() {
    console.log("[API] Buscando veículos do banco de dados...");
    const listContainer = document.getElementById('db-vehicle-list');
    if (!listContainer) return;

    try {
        const response = await fetch(`${BASE_API_URL}/api/veiculos`); // ALTERADO AQUI
        if (!response.ok) {
            throw new Error(`Erro de rede: ${response.statusText}`);
        }
        const vehicles = await response.json();

        listContainer.innerHTML = ''; // Limpa a lista atual

        if (vehicles.length === 0) {
            listContainer.innerHTML = '<p>Nenhum veículo registrado no banco de dados ainda.</p>';
            return;
        }

        vehicles.forEach(vehicle => {
            const card = document.createElement('div');
            card.className = 'db-vehicle-card';
            // **ALTERAÇÃO AQUI: Adicionados botões de Editar, Excluir e Manutenções**
            card.innerHTML = `
                <h4>${vehicle.marca} ${vehicle.modelo} (${vehicle.ano})</h4>
                <p><strong>Placa:</strong> ${vehicle.placa}</p>
                <p><strong>Cor:</strong> ${vehicle.cor || 'Não especificada'}</p>
                <p><small>ID: ${vehicle._id}</small></p>
                <div class="db-vehicle-actions">
                    <button class="btn-maintenance" data-id="${vehicle._id}">Manutenções</button>
                    <button class="btn-edit" data-id="${vehicle._id}">Editar</button>
                    <button class="btn-delete" data-id="${vehicle._id}">Excluir</button>
                </div>
            `;
            listContainer.appendChild(card);
        });
        console.log("[API] Veículos exibidos com sucesso.");

    } catch (error) {
        console.error("Erro CRÍTICO ao buscar veículos da API:", error);
        listContainer.innerHTML = '<p class="error-message">Falha ao carregar veículos. Verifique se o servidor está online.</p>';
    }
}

// =============================================================================
// === NOVAS FUNÇÕES PARA GERENCIAR MANUTENÇÕES (FRONTEND) ======================
// =============================================================================

/**
 * Faz um fetch GET para carregar e exibir os registros de manutenção de um veículo.
 * @param {string} veiculoId O ID do veículo.
 */
async function carregarManutencoes(veiculoId) {
    const maintenanceList = document.getElementById('lista-manutencoes');
    maintenanceList.innerHTML = '<li>Carregando histórico...</li>';

    try {
        const response = await fetch(`${BASE_API_URL}/api/veiculos/${veiculoId}/manutencoes`); // ALTERADO AQUI
        if (!response.ok) {
            throw new Error('Falha ao buscar o histórico de manutenções.');
        }
        const manutenoces = await response.json();

        maintenanceList.innerHTML = ''; // Limpa a lista
        if (manutenoces.length === 0) {
            maintenanceList.innerHTML = '<li>Nenhum registro de manutenção encontrado.</li>';
            return;
        }

        manutenoces.forEach(m => {
            const li = document.createElement('li');
            const dataFormatada = new Date(m.data).toLocaleDateString('pt-BR');
            // Verifica se m.custo existe e é um número antes de formatar
            const custoFormatado = (typeof m.custo === 'number' && !isNaN(m.custo)) 
                                    ? m.custo.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
                                    : 'N/A'; // Ou outro valor padrão

            li.innerHTML = `
                <strong>${m.descricaoServico}</strong>
                <span>Data: ${dataFormatada}</span>
                <span>Custo: ${custoFormatado}</span>
                ${m.quilometragem ? `<span>KM: ${m.quilometragem}</span>` : ''}
            `;
            maintenanceList.appendChild(li);
        });

    } catch (error) {
        console.error("Erro ao carregar manutenções:", error);
        maintenanceList.innerHTML = `<li class="error-message">${error.message}</li>`;
    }
}

/**
 * Exibe a seção de detalhes e carrega as manutenções de um veículo específico.
 * @param {string} veiculoId O ID do veículo selecionado.
 */
async function showMaintenanceForVehicle(veiculoId) {
    const container = document.getElementById('maintenance-details-container');
    const title = document.getElementById('maintenance-vehicle-title');
    const hiddenInput = document.getElementById('maintenance-veiculo-id');

    try {
        // Busca os dados do veículo para exibir o nome no título
        const response = await fetch(`${BASE_API_URL}/api/veiculos/${veiculoId}`); // ALTERADO AQUI
        if (!response.ok) throw new Error('Não foi possível encontrar o veículo selecionado.');
        const vehicle = await response.json();

        title.textContent = `Manutenções para ${vehicle.marca} ${vehicle.modelo} (${vehicle.placa})`;
        hiddenInput.value = veiculoId; // Armazena o ID no formulário
        container.style.display = 'block'; // Mostra a seção
        container.scrollIntoView({ behavior: 'smooth' });

        await carregarManutencoes(veiculoId); // Carrega o histórico

    } catch (error) {
        console.error("Erro ao exibir detalhes do veículo:", error);
        alert(error.message);
    }
}


/**
 * Busca e exibe os serviços oferecidos pela garagem.
 */
async function carregarServicosOferecidos() {
    console.log("[Serviços] Tentando carregar serviços oferecidos...");
    const listaServicosDiv = document.getElementById('lista-servicos');
    if (!listaServicosDiv) {
        console.error("[Serviços] Elemento 'lista-servicos' não encontrado no HTML.");
        return;
    }

    try {
        const response = await fetch(`${BASE_API_URL}/api/garagem/servicos-oferecidos`); // ALTERADO AQUI
        if (!response.ok) {
            throw new Error(`Erro na API de serviços: ${response.statusText} (Status: ${response.status})`);
        }
        const servicos = await response.json();

        listaServicosDiv.innerHTML = '';

        if (servicos.length === 0) {
            listaServicosDiv.innerHTML = '<p>Nenhum serviço oferecido foi encontrado no banco de dados.</p>';
            return;
        }

        servicos.forEach(servico => {
            const card = document.createElement('div');
            card.className = 'servico-card';
            card.innerHTML = `
                <h3>${servico.nome}</h3>
                <p>${servico.descricao}</p>
            `;
            listaServicosDiv.appendChild(card);
        });
        console.log("[Serviços] Serviços carregados e exibidos com sucesso.");

    } catch (error) {
        console.error("Erro CRÍTICO ao carregar serviços:", error);
        listaServicosDiv.innerHTML = '<p class="error-message">Não foi possível carregar os serviços. Verifique a conexão com o servidor.</p>';
    }
}
/**
 * Busca e exibe destinos de viagem populares da API do nosso servidor.
 */
async function carregarViagensPopulares() {
    console.log("[Viagens] Tentando carregar destinos populares...");
    const listaViagensDiv = document.getElementById('lista-viagens');
    if (!listaViagensDiv) {
        console.error("[Viagens] Elemento 'lista-viagens' não encontrado no HTML.");
        return;
    }

    try {
        const response = await fetch(`${BASE_API_URL}/api/viagens-populares`); // ALTERADO AQUI
        if (!response.ok) {
            throw new Error(`Erro na API de viagens: ${response.statusText}`);
        }
        const viagens = await response.json();

        listaViagensDiv.innerHTML = '';

        if (viagens.length === 0) {
            listaViagensDiv.innerHTML = '<p>Nenhum destino popular encontrado no momento.</p>';
            return;
        }

        viagens.forEach(viagem => {
            const card = document.createElement('div');
            card.className = 'viagem-card';
            card.innerHTML = `
                <img src="${viagem.imagem_url}" alt="Foto de ${viagem.destino}">
                <h3>${viagem.destino}</h3>
                <p class="pais">${viagem.pais}</p>
                <p>${viagem.descricao}</p>
            `;
            listaViagensDiv.appendChild(card);
        });
        console.log("[Viagens] Destinos carregados e exibidos com sucesso.");

    } catch (error) {
        console.error("Erro ao carregar viagens populares:", error);
        listaViagensDiv.innerHTML = '<p class="error-message">Não foi possível carregar os destinos. Verifique a conexão com o servidor.</p>';
    }
}


// =============================================================================
// === INICIALIZAÇÃO ===========================================================
// =============================================================================

// Cria a instância da Garagem (o construtor já chama carregarGaragem para o simulador)
const garagem = new Garagem();

document.addEventListener('DOMContentLoaded', () => {
    console.log('[script.js] DOMContentLoaded. Aplicação iniciada.');

    // ... (restante da lógica de eventos, fetch de DB, etc.)

    // --- Lógica de inicialização do simulador local (ATUALIZADA) ---
    // Garante que os veículos do simulador local existam na garagem.
    // Isso cobre casos onde o localStorage está vazio ou não contém todos os veículos padrão.

    // Verifica se cada veículo padrão existe e o cria se não existir.
    // **Importante:** Os argumentos para _criarOuAtualizarVeiculo são os valores padrão que serão usados
    // SE o veículo não estiver salvo no localStorage. Se já estiver salvo, os valores do localStorage prevalecem.
    if (!garagem.veiculos['meuCarro']) {
        garagem._criarOuAtualizarVeiculo('meuCarro', Carro, "Civic", "Branco");
    }
    if (!garagem.veiculos['carroEsportivo']) {
        garagem._criarOuAtualizarVeiculo('carroEsportivo', CarroEsportivo, "Pagani", "Rosa");
    }
    if (!garagem.veiculos['caminhao']) {
        garagem._criarOuAtualizarVeiculo('caminhao', Caminhao, "Actros", "Cinza", [5000]); // Capacidade padrão
    }
    if (!garagem.veiculos['moto']) {
        garagem._criarOuAtualizarVeiculo('moto', Moto, "Ninja", "Preta/Rosa");
    }

    // Após garantir que todos os veículos padrão existam, atualiza a UI completa
    garagem.atualizarUICompleta();
    garagem.verificarAgendamentosProximos();
});
// --- LÓGICA PARA UPDATE, DELETE E VISUALIZAÇÃO DE MANUTENÇÕES ---
const vehicleListContainer = document.getElementById('db-vehicle-list');
if (vehicleListContainer) {
    vehicleListContainer.addEventListener('click', async (event) => {
        const target = event.target;

        // --- Lógica de EXCLUSÃO ---
        if (target.classList.contains('btn-delete')) {
            const vehicleId = target.dataset.id;
            if (confirm(`Tem certeza que deseja excluir o veículo com ID: ${vehicleId}?`)) {
                try {
                    const response = await fetch(`${BASE_API_URL}/api/veiculos/${vehicleId}`, { // ALTERADO AQUI
                        method: 'DELETE'
                    });

                    if (response.ok) {
                        alert('Veículo excluído com sucesso!');
                        document.getElementById('maintenance-details-container').style.display = 'none'; // Esconde detalhes se o carro for excluído
                        await fetchAndDisplayVehicles(); // Atualiza a lista
                    } else {
                        const errorData = await response.json();
                        throw new Error(errorData.error || 'Falha ao excluir o veículo.');
                    }
                } catch (error) {
                    console.error("Erro ao excluir veículo:", error);
                    alert(`Erro: ${error.message}`);
                }
            }
        }

        // --- Lógica de EDIÇÃO (abrir modal) ---
        if (target.classList.contains('btn-edit')) {
            const vehicleId = target.dataset.id;
            const modal = document.getElementById('editVehicleModal');
            const errorDiv = document.getElementById('edit-form-error');
            errorDiv.textContent = ''; // Limpa erros antigos

            try {
                const response = await fetch(`${BASE_API_URL}/api/veiculos/${vehicleId}`); // ALTERADO AQUI
                if (!response.ok) throw new Error('Não foi possível carregar os dados do veículo para edição.');

                const vehicle = await response.json();

                document.getElementById('edit-db-id').value = vehicle._id;
                document.getElementById('edit-db-placa').value = vehicle.placa;
                document.getElementById('edit-db-marca').value = vehicle.marca;
                document.getElementById('edit-db-modelo').value = vehicle.modelo;
                document.getElementById('edit-db-ano').value = vehicle.ano;
                document.getElementById('edit-db-cor').value = vehicle.cor;

                modal.style.display = 'block';

            } catch (error) {
                console.error("Erro ao preparar edição:", error);
                alert(`Erro: ${error.message}`);
            }
        }

        // --- Lógica para MOSTRAR MANUTENÇÕES ---
        if (target.classList.contains('btn-maintenance')) {
            const vehicleId = target.dataset.id;
            await showMaintenanceForVehicle(vehicleId);
        }
    });
}

// --- LÓGICA: Manipulação do Modal de Edição ---
const editModal = document.getElementById('editVehicleModal');
const editForm = document.getElementById('form-edit-db-vehicle');
const closeEditModalBtn = document.getElementById('closeEditModal');

if (closeEditModalBtn) {
    closeEditModalBtn.onclick = () => editModal.style.display = "none";
}
window.addEventListener('click', (event) => {
    if (event.target == editModal) {
        editModal.style.display = "none";
    }
});

if (editForm) {
    editForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const errorDiv = document.getElementById('edit-form-error');
        errorDiv.textContent = '';

        const vehicleId = document.getElementById('edit-db-id').value;
        const updatedData = {
            marca: document.getElementById('edit-db-marca').value,
            modelo: document.getElementById('edit-db-modelo').value,
            ano: parseInt(document.getElementById('edit-db-ano').value, 10), // Garante que é número
            cor: document.getElementById('edit-db-cor').value,
        };

        try {
            const response = await fetch(`${BASE_API_URL}/api/veiculos/${vehicleId}`, { // ALTERADO AQUI
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updatedData)
            });

            if (response.ok) {
                alert('Veículo atualizado com sucesso!');
                editModal.style.display = 'none';
                await fetchAndDisplayVehicles(); // Atualiza a lista
                // Se a seção de manutenção estiver aberta para este veículo, atualiza-a
                const maintenanceVehicleId = document.getElementById('maintenance-veiculo-id').value;
                if (maintenanceVehicleId === vehicleId) {
                    await showMaintenanceForVehicle(vehicleId);
                }
            } else {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Falha ao atualizar o veículo.');
            }
        } catch (error) {
            console.error("Erro ao salvar alterações:", error);
            errorDiv.textContent = `Erro: ${error.message}`;
        }
    });
}

// --- NOVA LÓGICA: Formulário de Adicionar Manutenção ---
const maintenanceForm = document.getElementById('form-add-manutencao');
const maintenanceMessageDiv = document.getElementById('maintenance-form-message');

if (maintenanceForm) {
    maintenanceForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        maintenanceMessageDiv.textContent = '';
        maintenanceMessageDiv.className = 'form-message'; // Reseta classe

        const veiculoId = document.getElementById('maintenance-veiculo-id').value;
        if (!veiculoId) {
            alert('Nenhum veículo selecionado!');
            return;
        }

        const dadosFormulario = {
            descricaoServico: document.getElementById('maintenance-descricao').value.trim(),
            custo: parseFloat(document.getElementById('maintenance-custo').value),
            quilometragem: document.getElementById('maintenance-km').value ? parseInt(document.getElementById('maintenance-km').value, 10) : undefined,
            data: new Date().toISOString() // Adiciona a data atual, se não houver um campo de data no formulário
        };

        // Validação básica frontend para manutenção
        if (!dadosFormulario.descricaoServico || isNaN(dadosFormulario.custo) || dadosFormulario.custo < 0) {
            maintenanceMessageDiv.textContent = 'Por favor, preencha a descrição do serviço e um custo válido (>= 0).';
            maintenanceMessageDiv.classList.add('error-message');
            return;
        }

        try {
            const response = await fetch(`${BASE_API_URL}/api/veiculos/${veiculoId}/manutencoes`, { // ALTERADO AQUI
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dadosFormulario),
            });

            if (response.ok) {
                maintenanceMessageDiv.textContent = 'Manutenção adicionada com sucesso!';
                maintenanceMessageDiv.classList.add('success');
                maintenanceForm.reset(); // Limpa o formulário
                await carregarManutencoes(veiculoId); // Atualiza a lista
            } else {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Falha ao salvar a manutenção.');
            }
        } catch (error) {
            console.error('Erro ao adicionar manutenção:', error);
            maintenanceMessageDiv.textContent = error.message;
            maintenanceMessageDiv.classList.add('error-message');
        }
    });
}

// --- LÓGICA: Formulário de Adicionar Novo Veículo (para o Banco de Dados) ---
const formAddDbVehicle = document.getElementById('form-add-db-vehicle');
const dbFormErrorDiv = document.getElementById('db-form-error');

if (formAddDbVehicle) {
    formAddDbVehicle.addEventListener('submit', async (event) => {
        event.preventDefault(); // Impede o recarregamento da página
        dbFormErrorDiv.textContent = ''; // Limpa mensagens de erro anteriores
        dbFormErrorDiv.className = 'form-error-message'; // Reseta a classe para padrão

        // Coleta os dados do formulário
        const placa = document.getElementById('db-placa').value.trim();
        const marca = document.getElementById('db-marca').value.trim();
        const modelo = document.getElementById('db-modelo').value.trim();
        const ano = parseInt(document.getElementById('db-ano').value, 10); // Converte para número
        const cor = document.getElementById('db-cor').value.trim();

        // Validação básica do frontend (pode ser mais robusta, mas o backend também valida)
        if (!placa || !marca || !modelo || !ano) {
            dbFormErrorDiv.textContent = 'Por favor, preencha todos os campos obrigatórios (Placa, Marca, Modelo, Ano).';
            dbFormErrorDiv.classList.add('error');
            return;
        }
        if (isNaN(ano) || ano < 1900 || ano > new Date().getFullYear() + 1) {
            dbFormErrorDiv.textContent = 'Por favor, insira um ano válido (entre 1900 e o próximo ano).';
            dbFormErrorDiv.classList.add('error');
            return;
        }

        const newVehicleData = {
            placa,
            marca,
            modelo,
            ano,
            cor: cor || undefined // Envia cor vazia como undefined para não salvar string vazia no DB
        };

        try {
            console.log("[API] Enviando novo veículo para o DB:", newVehicleData);
            const response = await fetch(`${BASE_API_URL}/api/veiculos`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newVehicleData),
            });

            const result = await response.json(); // Tenta ler a resposta JSON

            if (response.ok) {
                alert('Veículo adicionado ao banco de dados com sucesso!');
                formAddDbVehicle.reset(); // Limpa o formulário
                await fetchAndDisplayVehicles(); // Recarrega a lista de veículos do DB
                dbFormErrorDiv.textContent = ''; // Limpa qualquer mensagem de erro que possa ter ficado
            } else {
                // Se a resposta não for OK, exibe o erro retornado pela API
                const errorMessage = result.error || result.message || 'Falha ao adicionar veículo.';
                dbFormErrorDiv.textContent = `Erro: ${errorMessage}`;
                dbFormErrorDiv.classList.add('error');
                console.error("[API] Erro ao adicionar veículo:", result);
            }
        } catch (error) {
            console.error("[API] Erro na requisição para adicionar veículo:", error);
            dbFormErrorDiv.textContent = `Erro de conexão: ${error.message}. Verifique o servidor.`;
            dbFormErrorDiv.classList.add('error');
        }
    });
}


// --- CARREGA DADOS DAS APIS ---
fetchAndDisplayVehicles();
carregarViagensPopulares();
//carregarServicosOferecidos(); // Você pode descomentar esta linha se tiver um elemento para exibir os serviços

// --- LÓGICA DO CLIMA ---
const cityInput = document.getElementById('cityInput');
const searchWeatherBtn = document.getElementById('searchWeatherBtn');
const weatherInfoDiv = document.getElementById('weather-info');

// Adiciona verificações para garantir que os elementos existem antes de adicionar eventListeners
if (searchWeatherBtn && cityInput && weatherInfoDiv) {
    searchWeatherBtn.addEventListener('click', () => {
        const cidade = cityInput.value.trim();
        if (cidade) {
            weatherInfoDiv.innerHTML = `⏳ Carregando clima para ${cidade}...`;
            garagem.carregarEExibirClima(cidade);
            const forecastInfoDiv = document.getElementById('forecast-info');
            if (forecastInfoDiv) forecastInfoDiv.innerHTML = `Selecione o número de dias para ver a previsão para ${cidade}.`;
        } else {
            alert("Por favor, digite o nome de uma cidade.");
        }
    });
    cityInput.addEventListener('keypress', (event) => { if (event.key === 'Enter') searchWeatherBtn.click(); });
    garagem.carregarEExibirClima(cityInput.value.trim());
} else {
    // console.warn("Elementos do clima (cityInput, searchWeatherBtn, weatherInfoDiv) não encontrados.");
}


// --- LÓGICA DA PREVISÃO ---
const forecastBtns = document.querySelectorAll('.forecast-days-btn');
const forecastInfoDiv = document.getElementById('forecast-info');
if (forecastBtns.length > 0 && cityInput && forecastInfoDiv) {
    forecastBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const cidade = cityInput.value.trim();
            const numDias = parseInt(btn.getAttribute('data-days'), 10);
            if (cidade && numDias) {
                forecastInfoDiv.innerHTML = `⏳ Carregando previsão de ${numDias} dia(s) para ${cidade}...`;
                garagem.carregarEExibirPrevisao(cidade, numDias);
            } else if (!cidade) {
                alert("Por favor, digite o nome de uma cidade.");
                cityInput.focus();
            }
        });
    });
    setTimeout(() => {
        const cidadeInicial = cityInput.value.trim();
        if (cidadeInicial) {
            forecastInfoDiv.innerHTML = `⏳ Carregando previsão de 3 dia(s) para ${cidadeInicial}...`;
            garagem.carregarEExibirPrevisao(cidadeInicial, 3);
        }
    }, 1000);
} else {
    // console.warn("Elementos da previsão (forecastBtns, cityInput, forecastInfoDiv) não encontrados.");
}

// --- LÓGICA PARA DICAS DA COMUNIDADE ---
const buscarDicaBtn = document.getElementById('buscarDicaBtn');
const dicaModeloInput = document.getElementById('dicaModeloInput');
const dicaModal = document.getElementById('dicaModal');
const closeDicaModal = document.getElementById('closeDicaModal');
const dicaForm = document.getElementById('dicaForm');

// Adiciona verificações para garantir que os elementos existem
if (buscarDicaBtn && dicaModeloInput && dicaModal && closeDicaModal && dicaForm) {
    const abrirModalDica = (modo, dados) => {
        document.getElementById('dicaModalTitle').textContent = modo === 'edit' ? `Editar Dica para ${dados.modelo}` : `Adicionar Dica para ${dados.modelo}`;
        document.getElementById('dicaFormModo').value = modo;
        document.getElementById('dicaFormModelo').value = dados.modelo;
        document.getElementById('dicaFormTexto').value = modo === 'edit' ? dados.dica : '';
        document.getElementById('dicaFormAutor').value = modo === 'edit' ? dados.autor : '';
        dicaModal.style.display = 'block';
    };

    const fecharModalDica = () => { dicaModal.style.display = 'none'; dicaForm.reset(); };

    buscarDicaBtn.addEventListener('click', async () => {
        const modelo = dicaModeloInput.value.trim();
        if (!modelo) {
            alert("Por favor, digite o modelo do veículo para buscar a dica.");
            dicaModeloInput.focus();
            return;
        }
        try {
            const response = await fetch(`${BASE_API_URL}/api/dicas/${encodeURIComponent(modelo)}`); // ALTERADO AQUI
            if (response.ok) {
                abrirModalDica('edit', await response.json());
            } else if (response.status === 404) {
                if (confirm(`Nenhuma dica encontrada para "${modelo}". Deseja adicionar uma?`)) {
                    abrirModalDica('add', { modelo: modelo });
                }
            } else { throw new Error(`Erro do servidor: ${response.statusText}`); }
        } catch (error) {
            console.error("Erro ao buscar dica:", error);
            alert(`Erro ao buscar dica: ${error.message || "Erro desconhecido"}`);
        }
    });

    dicaForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const modo = document.getElementById('dicaFormModo').value;
        const modelo = document.getElementById('dicaFormModelo').value;
        const url = `${BASE_API_URL}/api/dicas${modo === 'edit' ? '/' + encodeURIComponent(modelo) : ''}`; // ALTERADO AQUI
        const method = modo === 'edit' ? 'PUT' : 'POST';

        const dicaTexto = document.getElementById('dicaFormTexto').value.trim();
        if (!dicaTexto) {
            alert("A dica de manutenção é obrigatória.");
            return;
        }

        try {
            const response = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    modelo: modelo,
                    dica: dicaTexto,
                    autor: document.getElementById('dicaFormAutor').value.trim()
                }),
            });
            const result = await response.json();
            if (response.ok) {
                alert(`Dica ${modo === 'edit' ? 'atualizada' : 'adicionada'} com sucesso!`);
                fecharModalDica();
            } else { throw new Error(result.message || "Ocorreu um erro no servidor."); }
        } catch (error) {
            alert(`Erro ao salvar: ${error.message}`);
            console.error("Erro ao salvar dica:", error);
        }
    });

    closeDicaModal.addEventListener('click', fecharModalDica);
    window.addEventListener('click', (event) => { if (event.target === dicaModal) fecharModalDica(); });

} else {
    // console.warn("Elementos do sistema de dicas (buscarDicaBtn, dicaModeloInput, etc.) não encontrados.");
}


// --- Lógica de inicialização do simulador local (ATUALIZADA) ---
// Garante que os veículos do simulador local existam na garagem.
// Isso cobre casos onde o localStorage está vazio ou não contém todos os veículos padrão.
// Remover o bloco "if (Object.keys(garagem.veiculos).length === 0)" e substituir por checks individuais.

// Verifica se cada veículo padrão existe e o cria se não existir.
if (!garagem.veiculos['meuCarro']) {
    garagem._criarOuAtualizarVeiculo('meuCarro', Carro, "Civic", "Branco");
}
if (!garagem.veiculos['carroEsportivo']) {
    garagem._criarOuAtualizarVeiculo('carroEsportivo', CarroEsportivo, "Pagani", "Rosa");
}
if (!garagem.veiculos['caminhao']) {
    garagem._criarOuAtualizarVeiculo('caminhao', Caminhao, "Actros", "Cinza", [5000]);
}
if (!garagem.veiculos['moto']) {
    garagem._criarOuAtualizarVeiculo('moto', Moto, "Ninja", "Preta/Rosa");
}

// Após garantir que todos os veículos padrão existam, atualiza a UI
garagem.atualizarUICompleta();
garagem.verificarAgendamentosProximos();

// --- END OF FILE script.js ---