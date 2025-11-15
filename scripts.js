
const API_URL = 'https://crudcrud.com/api/68d0fd027fe2400a8bfaa34c958441d7/clientes'; 


const clientForm = document.getElementById('clientForm');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const clientList = document.getElementById('clientList'); 
const messageElement = document.getElementById('message');


function displayMessage(text, isError = false) {
    messageElement.textContent = text;
    messageElement.style.color = isError ? 'red' : 'green';
    setTimeout(() => {
        messageElement.textContent = '';
    }, 3000);
}


function renderizarCliente(client) {
    const listItem = document.createElement('li');
    const clientId = client._id; 
    listItem.innerHTML = `
        <span>Nome: ${client.nome} <br> E-mail: ${client.email}</span>
        <button class="delete-btn" data-id="${clientId}">Excluir</button>
    `;
    
    const deleteButton = listItem.querySelector('.delete-btn');
    deleteButton.addEventListener('click', () => {
        if (confirm(`Deseja realmente excluir ${client.nome}?`)) {
            deleteClient(clientId);
        }
    });

    clientList.appendChild(listItem);
}

async function fetchAndRenderClients() {
    clientList.innerHTML = '<li>Carregando clientes...</li>';
    try {
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error(`Erro HTTP! Status: ${response.status}. Verifique o endpoint.`);
        }
        
        const clients = await response.json();
        
        clientList.innerHTML = ''; 
        
        if (clients.length === 0) {
            clientList.innerHTML = '<li>Nenhum cliente cadastrado ainda.</li>';
            return;
        }
        clients.forEach(client => {
            renderizarCliente(client);
        });

    } catch (error) {
        console.error('Erro ao buscar clientes:', error);
        displayMessage('Erro ao carregar a lista: ' + error.message, true);
        clientList.innerHTML = '<li>Erro ao carregar dados. (Verifique o console e o Endpoint)</li>';
    }
}

async function createClient(clientData) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(clientData)
        });

        if (!response.ok) {
            throw new Error(`Erro HTTP no POST! Status: ${response.status}`);
        }

        const newClient = await response.json();
        
        displayMessage('Cliente cadastrado com sucesso!');
        
        if (clientList.children.length === 1 && clientList.children[0].textContent.includes('Nenhum')) {
             clientList.innerHTML = '';
        }
        

        renderizarCliente(newClient); 

    } catch (error) {
        console.error('Erro ao cadastrar cliente:', error);
        displayMessage('Erro ao cadastrar. Verifique o console e o Endpoint.', true);
    }
}


async function deleteClient(clientId) {
    try {
        const deleteUrl = `${API_URL}/${clientId}`; 
        
        const response = await fetch(deleteUrl, {
            method: 'DELETE'
        });

        if (response.ok || response.status === 204) {
            displayMessage('Cliente excluído com sucesso!');
           
            fetchAndRenderClients(); 
        } else {
            throw new Error(`Erro HTTP no DELETE! Status: ${response.status}`);
        }
    } catch (error) {
        console.error('Erro ao excluir cliente:', error);
        displayMessage('Erro ao excluir cliente.', true);
    }
}

clientForm.addEventListener('submit', (event) => {
    event.preventDefault(); 

    const clientData = {
        nome: nameInput.value,
        email: emailInput.value
    };

    if (clientData.nome && clientData.email) {
        createClient(clientData);
        clientForm.reset(); 
    } else {
        displayMessage('Por favor, preencha todos os campos.', true);
    }
});

document.addEventListener('DOMContentLoaded', fetchAndRenderClients);