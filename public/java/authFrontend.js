// java/authFrontend.js
// Certifique-se de que BASE_API_URL esteja definida em java/config.js

document.addEventListener('DOMContentLoaded', () => {
    // Apenas carrega a lógica de formulário se estiver na página de login
    if (document.getElementById('loginForm') || document.getElementById('registerForm')) {
        setupAuthForms();
    } else {
        // Para todas as outras páginas, verifica se o usuário está logado
        checkAuthAndRedirect();
    }
});

function setupAuthForms() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const authMessageDiv = document.getElementById('authMessage');
    const authTitle = document.getElementById('authTitle');
    const showRegisterLink = document.getElementById('showRegister');
    const showLoginLink = document.getElementById('showLogin');
    const loginFormContainer = document.getElementById('loginFormContainer');
    const registerFormContainer = document.getElementById('registerFormContainer');

    // Funções para alternar entre formulários
    if (showRegisterLink) {
        showRegisterLink.addEventListener('click', (e) => {
            e.preventDefault();
            authTitle.textContent = 'Cadastro';
            loginFormContainer.style.display = 'none';
            registerFormContainer.style.display = 'block';
            authMessageDiv.textContent = ''; // Limpa mensagens
        });
    }

    if (showLoginLink) {
        showLoginLink.addEventListener('click', (e) => {
            e.preventDefault();
            authTitle.textContent = 'Login';
            registerFormContainer.style.display = 'none';
            loginFormContainer.style.display = 'block';
            authMessageDiv.textContent = ''; // Limpa mensagens
        });
    }

    // Lógica para o formulário de Cadastro
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            authMessageDiv.textContent = '';
            authMessageDiv.classList.remove('error-message', 'success-message');

            const email = document.getElementById('registerEmail').value;
            const password = document.getElementById('registerPassword').value;

            try {
                const response = await fetch(`${BASE_API_URL}/api/auth/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password }),
                });

                const data = await response.json();

                if (response.ok) {
                    authMessageDiv.textContent = 'Cadastro realizado com sucesso! Faça login agora.';
                    authMessageDiv.classList.add('success-message');
                    registerForm.reset();
                    // Opcional: Alternar para o formulário de login automaticamente
                    showLoginLink.click();
                } else {
                    authMessageDiv.textContent = data.msg || 'Erro ao cadastrar.';
                    authMessageDiv.classList.add('error-message');
                }
            } catch (error) {
                console.error('Erro de rede/servidor:', error);
                authMessageDiv.textContent = 'Erro de conexão. Verifique o servidor.';
                authMessageDiv.classList.add('error-message');
            }
        });
    }

    // Lógica para o formulário de Login
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            authMessageDiv.textContent = '';
            authMessageDiv.classList.remove('error-message', 'success-message');

            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;

            try {
                const response = await fetch(`${BASE_API_URL}/api/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password }),
                });

                const data = await response.json();

                if (response.ok) {
                    localStorage.setItem('token', data.token); // Salva o token JWT
                    window.location.href = 'index.html'; // Redireciona para a página principal
                } else {
                    authMessageDiv.textContent = data.msg || 'Erro ao fazer login.';
                    authMessageDiv.classList.add('error-message');
                }
            } catch (error) {
                console.error('Erro de rede/servidor:', error);
                authMessageDiv.textContent = 'Erro de conexão. Verifique o servidor.';
                authMessageDiv.classList.add('error-message');
            }
        });
    }
}

// Verifica se o usuário está autenticado e redireciona se não estiver
function checkAuthAndRedirect() {
    const token = localStorage.getItem('token');
    // Se não há token E a página NÃO é a de login, redireciona para o login
    if (!token && window.location.pathname.indexOf('login.html') === -1) {
        window.location.href = 'login.html';
    }
    // Se há token E a página é a de login, redireciona para o index (já logado)
    if (token && window.location.pathname.indexOf('login.html') !== -1) {
        window.location.href = 'index.html';
    }
}

// Função de Logout (será chamada de um botão ou link nas páginas principais)
function logoutUser() {
    localStorage.removeItem('token'); // Remove o token
    alert('Você foi desconectado.');
    window.location.href = 'login.html'; // Redireciona para a página de login
}

// Adiciona um listener para o botão de logout se existir na página
document.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'logoutButton') {
        logoutUser();
    }
});