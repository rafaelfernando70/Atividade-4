// Elementos do DOM
const cepInput = document.getElementById('cep');
const searchBtn = document.getElementById('searchBtn');
const resultArea = document.getElementById('resultArea');

// Função para formatar o CEP enquanto digita
function formatarCEP(input) {
    let cep = input.value.replace(/\D/g, '');
    
    if (cep.length > 5) {
        cep = cep.substring(0, 5) + '-' + cep.substring(5, 8);
    }
    
    input.value = cep;
}

// Função para validar CEP
function validarCEP(cep) {
    const cepLimpo = cep.replace(/\D/g, '');
    return cepLimpo.length === 8;
}

// Função para limpar o CEP (remover formatação)
function limparCEP(cep) {
    return cep.replace(/\D/g, '');
}

// Função para mostrar loading
function mostrarLoading() {
    resultArea.innerHTML = '<div class="loading">Buscando endereço</div>';
    searchBtn.disabled = true;
}

// Função para mostrar erro
function mostrarErro(mensagem) {
    resultArea.innerHTML = `<div class="error-message">❌ ${mensagem}</div>`;
    searchBtn.disabled = false;
}

// Função para mostrar resultado
function mostrarResultado(dados) {
    if (dados.erro) {
        mostrarErro('CEP não encontrado!');
        return;
    }

    const resultadoHTML = `
        <div class="result-card">
            <div class="result-header">
                <span class="info-icon">📍</span>
                <h2>Endereço Encontrado</h2>
            </div>
            <div class="info-grid">
                <div class="info-item">
                    <span class="info-label">CEP:</span>
                    <span class="info-value cep-highlight">${dados.cep}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Logradouro:</span>
                    <span class="info-value">${dados.logradouro || 'Não informado'}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Bairro:</span>
                    <span class="info-value">${dados.bairro || 'Não informado'}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Cidade:</span>
                    <span class="info-value">${dados.localidade || 'Não informado'}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Estado:</span>
                    <span class="info-value">${dados.uf || 'Não informado'}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Complemento:</span>
                    <span class="info-value">${dados.complemento || 'Não informado'}</span>
                </div>
            </div>
        </div>
    `;
    
    resultArea.innerHTML = resultadoHTML;
    searchBtn.disabled = false;
}

// Função principal para buscar CEP
async function buscarCEP() {
    const cep = cepInput.value.trim();
    
    // Validações
    if (!cep) {
        mostrarErro('Por favor, digite um CEP!');
        return;
    }

    if (!validarCEP(cep)) {
        mostrarErro('CEP inválido! Digite um CEP com 8 números.');
        return;
    }

    const cepLimpo = limparCEP(cep);
    
    try {
        mostrarLoading();
        
        // Fazendo requisição para a API ViaCEP
        const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
        
        if (!response.ok) {
            throw new Error('Erro na requisição');
        }
        
        const dados = await response.json();
        
        // Pequeno delay para mostrar o loading (opcional)
        setTimeout(() => {
            mostrarResultado(dados);
        }, 500);
        
    } catch (error) {
        mostrarErro('Erro ao buscar CEP. Tente novamente!');
        console.error('Erro:', error);
    }
}

// Event Listeners
cepInput.addEventListener('input', function() {
    formatarCEP(this);
    
    // Esconder resultado anterior enquanto digita
    if (resultArea.querySelector('.result-card')) {
        resultArea.innerHTML = '<div class="initial-message">👆 Digite um CEP e clique em buscar</div>';
    }
});

// Buscar ao pressionar Enter
cepInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        buscarCEP();
    }
});

searchBtn.addEventListener('click', buscarCEP);

// Limpar campo ao focar
cepInput.addEventListener('focus', function() {
    this.select();
});

// Validar colagem de CEP
cepInput.addEventListener('paste', function(e) {
    e.preventDefault();
    const text = (e.clipboardData || window.clipboardData).getData('text');
    const cepLimpo = text.replace(/\D/g, '');
    if (cepLimpo.length <= 8) {
        this.value = cepLimpo;
        formatarCEP(this);
    }
});

// Exemplo de CEP para teste (opcional)
console.log('Para testar, use: 01001000 (São Paulo)');