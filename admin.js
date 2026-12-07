// admin.js

document.addEventListener('DOMContentLoaded', () => {
    // -------------------------------------------------------------
    // 0. Autenticação e Bloqueio por Senha do Painel Master
    // -------------------------------------------------------------
    const masterAuthModal = document.getElementById('masterAuthModal');
    const masterAuthForm = document.getElementById('masterAuthForm');
    const masterPasswordInput = document.getElementById('masterPasswordInput');
    const masterAuthError = document.getElementById('masterAuthError');
    const btnMasterLogout = document.getElementById('btnMasterLogout');
    const changeMasterPasswordForm = document.getElementById('changeMasterPasswordForm');
    const newMasterPassword = document.getElementById('newMasterPassword');

    // Password Visibility Toggle (Olho) (v3.60)
    document.querySelectorAll('.password-toggle-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const wrapper = btn.closest('.password-wrapper');
            if (!wrapper) return;
            const input = wrapper.querySelector('input');
            if (!input) return;
            
            if (input.type === 'password') {
                input.type = 'text';
                btn.textContent = '🔒';
            } else {
                input.type = 'password';
                btn.textContent = '👁️';
            }
        });
    });

    const getMasterPassword = () => {
        const stored = localStorage.getItem('personality_master_password');
        if (stored === 'admin123') {
            localStorage.setItem('personality_master_password', 'admin1202');
            return 'admin1202';
        }
        return stored || 'admin1202';
    };

    const checkMasterAuth = () => {
        const isAuth = sessionStorage.getItem('personality_master_auth') === 'true';
        if (isAuth) {
            if (masterAuthModal) masterAuthModal.style.display = 'none';
        } else {
            if (masterAuthModal) {
                masterAuthModal.style.display = 'flex';
                setTimeout(() => { if (masterPasswordInput) masterPasswordInput.focus(); }, 100);
            }
        }
    };

    if (masterAuthForm) {
        masterAuthForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const inputPass = masterPasswordInput.value.trim();
            const correctPass = getMasterPassword();

            if (inputPass === correctPass) {
                sessionStorage.setItem('personality_master_auth', 'true');
                if (masterAuthError) masterAuthError.style.display = 'none';
                masterAuthForm.reset();
                masterAuthModal.style.display = 'none';
            } else {
                if (masterAuthError) masterAuthError.style.display = 'block';
                masterPasswordInput.classList.add('invalid');
                masterPasswordInput.select();
            }
        });
    }

    if (btnMasterLogout) {
        btnMasterLogout.addEventListener('click', () => {
            if (confirm('Deseja bloquear o Painel Master e encerrar a sessão de administração?')) {
                sessionStorage.removeItem('personality_master_auth');
                checkMasterAuth();
            }
        });
    }

    if (changeMasterPasswordForm) {
        changeMasterPasswordForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const newPass = newMasterPassword.value.trim();
            if (newPass.length < 4) {
                alert('A senha master deve ter pelo menos 4 caracteres.');
                return;
            }
            localStorage.setItem('personality_master_password', newPass);
            alert('Senha do Painel Master atualizada com sucesso! Use a nova senha nas próximas conexões.');
            changeMasterPasswordForm.reset();
        });
    }

    checkMasterAuth();

    // -------------------------------------------------------------
    // 1. Alternância de Seções na Sidebar
    // -------------------------------------------------------------
    const sideButtons = document.querySelectorAll('.side-btn');
    const adminSections = document.querySelectorAll('.admin-section');

    sideButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active de todos os botões e seções
            sideButtons.forEach(b => b.classList.remove('active'));
            adminSections.forEach(s => s.classList.remove('active'));

            // Ativa o botão atual
            btn.classList.add('active');

            // Ativa a seção correspondente
            const sectionId = btn.getAttribute('data-section');
            const targetSection = document.getElementById(`sec-${sectionId}`);
            if (targetSection) {
                targetSection.classList.add('active');
            }

            // Ações específicas ao abrir seção
            if (sectionId === 'leads') {
                loadLeads();
            } else if (sectionId === 'profissionais') {
                loadProfessionals();
            } else if (sectionId === 'premios-config') {
                loadRewardsConfig();
            } else if (sectionId === 'premios-autorizar') {
                loadPremiosAutorizarSection();
            } else if (sectionId === 'premios-relatorio') {
                loadPremiosManager();
            } else if (sectionId === 'lojas') {
                loadStores();
            } else if (sectionId === 'acessos') {
                loadAccessManager();
            } else if (sectionId === 'tecnicos') {
                loadTechniciansManager();
            } else if (sectionId === 'assistencias') {
                loadTickets();
            } else if (sectionId === 'motivos') {
                loadMotivosManager();
            } else if (sectionId === 'downloads') {
                loadAdminDownloadsManager();
            }
        });
    });

    // -------------------------------------------------------------
    // 2. Configurações e Teste de Conexão do Supabase
    // -------------------------------------------------------------
    const configForm = document.getElementById('supabaseConfigForm');
    const sbUrlInput = document.getElementById('sbUrl');
    const sbKeyInput = document.getElementById('sbKey');
    const sbTableInput = document.getElementById('sbTable');
    const sbStoresTableInput = document.getElementById('sbStoresTable');
    const sbProfsTableInput = document.getElementById('sbProfsTable');
    const sbVendedoresTableInput = document.getElementById('sbVendedoresTable');
    const sbPremiosTableInput = document.getElementById('sbPremiosTable');
    const sbPremiosConfigTableInput = document.getElementById('sbPremiosConfigTable');
    const sbOsAutorizadasTableInput = document.getElementById('sbOsAutorizadasTable');
    const makeWebhookUrlInput = document.getElementById('makeWebhookUrl');
    const connStatus = document.getElementById('sbConnectionStatus');

    // Credenciais Padrão do Supabase
    const DEFAULT_SB_URL = 'https://mngwfearwjkpisararbe.supabase.co';
    const DEFAULT_SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1uZ3dmZWFyd2prcGlzYXJhcmJlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA1OTc5MzksImV4cCI6MjA5NjE3MzkzOX0.vk9Ol41NU2RI72-ZZKIcm7hzccYBjzPPptb6rZv_mKs';

    function getSupabaseUrl() {
        const customUrl = localStorage.getItem('personality_sb_url');
        return (customUrl && customUrl.trim()) ? customUrl.trim() : DEFAULT_SB_URL;
    }

    function getSupabaseKey() {
        const customKey = localStorage.getItem('personality_sb_key');
        return (customKey && customKey.trim()) ? customKey.trim() : DEFAULT_SB_KEY;
    }

    // Carrega configurações existentes do localStorage ou valores padrão
    if (sbUrlInput) sbUrlInput.value = localStorage.getItem('personality_sb_url') || DEFAULT_SB_URL;
    if (sbKeyInput) sbKeyInput.value = localStorage.getItem('personality_sb_key') || DEFAULT_SB_KEY;
    if (sbTableInput) sbTableInput.value = localStorage.getItem('personality_sb_table') || 'leads_personality';
    if (sbStoresTableInput) sbStoresTableInput.value = localStorage.getItem('personality_sb_stores_table') || 'lojas_licenciadas';
    if (sbProfsTableInput) sbProfsTableInput.value = localStorage.getItem('personality_sb_profs_table') || 'profissionais_personality';
    if (sbVendedoresTableInput) sbVendedoresTableInput.value = localStorage.getItem('personality_sb_vendedores_table') || 'vendedores_personality';
    if (sbPremiosTableInput) sbPremiosTableInput.value = localStorage.getItem('personality_sb_premios_table') || 'premios_lancados_personality';
    if (sbPremiosConfigTableInput) sbPremiosConfigTableInput.value = localStorage.getItem('personality_sb_premios_config_table') || 'premios_config_personality';
    if (sbOsAutorizadasTableInput) sbOsAutorizadasTableInput.value = localStorage.getItem('personality_sb_os_autorizadas_table') || 'os_autorizadas_personality';
    if (makeWebhookUrlInput) makeWebhookUrlInput.value = localStorage.getItem('personality_make_webhook') || '';

    // Testa a conexão ao carregar a página se houver dados salvos
    if (sbUrlInput && sbUrlInput.value && sbKeyInput && sbKeyInput.value) {
        testConnection(
            sbUrlInput.value, 
            sbKeyInput.value, 
            sbTableInput ? sbTableInput.value : 'leads_personality', 
            sbStoresTableInput ? sbStoresTableInput.value : 'lojas_licenciadas',
            sbProfsTableInput ? sbProfsTableInput.value : 'profissionais_personality',
            sbVendedoresTableInput ? sbVendedoresTableInput.value : 'vendedores_personality',
            sbPremiosTableInput ? sbPremiosTableInput.value : 'premios_lancados_personality',
            sbPremiosConfigTableInput ? sbPremiosConfigTableInput.value : 'premios_config_personality'
        );
    }

    if (configForm) {
        configForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const url = sbUrlInput.value.trim();
            const key = sbKeyInput.value.trim();
            const table = sbTableInput.value.trim();
            const storesTable = sbStoresTableInput.value.trim();
            const profsTable = sbProfsTableInput.value.trim();
            const vendedoresTable = sbVendedoresTableInput.value.trim();
            const premiosTable = sbPremiosTableInput.value.trim();
            const configTable = sbPremiosConfigTableInput.value.trim();
            const osAuthTable = sbOsAutorizadasTableInput ? sbOsAutorizadasTableInput.value.trim() : 'os_autorizadas_personality';
            const makeWebhook = makeWebhookUrlInput.value.trim();

            // Salva no localStorage
            localStorage.setItem('personality_sb_url', url);
            localStorage.setItem('personality_sb_key', key);
            localStorage.setItem('personality_sb_table', table);
            localStorage.setItem('personality_sb_stores_table', storesTable);
            localStorage.setItem('personality_sb_profs_table', profsTable);
            localStorage.setItem('personality_sb_vendedores_table', vendedoresTable);
            localStorage.setItem('personality_sb_premios_table', premiosTable);
            localStorage.setItem('personality_sb_premios_config_table', configTable);
            localStorage.setItem('personality_sb_os_autorizadas_table', osAuthTable);
            localStorage.setItem('personality_make_webhook', makeWebhook);

            alert('Configurações salvas com sucesso! Testando conexão...');
            testConnection(url, key, table, storesTable, profsTable, vendedoresTable, premiosTable, configTable);
        });
    }

    const btnTestMakeWebhook = document.getElementById('btnTestMakeWebhook');
    if (btnTestMakeWebhook) {
        btnTestMakeWebhook.addEventListener('click', async () => {
            const webhookUrl = makeWebhookUrlInput ? makeWebhookUrlInput.value.trim() : '';

            if (!webhookUrl) {
                alert('Por favor, informe a URL do Webhook do Make.com no campo acima.');
                makeWebhookUrlInput.focus();
                return;
            }

            btnTestMakeWebhook.disabled = true;
            btnTestMakeWebhook.textContent = 'Enviando Teste...';

            const targetEmail = prompt('Digite o seu e-mail pessoal para receber o e-mail de teste no seu celular:', '');
            if (!targetEmail || !targetEmail.includes('@')) {
                btnTestMakeWebhook.disabled = false;
                btnTestMakeWebhook.textContent = '🧪 Testar Disparo do Make';
                return;
            }

            const testData = {
                email: targetEmail.trim(),
                to: targetEmail.trim(),
                recipient: targetEmail.trim(),
                name: "Teste Personality (E-mail)",
                whatsapp: "(11) 99999-9999",
                loja: "Ótica Licenciada Teste",
                loja_endereco: "Av. Paulista, 1000 - São Paulo/SP",
                loja_telefone: "(11) 3333-4444",
                voucher: "TESTE-15-OFF",
                message: "Teste de envio de e-mail automatizado pelo Make.com",
                timestamp: new Date().toISOString(),
                type: "INSERT",
                table: "leads_personality",
                schema: "public",
                record: {
                    email: targetEmail.trim(),
                    to: targetEmail.trim(),
                    name: "Teste Personality (E-mail)",
                    whatsapp: "(11) 99999-9999",
                    loja: "Ótica Licenciada Teste",
                    loja_endereco: "Av. Paulista, 1000 - São Paulo/SP",
                    loja_telefone: "(11) 3333-4444",
                    voucher: "TESTE-15-OFF",
                    message: "Teste de envio de e-mail automatizado pelo Make.com"
                }
            };

            try {
                await fetch(webhookUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(testData)
                });
                alert('Disparo de teste enviado com sucesso para o Make.com!\n\nVerifique o seu cenário no Make.com para confirmar o recebimento e o envio do e-mail.');
            } catch (err) {
                console.warn('Tentando envio no-cors:', err);
                try {
                    await fetch(webhookUrl, {
                        method: 'POST',
                        mode: 'no-cors',
                        headers: { 'Content-Type': 'text/plain' },
                        body: JSON.stringify(testData)
                    });
                    alert('Disparo de teste enviado via modo compatível!\n\nVerifique o histórico do cenário no Make.com.');
                } catch (err2) {
                    alert(`Falha ao disparar Webhook do Make: ${err2.message}`);
                }
            } finally {
                btnTestMakeWebhook.disabled = false;
                btnTestMakeWebhook.textContent = '🧪 Testar Disparo do Make';
            }
        });
    }

    async function testConnection(url, key, table, storesTable, profsTable, vendedoresTable, premiosTable, configTable) {
        connStatus.className = 'status-box loading';
        connStatus.querySelector('.status-text').textContent = 'Testando conexão com o banco Supabase...';

        try {
            const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
            const endpointLeads = `${cleanUrl}/rest/v1/${table}?select=*&limit=1`;
            const endpointStores = `${cleanUrl}/rest/v1/${storesTable}?select=*&limit=1`;
            const endpointAccess = `${cleanUrl}/rest/v1/acessos_lojas?select=*&limit=1`;
            
            const activeProfsTable = profsTable || localStorage.getItem('personality_sb_profs_table') || 'profissionais_personality';
            const endpointProfs = `${cleanUrl}/rest/v1/${activeProfsTable}?select=*&limit=1`;

            const activeVendedoresTable = vendedoresTable || localStorage.getItem('personality_sb_vendedores_table') || 'vendedores_personality';
            const endpointVend = `${cleanUrl}/rest/v1/${activeVendedoresTable}?select=*&limit=1`;

            const activePremiosTable = premiosTable || localStorage.getItem('personality_sb_premios_table') || 'premios_lancados_personality';
            const endpointPrem = `${cleanUrl}/rest/v1/${activePremiosTable}?select=*&limit=1`;

            const activeConfigTable = configTable || localStorage.getItem('personality_sb_premios_config_table') || 'premios_config_personality';
            const endpointConf = `${cleanUrl}/rest/v1/${activeConfigTable}?select=*&limit=1`;

            // Testa tabela de Leads
            const resLeads = await fetch(endpointLeads, {
                method: 'GET',
                headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
            });

            if (!resLeads.ok) {
                const errText = await resLeads.text();
                throw new Error(`Tabela de Leads inválida: ${errText}`);
            }

            // Testa tabela de Lojas
            const resStores = await fetch(endpointStores, {
                method: 'GET',
                headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
            });

            if (!resStores.ok) {
                const errText = await resStores.text();
                throw new Error(`Tabela de Lojas inválida: ${errText}`);
            }

            // Testa tabela de Acessos
            const resAccess = await fetch(endpointAccess, {
                method: 'GET',
                headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
            });

            if (!resAccess.ok) {
                console.warn("Tabela de Acessos não encontrada ou inválida.");
            }

            // Testa tabela de Profissionais
            const resProfs = await fetch(endpointProfs, {
                method: 'GET',
                headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
            });

            if (!resProfs.ok) {
                console.warn(`Tabela de Profissionais (${activeProfsTable}) não encontrada ou inválida.`);
            }

            // Testa tabela de Vendedores
            const resVend = await fetch(endpointVend, {
                method: 'GET',
                headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
            });

            if (!resVend.ok) {
                console.warn(`Tabela de Vendedores (${activeVendedoresTable}) não encontrada ou inválida.`);
            }

            // Testa tabela de Prêmios Lançados
            const resPrem = await fetch(endpointPrem, {
                method: 'GET',
                headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
            });

            if (!resPrem.ok) {
                console.warn(`Tabela de Prêmios Lançados (${activePremiosTable}) não encontrada ou inválida.`);
            }

            // Testa tabela de Configuração de Prêmios
            const resConf = await fetch(endpointConf, {
                method: 'GET',
                headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
            });

            if (!resConf.ok) {
                console.warn(`Tabela de Configuração de Prêmios (${activeConfigTable}) não encontrada ou inválida.`);
            }

            connStatus.className = 'status-box connected';
            connStatus.querySelector('.status-text').textContent = 'Conectado ao Supabase (Tabelas de Leads, Lojas, Profissionais, Vendedores e Prêmios configurados)! ✅';
        } catch (error) {
            console.error('Erro de conexão:', error);
            connStatus.className = 'status-box error';
            connStatus.querySelector('.status-text').textContent = `Falha na conexão: ${error.message}`;
        }
    }

    // -------------------------------------------------------------
    // 3. Controle da Lista de Tarefas de Domínio (Vercel)
    // -------------------------------------------------------------
    const domainCheckboxes = document.querySelectorAll('.domain-check');

    domainCheckboxes.forEach(chk => {
        const savedState = localStorage.getItem(`domain_check_${chk.id}`);
        if (savedState === 'true') {
            chk.checked = true;
        }

        chk.addEventListener('change', () => {
            localStorage.setItem(`domain_check_${chk.id}`, chk.checked);
        });
    });

    // -------------------------------------------------------------
    // 4. Gerenciamento de Lojas Licenciadas (CRUD)
    // -------------------------------------------------------------
    const addStoreForm = document.getElementById('addStoreForm');
    const storeNameInput = document.getElementById('storeName');
    const storeAddressInput = document.getElementById('storeAddress');
    const storePhoneInput = document.getElementById('storePhone');
    const storesTableBody = document.getElementById('storesTableBody');

    const btnSubmitStore = document.getElementById('btnSubmitStore');
    const btnCancelEditStore = document.getElementById('btnCancelEditStore');

    let editingStoreId = null;

    const defaultStores = [];

    btnCancelEditStore.addEventListener('click', () => {
        addStoreForm.reset();
        btnSubmitStore.textContent = 'Cadastrar Ótica Parceira';
        btnCancelEditStore.style.display = 'none';
        editingStoreId = null;
    });

    async function getStoresList() {
        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        const storesTable = localStorage.getItem('personality_sb_stores_table') || 'lojas_licenciadas';

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const endpoint = `${cleanUrl}/rest/v1/${storesTable}?select=*&order=nome.asc`;

                const response = await fetch(endpoint, {
                    method: 'GET',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });

                if (response.ok) {
                    return await response.json();
                }
            } catch (error) {
                console.error(error);
            }
        }
        return getLocalStores();
    }

    async function loadStores() {
        storesTableBody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted);">Buscando lojas...</td></tr>`;
        const stores = await getStoresList();
        renderStoresTable(stores);
    }

    function getLocalStores() {
        const local = localStorage.getItem('personality_local_stores');
        if (!local) {
            localStorage.setItem('personality_local_stores', JSON.stringify(defaultStores));
            return defaultStores;
        }
        return JSON.parse(local);
    }

    function renderStoresTable(stores) {
        storesTableBody.innerHTML = '';
        if (stores.length === 0) {
            storesTableBody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted); padding: 20px 0;">Nenhuma ótica parceira cadastrada.</td></tr>`;
            return;
        }

        stores.forEach(store => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${escapeHtml(store.nome)}</strong></td>
                <td>${escapeHtml(store.endereco)}</td>
                <td>${escapeHtml(store.telefone)}</td>
                <td>
                    <div style="display: flex; gap: 8px;">
                        <button class="btn btn-gold btn-sm edit-store-btn" data-id="${store.id}">Editar</button>
                        <button class="btn btn-danger btn-sm delete-store-btn" data-id="${store.id}">Excluir</button>
                    </div>
                </td>
            `;
            storesTableBody.appendChild(tr);
        });

        // Configura botões de edição
        document.querySelectorAll('.edit-store-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const store = stores.find(s => s.id.toString() === id.toString());
                if (store) {
                    storeNameInput.value = store.nome;
                    storeAddressInput.value = store.endereco;
                    storePhoneInput.value = store.telefone;

                    btnSubmitStore.textContent = 'Salvar Alterações 💾';
                    btnCancelEditStore.style.display = 'inline-block';
                    editingStoreId = id;

                    addStoreForm.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });

        // Configura botões de exclusão
        document.querySelectorAll('.delete-store-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-id');
                if (confirm('Tem certeza que deseja remover esta ótica credenciada? Ela sairá do site e do formulário imediatamente.')) {
                    await deleteStore(id);
                }
            });
        });
    }

    async function deleteStore(id) {
        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        const storesTable = localStorage.getItem('personality_sb_stores_table') || 'lojas_licenciadas';

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const endpoint = `${cleanUrl}/rest/v1/${storesTable}?id=eq.${id}`;

                const response = await fetch(endpoint, {
                    method: 'DELETE',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });

                if (!response.ok) throw new Error('Falha ao excluir no Supabase.');
                
                if (editingStoreId === id) {
                    btnCancelEditStore.click();
                }
                
                loadStores();
            } catch (error) {
                alert(`Erro ao excluir: ${error.message}`);
            }
        } else {
            let stores = getLocalStores();
            stores = stores.filter(s => s.id !== id);
            localStorage.setItem('personality_local_stores', JSON.stringify(stores));
            if (editingStoreId === id) {
                btnCancelEditStore.click();
            }
            loadStores();
        }
    }

    addStoreForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const nome = storeNameInput.value.trim();
        const endereco = storeAddressInput.value.trim();
        const telefone = storePhoneInput.value.trim();

        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        const storesTable = localStorage.getItem('personality_sb_stores_table') || 'lojas_licenciadas';

        if (editingStoreId) {
            // Modo Edição (PATCH)
            if (url && key) {
                try {
                    const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                    const endpoint = `${cleanUrl}/rest/v1/${storesTable}?id=eq.${editingStoreId}`;

                    const response = await fetch(endpoint, {
                        method: 'PATCH',
                        headers: {
                            'apikey': key,
                            'Authorization': `Bearer ${key}`,
                            'Content-Type': 'application/json',
                            'Prefer': 'return=minimal'
                        },
                        body: JSON.stringify({ nome, endereco, telefone })
                    });

                    if (!response.ok) throw new Error('Falha ao atualizar no Supabase.');
                    
                    btnCancelEditStore.click();
                    loadStores();
                } catch (error) {
                    alert(`Erro ao atualizar: ${error.message}`);
                }
            } else {
                let stores = getLocalStores();
                stores = stores.map(s => s.id === editingStoreId ? { ...s, nome, endereco, telefone } : s);
                localStorage.setItem('personality_local_stores', JSON.stringify(stores));
                btnCancelEditStore.click();
                loadStores();
            }
        } else {
            // Modo Criação (POST)
            const newStore = {
                id: Date.now().toString(),
                nome,
                endereco,
                telefone
            };

            if (url && key) {
                try {
                    const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                    const endpoint = `${cleanUrl}/rest/v1/${storesTable}`;

                    const response = await fetch(endpoint, {
                        method: 'POST',
                        headers: {
                            'apikey': key,
                            'Authorization': `Bearer ${key}`,
                            'Content-Type': 'application/json',
                            'Prefer': 'return=minimal'
                        },
                        body: JSON.stringify({ nome, endereco, telefone })
                    });

                    if (!response.ok) throw new Error('Falha ao salvar no Supabase.');
                    addStoreForm.reset();
                    loadStores();
                } catch (error) {
                    alert(`Erro: ${error.message}`);
                }
            } else {
                const stores = getLocalStores();
                stores.push(newStore);
                localStorage.setItem('personality_local_stores', JSON.stringify(stores));
                addStoreForm.reset();
                loadStores();
            }
        }
    });

    // -------------------------------------------------------------
    // 5. Gerenciamento de Acessos de Lojas Credenciadas
    // -------------------------------------------------------------
    const createAccessForm = document.getElementById('createAccessForm');
    const accessStoreSelect = document.getElementById('accessStoreSelect');
    const accessUserInput = document.getElementById('accessUser');
    const accessPasswordInput = document.getElementById('accessPassword');
    const accessTableBody = document.getElementById('accessTableBody');

    const btnSubmitAccess = document.getElementById('btnSubmitAccess');
    const btnCancelEditAccess = document.getElementById('btnCancelEditAccess');

    let editingAccessId = null;

    btnCancelEditAccess.addEventListener('click', () => {
        createAccessForm.reset();
        btnSubmitAccess.textContent = 'Criar Credencial de Acesso';
        btnCancelEditAccess.style.display = 'none';
        editingAccessId = null;
    });

    async function loadAccessManager() {
        accessStoreSelect.innerHTML = '<option value="">Carregando lojas...</option>';
        const stores = await getStoresList();
        
        accessStoreSelect.innerHTML = '<option value="">Selecione a Ótica Credenciada...</option>';
        stores.forEach(store => {
            const opt = document.createElement('option');
            opt.value = store.nome;
            opt.textContent = store.nome;
            accessStoreSelect.appendChild(opt);
        });

        loadAccessList();
    }

    async function loadAccessList() {
        accessTableBody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted);">Buscando acessos...</td></tr>`;

        const url = getSupabaseUrl();
        const key = getSupabaseKey();

        let accesses = [];

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const endpoint = `${cleanUrl}/rest/v1/acessos_lojas?select=*&order=loja_nome.asc`;

                const response = await fetch(endpoint, {
                    method: 'GET',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });

                if (response.ok) {
                    accesses = await response.json();
                } else {
                    throw new Error('Falha ao obter credenciais no Supabase.');
                }
            } catch (error) {
                console.error(error);
                accesses = getLocalAccesses();
            }
        } else {
            accesses = getLocalAccesses();
        }

        renderAccessTable(accesses);
    }

    function getLocalAccesses() {
        return JSON.parse(localStorage.getItem('personality_local_accesses')) || [];
    }

    function renderAccessTable(accesses) {
        accessTableBody.innerHTML = '';
        if (accesses.length === 0) {
            accessTableBody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: var(--text-muted); padding: 20px 0;">Nenhuma credencial de loja cadastrada.</td></tr>`;
            return;
        }

        accesses.forEach(acc => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><span class="store-badge" style="margin-top:0;">${escapeHtml(acc.loja_nome)}</span></td>
                <td><code>${escapeHtml(acc.usuario)}</code></td>
                <td><code>${escapeHtml(acc.senha)}</code></td>
                <td>
                    <div style="display: flex; gap: 8px;">
                        <button class="btn btn-gold btn-sm edit-access-btn" data-id="${acc.id}">Editar</button>
                        <button class="btn btn-danger btn-sm delete-access-btn" data-id="${acc.id}">Excluir</button>
                    </div>
                </td>
            `;
            accessTableBody.appendChild(tr);
        });

        // Configura botões de edição
        document.querySelectorAll('.edit-access-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const acc = accesses.find(a => a.id.toString() === id.toString());
                if (acc) {
                    accessStoreSelect.value = acc.loja_nome;
                    accessUserInput.value = acc.usuario;
                    accessPasswordInput.value = acc.senha;

                    btnSubmitAccess.textContent = 'Salvar Alterações 💾';
                    btnCancelEditAccess.style.display = 'inline-block';
                    editingAccessId = id;

                    createAccessForm.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });

        // Configura botões de exclusão
        document.querySelectorAll('.delete-access-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-id');
                if (confirm('Deseja excluir esta credencial de acesso? A ótica perderá acesso ao Portal.')) {
                    await deleteAccess(id);
                }
            });
        });
    }

    async function deleteAccess(id) {
        const url = getSupabaseUrl();
        const key = getSupabaseKey();

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const endpoint = `${cleanUrl}/rest/v1/acessos_lojas?id=eq.${id}`;

                const response = await fetch(endpoint, {
                    method: 'DELETE',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });

                if (!response.ok) throw new Error('Falha ao excluir no Supabase.');
                
                if (editingAccessId === id) {
                    btnCancelEditAccess.click();
                }

                loadAccessList();
            } catch (error) {
                alert(`Erro: ${error.message}`);
            }
        } else {
            let accesses = getLocalAccesses();
            accesses = accesses.filter(acc => acc.id !== id);
            localStorage.setItem('personality_local_accesses', JSON.stringify(accesses));
            if (editingAccessId === id) {
                btnCancelEditAccess.click();
            }
            loadAccessList();
        }
    }

    createAccessForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const loja_nome = accessStoreSelect.value;
        const usuario = accessUserInput.value.trim().toLowerCase();
        const senha = accessPasswordInput.value.trim();

        if (!/^[a-z0-9]+$/.test(usuario)) {
            alert('O usuário deve conter apenas letras minúsculas e números, sem espaços ou acentos.');
            return;
        }

        const url = getSupabaseUrl();
        const key = getSupabaseKey();

        if (editingAccessId) {
            // Modo Edição (PATCH)
            if (url && key) {
                try {
                    const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                    const endpoint = `${cleanUrl}/rest/v1/acessos_lojas?id=eq.${encodeURIComponent(editingAccessId)}`;

                    const response = await fetch(endpoint, {
                        method: 'PATCH',
                        headers: {
                            'apikey': key,
                            'Authorization': `Bearer ${key}`,
                            'Content-Type': 'application/json',
                            'Prefer': 'return=minimal'
                        },
                        body: JSON.stringify({ loja_nome, usuario, senha })
                    });

                    if (!response.ok) {
                        const errText = await response.text();
                        if (errText.includes('duplicate key')) {
                            throw new Error('Já existe um acesso cadastrado com este usuário.');
                        }
                        throw new Error(errText || 'Falha ao atualizar acesso no Supabase.');
                    }

                    btnCancelEditAccess.click();
                    loadAccessList();
                } catch (error) {
                    alert(`Erro ao atualizar: ${error.message}`);
                }
            } else {
                let accesses = getLocalAccesses();
                if (accesses.some(a => a.id !== editingAccessId && a.usuario === usuario)) {
                    alert('Já existe um acesso cadastrado com este usuário.');
                    return;
                }
                accesses = accesses.map(a => a.id === editingAccessId ? { ...a, loja_nome, usuario, senha } : a);
                localStorage.setItem('personality_local_accesses', JSON.stringify(accesses));
                btnCancelEditAccess.click();
                loadAccessList();
            }
        } else {
            // Modo Criação (POST)
            const newAccess = {
                id: Date.now().toString(),
                loja_nome,
                usuario,
                senha
            };

            if (url && key) {
                try {
                    const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                    const endpoint = `${cleanUrl}/rest/v1/acessos_lojas`;

                    const response = await fetch(endpoint, {
                        method: 'POST',
                        headers: {
                            'apikey': key,
                            'Authorization': `Bearer ${key}`,
                            'Content-Type': 'application/json',
                            'Prefer': 'return=minimal'
                        },
                        body: JSON.stringify({ loja_nome, usuario, senha })
                    });

                    if (!response.ok) {
                        const errText = await response.text();
                        if (errText.includes('duplicate key')) {
                            throw new Error('Já existe um acesso cadastrado para esta loja ou com este usuário.');
                        }
                        throw new Error(errText || 'Falha ao salvar acesso no Supabase.');
                    }

                    createAccessForm.reset();
                    loadAccessList();
                } catch (error) {
                    alert(`Erro: ${error.message}`);
                }
            } else {
                const accesses = getLocalAccesses();
                if (accesses.some(a => a.loja_nome === loja_nome || a.usuario === usuario)) {
                    alert('Já existe um acesso cadastrado para esta loja ou com este usuário.');
                    return;
                }
                accesses.push(newAccess);
                localStorage.setItem('personality_local_accesses', JSON.stringify(accesses));
                createAccessForm.reset();
                loadAccessList();
            }
        }
    });

    // -------------------------------------------------------------
    // 6. Carregamento e Visualização de Leads (Master Dashboard)
    // -------------------------------------------------------------
    const leadsTableBody = document.getElementById('leadsTableBody');
    const leadsCountSpan = document.getElementById('leadsCount');
    const btnExportLeads = document.getElementById('btnExportLeads');
    const btnClearLeads = document.getElementById('btnClearLeads');

    async function loadLeads() {
        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        const table = localStorage.getItem('personality_sb_table') || 'leads_personality';

        let leads = [];

        if (url && key) {
            leadsTableBody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted);">Buscando leads no Supabase...</td></tr>`;
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const endpoint = `${cleanUrl}/rest/v1/${table}?select=*&order=created_at.desc`;

                const response = await fetch(endpoint, {
                    method: 'GET',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });

                if (response.ok) {
                    leads = await response.json();
                } else {
                    throw new Error('Falha ao obter leads.');
                }
            } catch (error) {
                console.error(error);
                leadsTableBody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--danger);">Erro na conexão. Carregando dados locais.</td></tr>`;
                leads = JSON.parse(localStorage.getItem('personality_local_leads')) || [];
            }
        } else {
            leads = JSON.parse(localStorage.getItem('personality_local_leads')) || [];
        }

        renderLeads(leads);
    }

    function renderLeads(leads) {
        leadsCountSpan.textContent = leads.length;
        leadsTableBody.innerHTML = '';

        if (leads.length === 0) {
            leadsTableBody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 30px 0;">Nenhum lead com voucher cadastrado ainda.</td></tr>`;
            return;
        }

        leads.forEach(lead => {
            const dateStr = lead.created_at || lead.timestamp;
            let formattedDate = 'Data indisponível';
            if (dateStr) {
                try {
                    formattedDate = new Date(dateStr).toLocaleString('pt-BR');
                } catch(e) {}
            }

            const rawPhone = (lead.whatsapp || '').replace(/\D/g, '');
            const waLink = rawPhone ? `<a href="https://wa.me/55${rawPhone}" target="_blank" class="wa-link">💬 ${escapeHtml(lead.whatsapp)}</a>` : 'Não informado';

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${escapeHtml(lead.name)}</strong></td>
                <td>${escapeHtml(lead.email)}</td>
                <td>${waLink}</td>
                <td><span class="store-badge" style="margin-top:0;">${escapeHtml(lead.loja || 'Não selecionada')}</span></td>
                <td><code style="color: var(--gold-light); font-weight:700;">${escapeHtml(lead.voucher || 'Sem voucher')}</code></td>
                <td style="max-width: 150px; overflow: hidden; text-overflow: ellipsis;" title="${escapeHtml(lead.message || '')}">${escapeHtml(lead.message || '')}</td>
                <td>${escapeHtml(formattedDate)}</td>
            `;
            leadsTableBody.appendChild(tr);
        });
    }

    function escapeHtml(text) {
        if (!text) return '';
        return text
            .toString()
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // Limpar leads locais e do Supabase
    btnClearLeads.addEventListener('click', async () => {
        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        const table = localStorage.getItem('personality_sb_table') || 'leads_personality';

        if (url && key) {
            if (confirm('ATENÇÃO: Deseja apagar permanentemente todos os leads salvos no banco de dados Supabase? Esta ação não pode ser desfeita!')) {
                try {
                    const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                    const endpoint = `${cleanUrl}/rest/v1/${table}?id=not.is.null`;

                    const response = await fetch(endpoint, {
                        method: 'DELETE',
                        headers: {
                            'apikey': key,
                            'Authorization': `Bearer ${key}`,
                            'Content-Type': 'application/json'
                        }
                    });

                    if (!response.ok) {
                        const errText = await response.text();
                        throw new Error(errText || 'Falha ao deletar leads do Supabase.');
                    }

                    // Limpa também o fallback local
                    localStorage.removeItem('personality_local_leads');
                    alert('Todos os leads do banco Supabase e dados locais foram apagados com sucesso!');
                    loadLeads();
                } catch (error) {
                    console.error(error);
                    alert(`Erro ao apagar leads do Supabase: ${error.message}`);
                }
            }
        } else {
            if (confirm('Deseja limpar os dados de leads salvos localmente?')) {
                localStorage.removeItem('personality_local_leads');
                alert('Leads locais apagados com sucesso!');
                loadLeads();
            }
        }
    });

    // Exportar leads para CSV
    btnExportLeads.addEventListener('click', async () => {
        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        const table = localStorage.getItem('personality_sb_table') || 'leads_personality';
        
        let leads = [];

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const endpoint = `${cleanUrl}/rest/v1/${table}?select=*&order=created_at.desc`;
                const response = await fetch(endpoint, {
                    method: 'GET',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });
                if (response.ok) {
                    leads = await response.json();
                }
            } catch (error) {
                console.error(error);
            }
        }
        
        if (leads.length === 0) {
            leads = JSON.parse(localStorage.getItem('personality_local_leads')) || [];
        }

        if (leads.length === 0) {
            alert('Não há dados de leads para exportar.');
            return;
        }

        let csvContent = "\uFEFF"; 
        csvContent += "Nome;Email;Whatsapp;Telefone_Limpo;Loja_Escolhida;Voucher;Mensagem;Data_Cadastro\n";
        
        leads.forEach(lead => {
            const rawPhone = (lead.whatsapp || '').replace(/\D/g, '');
            const dateStr = lead.created_at || lead.timestamp || '';
            const line = [
                `` + `"${lead.name.replace(/"/g, '""')}"`,
                `"${lead.email.replace(/"/g, '""')}"`,
                `"${lead.whatsapp}"`,
                `"+55${rawPhone}"`,
                `"${(lead.loja || '').replace(/"/g, '""')}"`,
                `"${(lead.voucher || '').replace(/"/g, '""')}"`,
                `"${(lead.message || '').replace(/"/g, '""')}"`,
                `"${dateStr}"`
            ].join(';');
            csvContent += line + "\n";
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const downloadUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", downloadUrl);
        link.setAttribute("download", `leads_personality_completo_${new Date().toISOString().slice(0,10)}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    });

    // -------------------------------------------------------------
    // Carregamento e Visualização de Profissionais & Vendedores (Unificado)
    // -------------------------------------------------------------
    const profTableBody = document.getElementById('profTableBody');
    const profCountSpan = document.getElementById('profCount');
    const btnExportProfs = document.getElementById('btnExportProfs');
    const btnClearProfs = document.getElementById('btnClearProfs');
    const btnRefreshProfs = document.getElementById('btnRefreshProfs');
    const filterTabs = document.querySelectorAll('.filter-tab');
    
    let currentFilterType = 'all'; // 'all', 'prof', 'vend'
    let loadedMembersList = [];

    // Vincular botão de Refresh
    if (btnRefreshProfs) {
        btnRefreshProfs.addEventListener('click', async () => {
            btnRefreshProfs.disabled = true;
            btnRefreshProfs.innerHTML = '<span style="font-size:12px; display:inline-block; animation: spin 0.8s linear infinite;">🔄</span> Atualizando...';
            await loadProfessionals();
            btnRefreshProfs.disabled = false;
            btnRefreshProfs.innerHTML = '<span style="font-size:12px;">🔄</span> Atualizar';
        });
    }

    // Switcher de Abas de Filtros de Tipos
    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentFilterType = tab.getAttribute('data-type');
            renderUnifiedMembers();
        });
    });

    async function loadProfessionals() {
        if (!profTableBody) return;
        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        
        const profsTable = localStorage.getItem('personality_sb_profs_table') || 'profissionais_personality';
        const vendTable = localStorage.getItem('personality_sb_vendedores_table') || 'vendedores_personality';

        let profs = [];
        let vends = [];

        profTableBody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--text-muted);">Buscando cadastros no banco de dados...</td></tr>`;

        // 1. Carrega Profissionais
        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const response = await fetch(`${cleanUrl}/rest/v1/${profsTable}?select=*&order=created_at.desc`, {
                    method: 'GET',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });
                if (response.ok) {
                    profs = await response.json();
                } else {
                    throw new Error('Falha ao obter profissionais.');
                }
            } catch (error) {
                console.error(error);
                profs = JSON.parse(localStorage.getItem('personality_professionals')) || [];
            }
        } else {
            profs = JSON.parse(localStorage.getItem('personality_professionals')) || [];
        }

        // 2. Carrega Vendedores
        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const response = await fetch(`${cleanUrl}/rest/v1/${vendTable}?select=*&order=created_at.desc`, {
                    method: 'GET',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });
                if (response.ok) {
                    vends = await response.json();
                } else {
                    throw new Error('Falha ao obter vendedores.');
                }
            } catch (error) {
                console.error(error);
                vends = JSON.parse(localStorage.getItem('personality_local_vendedores')) || [];
            }
        } else {
            vends = JSON.parse(localStorage.getItem('personality_local_vendedores')) || [];
        }

        // Combina com normalização
        loadedMembersList = [];
        profs.forEach(p => {
            loadedMembersList.push({
                id: p.id,
                tipo: 'prof',
                nome: p.nome,
                cpf_cnpj: p.cpf_cnpj || p.cpf,
                email: p.email,
                whatsapp: p.whatsapp,
                loja_clinica: p.clinica,
                info: p.newsletter ? 'Newsletter: Sim ✅' : 'Newsletter: Não ❌',
                aprovado: true,
                created_at: p.created_at || p.timestamp
            });
        });
        vends.forEach(v => {
            loadedMembersList.push({
                id: v.id,
                tipo: 'vend',
                nome: v.nome,
                cpf_cnpj: v.cpf,
                email: v.email,
                whatsapp: v.whatsapp,
                loja_clinica: v.loja,
                info: `Usuário: <code>${v.usuario}</code>`,
                aprovado: v.aprovado === true || v.aprovado === "true",
                created_at: v.created_at || v.timestamp
            });
        });

        // Ordena por data descendente
        loadedMembersList.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

        renderUnifiedMembers();
    }

    function renderUnifiedMembers() {
        if (!profTableBody) return;
        profTableBody.innerHTML = '';

        // Filtra pelo tipo ativo
        const filtered = loadedMembersList.filter(m => {
            if (currentFilterType === 'all') return true;
            return m.tipo === currentFilterType;
        });

        if (profCountSpan) profCountSpan.textContent = filtered.length;

        if (filtered.length === 0) {
            profTableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 30px 0;">Nenhum cadastro encontrado para este filtro.</td></tr>`;
            return;
        }

        filtered.forEach(m => {
            const dateStr = m.created_at;
            let formattedDate = 'Data indisponível';
            if (dateStr) {
                try {
                    const d = new Date(dateStr);
                    const day = String(d.getDate()).padStart(2, '0');
                    const month = String(d.getMonth() + 1).padStart(2, '0');
                    const year = String(d.getFullYear()).slice(-2);
                    formattedDate = `${day}.${month}.${year}`;
                } catch(e) {}
            }

            const rawPhone = (m.whatsapp || '').replace(/\D/g, '');
            const waLink = rawPhone ? `<a href="https://wa.me/55${rawPhone}" target="_blank" class="wa-link">💬 ${escapeHtml(m.whatsapp)}</a>` : 'Não informado';
            
            const badgeTipo = m.tipo === 'prof' 
                ? `<span class="store-badge" style="margin-top:0; background: rgba(197, 168, 92, 0.1); color: var(--gold-light); border: 1px solid rgba(197, 168, 92, 0.3); font-weight:700;">🩺 Profissional</span>`
                : `<span class="store-badge" style="margin-top:0; background: rgba(59, 130, 246, 0.1); color: #60a5fa; border: 1px solid rgba(59, 130, 246, 0.3); font-weight:700;">🏆 Vendedor</span>`;

            let approvalBtn = '';
            let statusPill = m.info;

            if (m.tipo === 'vend') {
                if (m.aprovado) {
                    statusPill = `<span style="color:#10b981; font-weight:700; display:block; margin-bottom: 4px;">Aprovado ✅</span><small style="color:var(--text-muted);">${m.info}</small>`;
                } else {
                    statusPill = `<span style="color:#f59e0b; font-weight:700; display:block; margin-bottom: 4px;">Pendente ⏳</span><small style="color:var(--text-muted);">${m.info}</small>`;
                    approvalBtn = `<button class="icon-btn btn-approve-seller" data-id="${m.id}" title="Aprovar Vendedor" style="background:none; border:none; color:#10b981; cursor:pointer; font-size:14px; margin-right:8px; padding:2px;">✅</button>`;
                }
            }

            // Linha principal do Membro
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${escapeHtml(formattedDate)}</td>
                <td><strong>${escapeHtml(m.nome)}</strong></td>
                <td>
                    <div style="display:flex; align-items:center; gap:8px;">
                        ${badgeTipo} 
                        <button type="button" class="btn-toggle-prof-details" data-id="${m.id}" data-type="${m.tipo}" style="background: rgba(197, 168, 92, 0.1); border: 1px solid rgba(197, 168, 92, 0.3); color: var(--gold-light); cursor: pointer; border-radius: 4px; padding: 2px 6px; font-size: 10px; font-weight: 700; font-family: inherit;">[+]</button>
                    </div>
                </td>
                <td><code>${escapeHtml(m.cpf_cnpj)}</code></td>
                <td>${escapeHtml(m.loja_clinica)}</td>
                <td style="white-space: nowrap; text-align: center;">
                    ${approvalBtn}
                    <button class="icon-btn btn-edit-member" data-id="${m.id}" data-type="${m.tipo}" title="Alterar Cadastro" style="background:none; border:none; color:var(--gold-light); cursor:pointer; font-size:14px; margin-right:8px; padding:2px;">✏️</button>
                    <button class="icon-btn btn-delete-member" data-id="${m.id}" data-type="${m.tipo}" title="Excluir Cadastro" style="background:none; border:none; color:#f87171; cursor:pointer; font-size:14px; margin-right:8px; padding:2px;">🗑️</button>
                    ${m.tipo === 'vend' ? `<button class="icon-btn btn-password-member" data-id="${m.id}" title="Definir Nova Senha" style="background:none; border:none; color:#60a5fa; cursor:pointer; font-size:14px; padding:2px;">🔑</button>` : ''}
                </td>
            `;
            profTableBody.appendChild(tr);

            // Linha secundária de Detalhes [+] (v3.86)
            const trDetails = document.createElement('tr');
            trDetails.id = `details-${m.tipo}-${m.id}`;
            trDetails.style.display = 'none';
            trDetails.style.background = 'rgba(0,0,0,0.2)';
            trDetails.innerHTML = `
                <td colspan="6" style="padding: 12px 20px; border-bottom: 1px solid rgba(255,255,255,0.05);">
                    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; font-size: 10px; color: #a1a1aa;">
                        <div><strong>📧 E-mail:</strong> ${escapeHtml(m.email)}</div>
                        <div><strong>💬 WhatsApp:</strong> ${waLink}</div>
                        <div><strong>ℹ️ Status / Info:</strong> ${statusPill}</div>
                    </div>
                </td>
            `;
            profTableBody.appendChild(trDetails);
        });

        // Adiciona listeners para abrir/fechar detalhes
        profTableBody.querySelectorAll('.btn-toggle-prof-details').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const tipo = btn.getAttribute('data-type');
                const detRow = document.getElementById(`details-${tipo}-${id}`);
                if (detRow) {
                    if (detRow.style.display === 'none') {
                        detRow.style.display = 'table-row';
                        btn.textContent = '[-]';
                        btn.style.borderColor = 'rgba(239, 68, 68, 0.4)';
                        btn.style.color = '#fca5a5';
                    } else {
                        detRow.style.display = 'none';
                        btn.textContent = '[+]';
                        btn.style.borderColor = 'rgba(197, 168, 92, 0.3)';
                        btn.style.color = 'var(--gold-light)';
                    }
                }
            });
        });

        // Adiciona listeners para exclusão individual
        profTableBody.querySelectorAll('.btn-delete-member').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-id');
                const tipo = btn.getAttribute('data-type');
                
                if (confirm(`Deseja realmente excluir este cadastro? Esta ação é irreversível!`)) {
                    await deleteMemberRecord(id, tipo);
                }
            });
        });

        // Adiciona listeners para aprovação de vendedor
        profTableBody.querySelectorAll('.btn-approve-seller').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-id');
                if (confirm('Deseja realmente aprovar este vendedor?')) {
                    await approveSellerRecord(id);
                }
            });
        });

        // Adiciona listeners para edição de membro (Alterar) (v3.82)
        profTableBody.querySelectorAll('.btn-edit-member').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const tipo = btn.getAttribute('data-type');
                const member = loadedMembersList.find(m => m.id === id && m.tipo === tipo);
                if (!member) return;

                document.getElementById('editMemberId').value = member.id;
                document.getElementById('editMemberType').value = member.tipo;
                document.getElementById('editMemberNome').value = member.nome;
                document.getElementById('editMemberCpfCnpj').value = member.cpf_cnpj;
                document.getElementById('editMemberEmail').value = member.email;
                document.getElementById('editMemberWhatsapp').value = member.whatsapp;
                document.getElementById('editMemberLojaClinica').value = member.loja_clinica;

                if (member.tipo === 'vend') {
                    document.getElementById('editMemberCpfLabel').textContent = 'CPF';
                    document.getElementById('editMemberLojaLabel').textContent = 'Loja';
                    document.getElementById('editMemberTitle').textContent = '✏️ Editar Vendedor';
                } else {
                    document.getElementById('editMemberCpfLabel').textContent = 'CPF / CNPJ';
                    document.getElementById('editMemberLojaLabel').textContent = 'Clínica';
                    document.getElementById('editMemberTitle').textContent = '✏️ Editar Profissional';
                }

                document.getElementById('editMemberModal').style.display = 'flex';
            });
        });

        // Adiciona listeners para redefinição de senha (v3.82)
        profTableBody.querySelectorAll('.btn-password-member').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-id');
                const member = loadedMembersList.find(m => m.id === id && m.tipo === 'vend');
                if (!member) return;

                const newPassword = prompt(`Digite a nova senha de acesso para o vendedor ${member.nome}:`);
                if (newPassword === null) return;
                const cleanPass = newPassword.trim();
                if (cleanPass.length < 4) {
                    alert('A senha deve conter no mínimo 4 caracteres!');
                    return;
                }

                const url = getSupabaseUrl();
                const key = getSupabaseKey();
                const vendTable = localStorage.getItem('personality_sb_vendedores_table') || 'vendedores_personality';

                if (url && key) {
                    try {
                        const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                        const response = await fetch(`${cleanUrl}/rest/v1/${vendTable}?id=eq.${id}`, {
                            method: 'PATCH',
                            headers: {
                                'apikey': key,
                                'Authorization': `Bearer ${key}`,
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({ senha: cleanPass })
                        });
                        if (response.ok) {
                            member.senha = cleanPass;
                            updateVendedorPasswordLocally(id, cleanPass);
                            alert(`Senha de acesso do vendedor ${member.nome} alterada com sucesso!`);
                        } else {
                            const errTxt = await response.text();
                            throw new Error(errTxt || 'Falha no Supabase.');
                        }
                    } catch (err) {
                        console.error(err);
                        updateVendedorPasswordLocally(id, cleanPass);
                        alert('Senha atualizada localmente.');
                    }
                } else {
                    updateVendedorPasswordLocally(id, cleanPass);
                    alert('Senha local atualizada com sucesso.');
                }
            });
        });
    }

    async function approveSellerRecord(id) {
        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        const vendTable = localStorage.getItem('personality_sb_vendedores_table') || 'vendedores_personality';

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const response = await fetch(`${cleanUrl}/rest/v1/${vendTable}?id=eq.${id}`, {
                    method: 'PATCH',
                    headers: {
                        'apikey': key,
                        'Authorization': `Bearer ${key}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ aprovado: true })
                });
                if (!response.ok) {
                    const txt = await response.text();
                    throw new Error(txt);
                }
                alert('Vendedor aprovado com sucesso!');
            } catch (err) {
                console.error(err);
                approveSellerLocally(id);
                alert('Vendedor aprovado localmente.');
            }
        } else {
            approveSellerLocally(id);
            alert('Vendedor aprovado localmente.');
        }

        loadProfessionals();
    }

    function approveSellerLocally(id) {
        const local = JSON.parse(localStorage.getItem('personality_local_vendedores')) || [];
        const found = local.find(v => v.id === id);
        if (found) {
            found.aprovado = true;
            localStorage.setItem('personality_local_vendedores', JSON.stringify(local));
        }
    }

    async function deleteMemberRecord(id, tipo) {
        const url = getSupabaseUrl();
        const key = getSupabaseKey();

        const activeTable = tipo === 'prof'
            ? (localStorage.getItem('personality_sb_profs_table') || 'profissionais_personality')
            : (localStorage.getItem('personality_sb_vendedores_table') || 'vendedores_personality');

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const response = await fetch(`${cleanUrl}/rest/v1/${activeTable}?id=eq.${id}`, {
                    method: 'DELETE',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });
                if (!response.ok) {
                    const txt = await response.text();
                    throw new Error(txt || 'Erro ao deletar.');
                }
                alert('Cadastro apagado com sucesso!');
            } catch (err) {
                console.error(err);
                deleteMemberLocally(id, tipo);
                alert('Cadastro excluído localmente.');
            }
        } else {
            deleteMemberLocally(id, tipo);
            alert('Cadastro local excluído com sucesso.');
        }

        loadProfessionals();
    }

    function deleteMemberLocally(id, tipo) {
        if (tipo === 'prof') {
            const local = JSON.parse(localStorage.getItem('personality_professionals')) || [];
            const filtered = local.filter(p => p.id !== id);
            localStorage.setItem('personality_professionals', JSON.stringify(filtered));
        } else {
            const local = JSON.parse(localStorage.getItem('personality_local_vendedores')) || [];
            const filtered = local.filter(v => v.id !== id);
            localStorage.setItem('personality_local_vendedores', JSON.stringify(filtered));
        }
    }

    function updateVendedorPasswordLocally(id, newPass) {
        const local = JSON.parse(localStorage.getItem('personality_local_vendedores')) || [];
        const found = local.find(v => v.id === id);
        if (found) {
            found.senha = newPass;
            localStorage.setItem('personality_local_vendedores', JSON.stringify(local));
        }
    }

    function updateProfLocally(id, data) {
        const local = JSON.parse(localStorage.getItem('personality_professionals')) || [];
        const idx = local.findIndex(p => p.id === id);
        if (idx !== -1) {
            local[idx] = { ...local[idx], ...data };
            localStorage.setItem('personality_professionals', JSON.stringify(local));
        }
    }

    function updateVendedorLocally(id, data) {
        const local = JSON.parse(localStorage.getItem('personality_local_vendedores')) || [];
        const idx = local.findIndex(v => v.id === id);
        if (idx !== -1) {
            local[idx] = { ...local[idx], ...data };
            localStorage.setItem('personality_local_vendedores', JSON.stringify(local));
        }
    }

    // Modal de Edição de Membro (v3.82)
    const editMemberForm = document.getElementById('editMemberForm');
    const btnCancelEditMember = document.getElementById('btnCancelEditMember');
    const editMemberModal = document.getElementById('editMemberModal');

    if (btnCancelEditMember && editMemberModal) {
        btnCancelEditMember.addEventListener('click', () => {
            editMemberModal.style.display = 'none';
        });
    }

    if (editMemberForm && editMemberModal) {
        editMemberForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const id = document.getElementById('editMemberId').value;
            const tipo = document.getElementById('editMemberType').value;
            const nome = document.getElementById('editMemberNome').value.trim();
            const cpfCnpj = document.getElementById('editMemberCpfCnpj').value.trim();
            const email = document.getElementById('editMemberEmail').value.trim();
            const whatsapp = document.getElementById('editMemberWhatsapp').value.trim();
            const lojaClinica = document.getElementById('editMemberLojaClinica').value.trim();

            if (!nome || !cpfCnpj || !email || !whatsapp || !lojaClinica) {
                alert('Por favor, preencha todos os campos obrigatórios.');
                return;
            }

            const url = getSupabaseUrl();
            const key = getSupabaseKey();

            if (tipo === 'prof') {
                const profsTable = localStorage.getItem('personality_sb_profs_table') || 'profissionais_personality';
                if (url && key) {
                    try {
                        const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                        const response = await fetch(`${cleanUrl}/rest/v1/${profsTable}?id=eq.${id}`, {
                            method: 'PATCH',
                            headers: {
                                'apikey': key,
                                'Authorization': `Bearer ${key}`,
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                                nome: nome,
                                cpf_cnpj: cpfCnpj,
                                email: email,
                                whatsapp: whatsapp,
                                clinica: lojaClinica
                            })
                        });
                        if (!response.ok) throw new Error('Falha no Supabase');
                        alert('Profissional atualizado com sucesso!');
                    } catch (err) {
                        console.error(err);
                        updateProfLocally(id, { nome, cpf_cnpj: cpfCnpj, email, whatsapp, clinica: lojaClinica });
                        alert('Profissional atualizado localmente.');
                    }
                } else {
                    updateProfLocally(id, { nome, cpf_cnpj: cpfCnpj, email, whatsapp, clinica: lojaClinica });
                    alert('Profissional local atualizado com sucesso.');
                }
            } else {
                const vendTable = localStorage.getItem('personality_sb_vendedores_table') || 'vendedores_personality';
                if (url && key) {
                    try {
                        const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                        const response = await fetch(`${cleanUrl}/rest/v1/${vendTable}?id=eq.${id}`, {
                            method: 'PATCH',
                            headers: {
                                'apikey': key,
                                'Authorization': `Bearer ${key}`,
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                                nome: nome,
                                cpf: cpfCnpj,
                                email: email,
                                whatsapp: whatsapp,
                                loja: lojaClinica
                            })
                        });
                        if (!response.ok) throw new Error('Falha no Supabase');

                        // Sincroniza a nova loja nas vendas do vendedor em segundo plano no Supabase
                        const premiosTable = localStorage.getItem('personality_sb_premios_table') || 'premios_lancados_personality';
                        try {
                            await fetch(`${cleanUrl}/rest/v1/${premiosTable}?vendedor_id=eq.${id}`, {
                                method: 'PATCH',
                                headers: {
                                    'apikey': key,
                                    'Authorization': `Bearer ${key}`,
                                    'Content-Type': 'application/json',
                                    'Prefer': 'return=minimal'
                                },
                                body: JSON.stringify({ loja: lojaClinica })
                            });
                        } catch (syncErr) {
                            console.warn('Sincronização de loja nas O.S.:', syncErr);
                        }

                        alert('Vendedor atualizado com sucesso!');
                    } catch (err) {
                        console.error(err);
                        updateVendedorLocally(id, { nome, cpf: cpfCnpj, email, whatsapp, loja: lojaClinica });
                        alert('Vendedor atualizado localmente.');
                    }
                } else {
                    updateVendedorLocally(id, { nome, cpf: cpfCnpj, email, whatsapp, loja: lojaClinica });
                    alert('Vendedor local atualizado com sucesso.');
                }
            }

            editMemberModal.style.display = 'none';
            await loadProfessionals();
            if (typeof loadPremiosManager === 'function') {
                await loadPremiosManager();
            }
        });
    }

    // Limpar Banco de Membros
    if (btnClearProfs) {
        btnClearProfs.addEventListener('click', async () => {
            const url = getSupabaseUrl();
            const key = getSupabaseKey();
            
            const profsTable = localStorage.getItem('personality_sb_profs_table') || 'profissionais_personality';
            const vendTable = localStorage.getItem('personality_sb_vendedores_table') || 'vendedores_personality';

            const confirmAction = confirm('ATENÇÃO: Deseja apagar permanentemente TODOS os cadastros (Profissionais E Vendedores) do banco de dados? Esta ação é irreversível!');
            if (!confirmAction) return;

            const typedPass = prompt('Por favor, digite a senha master para confirmar a limpeza geral do banco de cadastros:');
            const masterPass = getMasterPassword();
            if (typedPass !== masterPass) {
                alert('Senha incorreta! Operação cancelada.');
                return;
            }

            if (url && key) {
                try {
                    const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                    
                    // Limpa profissionais
                    await fetch(`${cleanUrl}/rest/v1/${profsTable}?id=not.is.null`, {
                        method: 'DELETE',
                        headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                    });
                    
                    // Limpa vendedores
                    await fetch(`${cleanUrl}/rest/v1/${vendTable}?id=not.is.null`, {
                        method: 'DELETE',
                        headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                    });

                    localStorage.removeItem('personality_professionals');
                    localStorage.removeItem('personality_local_vendedores');
                    
                    alert('Banco de dados limpo com sucesso!');
                } catch(e) {
                    console.error(e);
                    alert('Houve um problema durante a limpeza remota. Limpando dados locais.');
                }
            } else {
                localStorage.removeItem('personality_professionals');
                localStorage.removeItem('personality_local_vendedores');
                alert('Membros locais apagados com sucesso!');
            }

            loadProfessionals();
        });
    }

    // Exportar Planilha de Membros
    if (btnExportProfs) {
        btnExportProfs.addEventListener('click', () => {
            const filtered = loadedMembersList.filter(m => {
                if (currentFilterType === 'all') return true;
                return m.tipo === currentFilterType;
            });

            if (filtered.length === 0) {
                alert('Não há dados cadastrados neste filtro para exportar.');
                return;
            }

            let csvContent = "\uFEFF"; 
            csvContent += "Tipo;Nome;CPF_CNPJ;Email;Whatsapp;Loja_Clinica;Info_Adicional;Data_Cadastro\n";
            
            filtered.forEach(m => {
                const dateStr = m.created_at;
                let formattedDate = '';
                if (dateStr) {
                    try {
                        formattedDate = new Date(dateStr).toLocaleString('pt-BR');
                    } catch(e) {}
                }
                const infoText = m.info.replace(/<[^>]*>/g, ''); // Remove tags html do info

                const line = [
                    `"${m.tipo === 'prof' ? 'Profissional' : 'Vendedor'}"`,
                    `"${m.nome.replace(/"/g, '""')}"`,
                    `"${m.cpf_cnpj}"`,
                    `"${m.email.replace(/"/g, '""')}"`,
                    `"${m.whatsapp}"`,
                    `"${m.loja_clinica.replace(/"/g, '""')}"`,
                    `"${infoText.replace(/"/g, '""')}"`,
                    `"${formattedDate}"`
                ].join(';');
                csvContent += line + "\n";
            });

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const downloadUrl = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.setAttribute("href", downloadUrl);
            link.setAttribute("download", `personality_credenciados_${currentFilterType}_${new Date().toISOString().slice(0,10)}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        });
    }

    // -------------------------------------------------------------
    // 5.1 Configuração de Valores de Prêmios
    // -------------------------------------------------------------
    // Elementos de Configuração de Prêmios Unificados (v3.82)
    const unifiedRewardsTableBody = document.getElementById('unifiedRewardsTableBody');
    const selectAllProducts = document.getElementById('selectAllProducts');
    const btnActivateBulkRewards = document.getElementById('btnActivateBulkRewards');
    const btnActivateAllRewards = document.getElementById('btnActivateAllRewards');
    const btnDeactivateBulkRewards = document.getElementById('btnDeactivateBulkRewards');
    const btnDeactivateAllRewards = document.getElementById('btnDeactivateAllRewards');
    const bulkPointsInput = document.getElementById('bulkPointsInput');
    const btnApplyBulkPoints = document.getElementById('btnApplyBulkPoints');
    const btnPrintSelectedRewards = document.getElementById('btnPrintSelectedRewards');
    const btnDeleteBulkRewards = document.getElementById('btnDeleteBulkRewards');
    const btnClearAllRewards = document.getElementById('btnClearAllRewards');
    const btnRefreshRewards = document.getElementById('btnRefreshRewards');
    const pointsCashValueInput = document.getElementById('pointsCashValueInput');
    const btnSavePointsCashValue = document.getElementById('btnSavePointsCashValue');
    
    // Inputs de Filtros
    const filterProdName = document.getElementById('filterProdName');
    const filterProdPrice = document.getElementById('filterProdPrice');
    const filterProdType = document.getElementById('filterProdType');
    const filterProdTech = document.getElementById('filterProdTech');
    const filterProdFamily = document.getElementById('filterProdFamily');
    const filterProdIR = document.getElementById('filterProdIR');
    const filterProdPoints = document.getElementById('filterProdPoints');
    const btnClearFilters = document.getElementById('btnClearFilters');
    
    // Paginação
    const btnPrevPage = document.getElementById('btnPrevPage');
    const btnNextPage = document.getElementById('btnNextPage');
    const pageIndicator = document.getElementById('pageIndicator');

    let adminPremiosConfig = [
        { id: "def-1", categoria: 'lente', nome: 'Gold Design IA', pontos: 50, valor: 150.00, tipo: 'Multifocal', tecnologia: 'Transitions', familia: 'Linha IA', ir: '1.67' },
        { id: "def-2", categoria: 'lente', nome: 'Premium HD IA', pontos: 60, valor: 180.00, tipo: 'Multifocal', tecnologia: 'Bluecut', familia: 'Linha IA', ir: '1.61' },
        { id: "def-3", categoria: 'lente', nome: 'Tecno Line IA', pontos: 40, valor: 120.00, tipo: 'Multifocal', tecnologia: 'Espelhado', familia: 'Linha IA', ir: '1.56' },
        { id: "def-4", categoria: 'antirreflexo', nome: 'Antirreflexo Classic', pontos: 10, valor: 40.00, tipo: 'Antirreflexo', tecnologia: 'Nenhum', familia: 'Linha Tradicional', ir: 'N/A' },
        { id: "def-5", categoria: 'antirreflexo', nome: 'Antirreflexo Premium (Super Clean)', pontos: 20, valor: 60.00, tipo: 'Antirreflexo', tecnologia: 'Nenhum', familia: 'Linha Tradicional', ir: 'N/A' },
        { id: "def-6", categoria: 'antirreflexo', nome: 'Filtro Azul (Blue Control)', pontos: 15, valor: 55.00, tipo: 'Antirreflexo', tecnologia: 'Bluecut', familia: 'Linha Tradicional', ir: 'N/A' }
    ];

    let editingProductIndex = null;
    let currentRewardsPage = 1;
    const rewardsItemsPerPage = 25;
    let selectedRewardIds = new Set();
    let filteredRewardsList = [];

    async function loadRewardsConfig() {
        if (!unifiedRewardsTableBody) return;

        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        const configTable = localStorage.getItem('personality_sb_premios_config_table') || 'premios_config_personality';

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const response = await fetch(`${cleanUrl}/rest/v1/${configTable}?select=*`, {
                    method: 'GET',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });
                if (response.ok) {
                    const data = await response.json();
                    if (data && data.length > 0) {
                        adminPremiosConfig = data;
                    }
                } else {
                    throw new Error('Erro ao buscar do Supabase');
                }
            } catch (error) {
                console.error('Erro ao carregar configuracoes de premios:', error);
                const localConfig = localStorage.getItem('personality_premios_config');
                if (localConfig) {
                    adminPremiosConfig = JSON.parse(localConfig);
                }
            }
        } else {
            const localConfig = localStorage.getItem('personality_premios_config');
            if (localConfig) {
                adminPremiosConfig = JSON.parse(localConfig);
            }
        }

        // Garante que todo item tenha um ID único
        adminPremiosConfig.forEach(item => {
            if (!item.id) {
                item.id = Math.random().toString(36).substring(2, 15);
            }
        });

        populateFilterOptions();
        renderUnifiedRewardsTable();
    }

    function populateFilterOptions() {
        if (!adminPremiosConfig) return;

        const distinctTypes = new Set();
        const distinctTechs = new Set();
        const distinctFamilies = new Set();
        const distinctIRs = new Set();

        adminPremiosConfig.forEach(item => {
            if (item.tipo) distinctTypes.add(item.tipo);
            if (item.tecnologia) distinctTechs.add(item.tecnologia);
            if (item.familia) distinctFamilies.add(item.familia);
            if (item.ir) distinctIRs.add(item.ir);
        });

        // 1. Popula Tipo
        const typeSelect = document.getElementById('filterProdType');
        if (typeSelect) {
            const currentVal = typeSelect.value;
            typeSelect.innerHTML = '<option value="">Todos</option>';
            Array.from(distinctTypes).sort().forEach(val => {
                const opt = document.createElement('option');
                opt.value = val;
                opt.textContent = val;
                typeSelect.appendChild(opt);
            });
            typeSelect.value = currentVal;
        }

        // 2. Popula Tecnologia
        const techSelect = document.getElementById('filterProdTech');
        if (techSelect) {
            const currentVal = techSelect.value;
            techSelect.innerHTML = '<option value="">Todos</option>';
            Array.from(distinctTechs).sort().forEach(val => {
                const opt = document.createElement('option');
                opt.value = val;
                opt.textContent = val;
                techSelect.appendChild(opt);
            });
            techSelect.value = currentVal;
        }

        // 3. Popula Família
        const familySelect = document.getElementById('filterProdFamily');
        if (familySelect) {
            const currentVal = familySelect.value;
            familySelect.innerHTML = '<option value="">Todos</option>';
            Array.from(distinctFamilies).sort().forEach(val => {
                const opt = document.createElement('option');
                opt.value = val;
                opt.textContent = val;
                familySelect.appendChild(opt);
            });
            familySelect.value = currentVal;
        }

        // 4. Popula IR
        const irSelect = document.getElementById('filterProdIR');
        if (irSelect) {
            const currentVal = irSelect.value;
            irSelect.innerHTML = '<option value="">Todos</option>';
            Array.from(distinctIRs).sort().forEach(val => {
                const opt = document.createElement('option');
                opt.value = val;
                opt.textContent = val;
                irSelect.appendChild(opt);
            });
            irSelect.value = currentVal;
        }
    }

    function renderUnifiedRewardsTable() {
        if (!unifiedRewardsTableBody) return;

        const qName = (filterProdName ? filterProdName.value : '').toLowerCase().trim();
        const qPrice = (filterProdPrice ? filterProdPrice.value : '').toLowerCase().trim();
        const qType = (filterProdType ? filterProdType.value : '');
        const qTech = (filterProdTech ? filterProdTech.value : '');
        const qFamily = (filterProdFamily ? filterProdFamily.value : '');
        const qIR = (filterProdIR ? filterProdIR.value : '');
        const qPoints = (filterProdPoints ? filterProdPoints.value : '').toLowerCase().trim();

        // Filtra lista global
        filteredRewardsList = adminPremiosConfig.filter(item => {
            if (qName && !(item.nome || '').toLowerCase().includes(qName)) return false;
            if (qPrice && !String(item.valor || '').toLowerCase().includes(qPrice)) return false;
            if (qType && item.tipo !== qType) return false;
            if (qTech && item.tecnologia !== qTech) return false;
            if (qFamily && item.familia !== qFamily) return false;
            if (qIR && item.ir !== qIR) return false;
            if (qPoints && !String(item.pontos || '').toLowerCase().includes(qPoints)) return false;
            return true;
        });

        // Paginação
        const totalPages = Math.ceil(filteredRewardsList.length / rewardsItemsPerPage) || 1;
        if (currentRewardsPage > totalPages) currentRewardsPage = totalPages;
        if (currentRewardsPage < 1) currentRewardsPage = 1;

        if (pageIndicator) {
            pageIndicator.textContent = `Página ${currentRewardsPage} de ${totalPages} (Total: ${filteredRewardsList.length} itens)`;
        }
        if (btnPrevPage) btnPrevPage.disabled = currentRewardsPage === 1;
        if (btnNextPage) btnNextPage.disabled = currentRewardsPage === totalPages;

        const startIndex = (currentRewardsPage - 1) * rewardsItemsPerPage;
        const paginated = filteredRewardsList.slice(startIndex, startIndex + rewardsItemsPerPage);

        unifiedRewardsTableBody.innerHTML = '';

        if (paginated.length === 0) {
            unifiedRewardsTableBody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--text-muted); padding: 30px 0;">Nenhum produto correspondente aos filtros.</td></tr>`;
            return;
        }

        paginated.forEach((item, index) => {
            const actualIndexInGlobal = adminPremiosConfig.findIndex(p => p.id === item.id);
            const tr = document.createElement('tr');
            
            const isChecked = selectedRewardIds.has(item.id);

            tr.innerHTML = `
                <td style="text-align: center;"><input type="checkbox" class="select-prod-checkbox" data-id="${item.id}" ${isChecked ? 'checked' : ''} style="transform: scale(1.2); cursor: pointer;" /></td>
                <td><strong>${escapeHtml(item.nome)}</strong></td>
                <td>R$ ${Number(item.valor || 0).toFixed(2)}</td>
                <td><span class="store-badge" style="margin-top:0; font-weight:700; background:rgba(255,255,255,0.05); color:#fff; border:1px solid rgba(255,255,255,0.1);">${escapeHtml(item.tipo || 'Lente')}</span></td>
                <td>${escapeHtml(item.tecnologia || 'Nenhum')}</td>
                <td>${escapeHtml(item.familia || 'N/A')}</td>
                <td><code>${escapeHtml(item.ir || 'N/A')}</code></td>
                <td><strong>${item.pontos || 0} / R$ ${((item.pontos || 0) * valorPontoConfig).toFixed(2)}</strong></td>
                <td style="text-align: center;"><input type="checkbox" class="toggle-permitido-checkbox" data-id="${item.id}" ${item.permitido !== false ? 'checked' : ''} style="transform: scale(1.1); cursor: pointer;" /></td>
                <td style="text-align: center; white-space: nowrap;">
                    <button type="button" class="icon-btn btn-edit-reward-config" data-index="${actualIndexInGlobal}" title="Editar Produto" style="background:none; border:none; color:var(--gold-light); cursor:pointer; font-size:14px; margin-right:8px; padding:2px;">✏️</button>
                    <button type="button" class="icon-btn btn-delete-reward-config" data-id="${item.id}" data-name="${escapeHtml(item.nome)}" title="Excluir Produto" style="background:none; border:none; color:#f87171; cursor:pointer; font-size:14px; padding:2px;">🗑️</button>
                </td>
            `;

            // Vincular checkbox
            const chk = tr.querySelector('.select-prod-checkbox');
            if (chk) {
                chk.addEventListener('change', (e) => {
                    if (e.target.checked) {
                        selectedRewardIds.add(item.id);
                    } else {
                        selectedRewardIds.delete(item.id);
                        if (selectAllProducts) selectAllProducts.checked = false;
                    }
                });
            }

            // Vincular checkbox Permitido/Ativo
            const chkPermitido = tr.querySelector('.toggle-permitido-checkbox');
            if (chkPermitido) {
                chkPermitido.addEventListener('change', (e) => {
                    toggleProductPermitido(item.id, e.target.checked);
                });
            }

            unifiedRewardsTableBody.appendChild(tr);
        });

        // Vincular cliques de edição
        unifiedRewardsTableBody.querySelectorAll('.btn-edit-reward-config').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.getAttribute('data-index'));
                startEditingRewardConfig(idx);
            });
        });

        // Vincular cliques de exclusão
        unifiedRewardsTableBody.querySelectorAll('.btn-delete-reward-config').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const name = btn.getAttribute('data-name');
                deleteRewardConfigItem(id, name);
            });
        });
    }

    async function toggleProductPermitido(id, isChecked) {
        const item = adminPremiosConfig.find(p => p.id === id);
        if (!item) return;
        
        item.permitido = isChecked;
        localStorage.setItem('personality_premios_config', JSON.stringify(adminPremiosConfig));
        
        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        const configTable = localStorage.getItem('personality_sb_premios_config_table') || 'premios_config_personality';
        
        if (url && key && id && !id.startsWith('def-') && id.length > 8) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const endpoint = `${cleanUrl}/rest/v1/${configTable}?id=eq.${encodeURIComponent(id)}`;
                await fetch(endpoint, {
                    method: 'PATCH',
                    headers: {
                        'apikey': key,
                        'Authorization': `Bearer ${key}`,
                        'Content-Type': 'application/json',
                        'Prefer': 'return=minimal'
                    },
                    body: JSON.stringify({ permitido: isChecked })
                });
            } catch (err) {
                console.error("Erro ao atualizar status permitido no Supabase:", err);
            }
        }
        
        // Atualiza os seletores de liberação inline
        initAuthFiltersAndProducts();
    }

    async function toggleSelectedProductsPermitido(isChecked) {
        if (selectedRewardIds.size === 0) {
            alert("Nenhum produto selecionado! Marque os checkboxes da coluna da esquerda para selecionar os produtos.");
            return;
        }

        if (!confirm(`Deseja realmente ${isChecked ? 'ativar' : 'desativar'} a liberação de pontuação para os ${selectedRewardIds.size} produtos selecionados?`)) {
            return;
        }

        // Atualiza na memória local
        adminPremiosConfig.forEach(p => {
            if (selectedRewardIds.has(p.id)) {
                p.permitido = isChecked;
            }
        });
        localStorage.setItem('personality_premios_config', JSON.stringify(adminPremiosConfig));

        // Atualiza no Supabase
        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        const configTable = localStorage.getItem('personality_sb_premios_config_table') || 'premios_config_personality';

        const idsToUpdate = Array.from(selectedRewardIds);
        const dbIdsToUpdate = idsToUpdate.filter(id => id && !id.startsWith('def-') && id.length > 8);

        if (url && key && dbIdsToUpdate.length > 0) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const endpoint = `${cleanUrl}/rest/v1/${configTable}?id=in.(${dbIdsToUpdate.map(id => `"${id}"`).join(',')})`;
                await fetch(endpoint, {
                    method: 'PATCH',
                    headers: {
                        'apikey': key,
                        'Authorization': `Bearer ${key}`,
                        'Content-Type': 'application/json',
                        'Prefer': 'return=minimal'
                    },
                    body: JSON.stringify({ permitido: isChecked })
                });
            } catch (err) {
                console.error("Erro ao atualizar produtos em lote no Supabase:", err);
            }
        }

        // Limpa seleção e atualiza
        selectedRewardIds.clear();
        if (selectAllProducts) selectAllProducts.checked = false;
        renderUnifiedRewardsTable();
        initAuthFiltersAndProducts();
        alert(`Produtos selecionados foram ${isChecked ? 'ativados' : 'desativados'} com sucesso!`);
    }

    async function toggleAllProductsPermitido(isChecked) {
        if (!confirm(`Deseja realmente ${isChecked ? 'ativar' : 'desativar'} a liberação de pontuação para TODOS os produtos da base?`)) {
            return;
        }

        // Atualiza todos na memória local
        adminPremiosConfig.forEach(p => {
            p.permitido = isChecked;
        });
        localStorage.setItem('personality_premios_config', JSON.stringify(adminPremiosConfig));

        // Atualiza no Supabase
        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        const configTable = localStorage.getItem('personality_sb_premios_config_table') || 'premios_config_personality';

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const endpoint = `${cleanUrl}/rest/v1/${configTable}?id=not.is.null`;
                await fetch(endpoint, {
                    method: 'PATCH',
                    headers: {
                        'apikey': key,
                        'Authorization': `Bearer ${key}`,
                        'Content-Type': 'application/json',
                        'Prefer': 'return=minimal'
                    },
                    body: JSON.stringify({ permitido: isChecked })
                });
            } catch (err) {
                console.error("Erro ao atualizar todos os produtos para permitido no Supabase:", err);
            }
        }

        // Limpa seleção e atualiza
        selectedRewardIds.clear();
        if (selectAllProducts) selectAllProducts.checked = false;
        renderUnifiedRewardsTable();
        initAuthFiltersAndProducts();
        alert(`Todos os produtos foram ${isChecked ? 'ativados' : 'desativados'} com sucesso!`);
    }

    // Vincular filtros
    [filterProdName, filterProdPrice, filterProdType, filterProdTech, filterProdFamily, filterProdIR, filterProdPoints].forEach(el => {
        if (el) {
            el.addEventListener('input', () => {
                currentRewardsPage = 1;
                renderUnifiedRewardsTable();
            });
            if (el.tagName === 'SELECT') {
                el.addEventListener('change', () => {
                    currentRewardsPage = 1;
                    renderUnifiedRewardsTable();
                });
            }
        }
    });

    // Vincular limpar filtros
    if (btnClearFilters) {
        btnClearFilters.addEventListener('click', () => {
            if (filterProdName) filterProdName.value = '';
            if (filterProdPrice) filterProdPrice.value = '';
            if (filterProdType) filterProdType.value = '';
            if (filterProdTech) filterProdTech.value = '';
            if (filterProdFamily) filterProdFamily.value = '';
            if (filterProdIR) filterProdIR.value = '';
            if (filterProdPoints) filterProdPoints.value = '';
            
            currentRewardsPage = 1;
            renderUnifiedRewardsTable();
        });
    }

    // Vincular select all
    if (selectAllProducts) {
        selectAllProducts.addEventListener('change', (e) => {
            const checked = e.target.checked;
            const checkBoxes = unifiedRewardsTableBody.querySelectorAll('.select-prod-checkbox');
            checkBoxes.forEach(cb => {
                const id = cb.getAttribute('data-id');
                cb.checked = checked;
                if (checked) {
                    selectedRewardIds.add(id);
                } else {
                    selectedRewardIds.delete(id);
                }
            });
        });
    }

    if (btnActivateBulkRewards) {
        btnActivateBulkRewards.addEventListener('click', () => {
            toggleSelectedProductsPermitido(true);
        });
    }

    if (btnActivateAllRewards) {
        btnActivateAllRewards.addEventListener('click', () => {
            toggleAllProductsPermitido(true);
        });
    }

    if (btnDeactivateBulkRewards) {
        btnDeactivateBulkRewards.addEventListener('click', () => {
            toggleSelectedProductsPermitido(false);
        });
    }

    if (btnDeactivateAllRewards) {
        btnDeactivateAllRewards.addEventListener('click', () => {
            toggleAllProductsPermitido(false);
        });
    }

    // Vincular paginação
    if (btnPrevPage) {
        btnPrevPage.addEventListener('click', () => {
            if (currentRewardsPage > 1) {
                currentRewardsPage--;
                renderUnifiedRewardsTable();
            }
        });
    }
    if (btnNextPage) {
        btnNextPage.addEventListener('click', () => {
            const totalPages = Math.ceil(filteredRewardsList.length / rewardsItemsPerPage) || 1;
            if (currentRewardsPage < totalPages) {
                currentRewardsPage++;
                renderUnifiedRewardsTable();
            }
        });
    }

    // Aplicar Regra de Pontos em Lote
    if (btnApplyBulkPoints && bulkPointsInput) {
        btnApplyBulkPoints.addEventListener('click', async () => {
            const pts = parseInt(bulkPointsInput.value);
            if (isNaN(pts) || pts < 0) {
                alert('Por favor, informe uma pontuação válida (número maior ou igual a 0).');
                return;
            }
            if (selectedRewardIds.size === 0) {
                alert('Nenhum produto selecionado! Marque os checkboxes da tabela.');
                return;
            }

            if (!confirm(`Deseja aplicar a pontuação de ${pts} Pts a todos os ${selectedRewardIds.size} produtos selecionados?`)) return;

            // Atualiza em memória local
            adminPremiosConfig.forEach(item => {
                if (selectedRewardIds.has(item.id)) {
                    item.pontos = pts;
                }
            });

            const itemsToSave = adminPremiosConfig.filter(item => selectedRewardIds.has(item.id));

            const url = getSupabaseUrl();
            const key = getSupabaseKey();
            const configTable = localStorage.getItem('personality_sb_premios_config_table') || 'premios_config_personality';

            if (url && key && itemsToSave.length > 0) {
                try {
                    const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                    const endpoint = `${cleanUrl}/rest/v1/${configTable}`;

                    // Formata o payload completo
                    const payloadExtended = itemsToSave.map(item => {
                        const obj = {
                            categoria: item.categoria,
                            nome: item.nome,
                            valor: Number(item.valor) || 0,
                            pontos: Number(item.pontos) || 0,
                            tipo: item.tipo,
                            tecnologia: item.tecnologia,
                            familia: item.familia,
                            ir: item.ir
                        };
                        if (item.id && !item.id.startsWith('def-') && item.id.length > 8) {
                            obj.id = item.id;
                        }
                        return obj;
                    });

                    // 1. Tenta fazer UPSERT em lote com colunas estendidas
                    let response = await fetch(endpoint, {
                        method: 'POST',
                        headers: {
                            'apikey': key,
                            'Authorization': `Bearer ${key}`,
                            'Content-Type': 'application/json',
                            'Prefer': 'resolution=merge-duplicates'
                        },
                        body: JSON.stringify(payloadExtended)
                    });

                    // 2. Se falhar com 400 (novas colunas não existem), tenta com colunas padrão
                    if (!response.ok && response.status === 400) {
                        console.warn("Falha no upsert estendido. Tentando com colunas padrão...");
                        const payloadStandard = itemsToSave.map(item => {
                            const obj = {
                                categoria: item.categoria,
                                nome: item.nome,
                                valor: Number(item.valor) || 0,
                                pontos: Number(item.pontos) || 0
                            };
                            if (item.id && !item.id.startsWith('def-') && item.id.length > 8) {
                                obj.id = item.id;
                            }
                            return obj;
                        });

                        response = await fetch(endpoint, {
                            method: 'POST',
                            headers: {
                                'apikey': key,
                                'Authorization': `Bearer ${key}`,
                                'Content-Type': 'application/json',
                                'Prefer': 'resolution=merge-duplicates'
                            },
                            body: JSON.stringify(payloadStandard)
                        });
                    }

                    if (!response.ok) {
                        const errorText = await response.text();
                        throw new Error(errorText || 'Erro no batch upsert.');
                    }
                } catch (error) {
                    console.error("Erro ao salvar pontos em lote no Supabase:", error);
                    alert("Erro ao sincronizar com o Supabase. As alterações foram salvas localmente.");
                }
            }

            localStorage.setItem('personality_premios_config', JSON.stringify(adminPremiosConfig));
            alert('Pontuação em lote aplicada com sucesso!');
            bulkPointsInput.value = '';
            selectedRewardIds.clear();
            if (selectAllProducts) selectAllProducts.checked = false;
            renderUnifiedRewardsTable();
        });
    }

    // Gerar PDF da Seleção
    if (btnPrintSelectedRewards) {
        btnPrintSelectedRewards.addEventListener('click', () => {
            let itemsToPrint = [];
            if (selectedRewardIds.size > 0) {
                itemsToPrint = adminPremiosConfig.filter(p => selectedRewardIds.has(p.id));
            } else {
                itemsToPrint = filteredRewardsList;
            }

            if (itemsToPrint.length === 0) {
                alert('Nenhum produto disponível para gerar PDF!');
                return;
            }

            generateRewardsPDF(itemsToPrint);
        });
    }

    // Excluir Prêmios em Lote (v3.82)
    if (btnDeleteBulkRewards) {
        btnDeleteBulkRewards.addEventListener('click', async () => {
            if (selectedRewardIds.size === 0) {
                alert('Nenhum produto selecionado! Marque os checkboxes da tabela.');
                return;
            }

            if (!confirm(`Deseja realmente remover os ${selectedRewardIds.size} produtos selecionados? Esta ação é irreversível!`)) {
                return;
            }

            const url = getSupabaseUrl();
            const key = getSupabaseKey();
            const configTable = localStorage.getItem('personality_sb_premios_config_table') || 'premios_config_personality';

            const idsToDelete = Array.from(selectedRewardIds);
            const dbIdsToDelete = idsToDelete.filter(id => id && !id.startsWith('def-') && id.length > 8);

            if (url && key && dbIdsToDelete.length > 0) {
                try {
                    const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                    const endpoint = `${cleanUrl}/rest/v1/${configTable}?id=in.(${dbIdsToDelete.map(id => `"${id}"`).join(',')})`;
                    const res = await fetch(endpoint, {
                        method: 'DELETE',
                        headers: {
                            'apikey': key,
                            'Authorization': `Bearer ${key}`
                        }
                    });
                    if (!res.ok) {
                        throw new Error('Falha ao excluir itens selecionados no Supabase.');
                    }
                } catch (err) {
                    console.error("Erro na exclusão em lote no Supabase:", err);
                    alert("Ocorreu um erro ao excluir online. Alguns itens podem ter sido mantidos localmente.");
                }
            }

            // Remove da memória local
            adminPremiosConfig = adminPremiosConfig.filter(item => !selectedRewardIds.has(item.id));
            localStorage.setItem('personality_premios_config', JSON.stringify(adminPremiosConfig));

            alert('Exclusão em lote concluída com sucesso!');
            selectedRewardIds.clear();
            if (selectAllProducts) selectAllProducts.checked = false;
            populateFilterOptions();
            renderUnifiedRewardsTable();
        });
    }

    // Deletar Toda a Base de Prêmios (v3.82)
    if (btnClearAllRewards) {
        btnClearAllRewards.addEventListener('click', async () => {
            if (!confirm("⚠️ ATENÇÃO: Você está prestes a DELETAR TODA A BASE de produtos e prêmios configurados!\n\nEsta ação é definitiva e removerá todos os itens do banco de dados online e local. Deseja continuar?")) {
                return;
            }

            if (!confirm("🚨 CONFIRMAÇÃO FINAL: Confirmar exclusão definitiva de todo o catálogo de prêmios?")) {
                return;
            }

            const url = getSupabaseUrl();
            const key = getSupabaseKey();
            const configTable = localStorage.getItem('personality_sb_premios_config_table') || 'premios_config_personality';

            if (url && key) {
                try {
                    const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                    // Deleta todas as linhas do banco (filtro id=not.is.null)
                    const endpoint = `${cleanUrl}/rest/v1/${configTable}?id=not.is.null`;
                    const res = await fetch(endpoint, {
                        method: 'DELETE',
                        headers: {
                            'apikey': key,
                            'Authorization': `Bearer ${key}`
                        }
                    });
                    if (!res.ok) {
                        throw new Error('Falha ao limpar a tabela no Supabase.');
                    }
                } catch (err) {
                    console.error("Erro ao deletar base online:", err);
                    alert("Ocorreu um erro ao excluir no Supabase. A base local foi limpa.");
                }
            }

            // Limpa a memória local
            adminPremiosConfig = [];
            localStorage.setItem('personality_premios_config', JSON.stringify(adminPremiosConfig));

            alert('Base de prêmios deletada com sucesso!');
            selectedRewardIds.clear();
            if (selectAllProducts) selectAllProducts.checked = false;
            populateFilterOptions();
            renderUnifiedRewardsTable();
        });
    }

    // Vincular Refresh de Prêmios (v3.82)
    if (btnRefreshRewards) {
        btnRefreshRewards.addEventListener('click', async () => {
            btnRefreshRewards.disabled = true;
            btnRefreshRewards.innerHTML = '🔄 Atualizando...';
            try {
                await loadRewardsConfig();
                alert('Catálogo de prêmios atualizado com sucesso a partir do banco de dados!');
            } catch (err) {
                console.error("Erro no refresh do catálogo:", err);
            } finally {
                btnRefreshRewards.disabled = false;
                btnRefreshRewards.innerHTML = '🔄 Atualizar';
            }
        });
    }

    // Vincular salvamento do valor do ponto (v3.82)
    if (btnSavePointsCashValue && pointsCashValueInput) {
        btnSavePointsCashValue.addEventListener('click', async () => {
            const val = parseFloat(pointsCashValueInput.value);
            if (isNaN(val) || val < 0) {
                alert("Por favor, insira um valor válido para o ponto (ex: 0.10).");
                return;
            }
            btnSavePointsCashValue.disabled = true;
            btnSavePointsCashValue.innerHTML = 'Salvando...';
            try {
                await saveGeneralConfig(val);
                alert(`Sucesso! O valor do ponto foi configurado para R$ ${val.toFixed(2)} e todos os relatórios foram atualizados.`);
            } catch (err) {
                console.error(err);
            } finally {
                btnSavePointsCashValue.disabled = false;
                btnSavePointsCashValue.innerHTML = 'Salvar R$ 💾';
            }
        });
    }

    function generateRewardsPDF(items) {
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            alert('Por favor, permita pop-ups para abrir a versão de impressão!');
            return;
        }

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <title>Tabela de Prêmios - Personality Lenses</title>
                <style>
                    @page { size: A4 portrait; margin: 12mm 12mm 15mm 12mm; }
                    * { box-sizing: border-box; }
                    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 0; color: #1a1a1a; margin: 0; background: #fff; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #c5a85c; padding-bottom: 12px; margin-bottom: 20px; break-inside: avoid; page-break-inside: avoid; }
                    .header h1 { font-size: 22px; color: #c5a85c; margin: 0; text-transform: uppercase; font-weight: 800; }
                    .header span { font-size: 11px; color: #666; }
                    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                    thead { display: table-header-group; }
                    tbody { display: table-row-group; }
                    tr { break-inside: avoid !important; page-break-inside: avoid !important; }
                    th, td { border: 1px solid #ddd; padding: 9px 12px; text-align: left; font-size: 11px; }
                    th { background-color: #f5f5f7; color: #333; font-weight: bold; text-transform: uppercase; }
                    tr:nth-child(even) { background-color: #fafafa; }
                    .pts-column { font-weight: bold; color: #c5a85c; }
                    .footer { margin-top: 30px; font-size: 10px; color: #777; text-align: center; border-top: 1px solid #eee; padding-top: 12px; break-inside: avoid; page-break-inside: avoid; }
                    @media print {
                        body { padding: 0; }
                        .no-print { display: none; }
                        .header, .footer, tr { break-inside: avoid !important; page-break-inside: avoid !important; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <div>
                        <h1>Catálogo de Prêmios</h1>
                        <span>Personality Lenses - Tabela Oficial de Incentivo a Vendas</span>
                    </div>
                    <div>
                        <span>Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}</span>
                    </div>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>Produto (Nome)</th>
                            <th>Preço de Referência (R$)</th>
                            <th>Tipo</th>
                            <th>Tecnologia</th>
                            <th>Família</th>
                            <th>Índice (IR)</th>
                            <th>Pontuação da Campanha</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${items.map(item => `
                            <tr>
                                <td><strong>${escapeHtml(item.nome)}</strong></td>
                                <td>R$ ${Number(item.valor || 0).toFixed(2)}</td>
                                <td>${escapeHtml(item.tipo || 'Lente')}</td>
                                <td>${escapeHtml(item.tecnologia || 'Nenhum')}</td>
                                <td>${escapeHtml(item.familia || 'N/A')}</td>
                                <td><code>${escapeHtml(item.ir || 'N/A')}</code></td>
                                <td class="pts-column">${item.pontos || 0} Pts</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                <div class="footer">
                    Documento interno de controle de pontuação da campanha de vendas. Gerado eletronicamente por Personality Lenses.
                </div>
                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(() => { window.close(); }, 500);
                    }
                </script>
            </body>
            </html>
        `;
        printWindow.document.write(html);
        printWindow.document.close();
    }

    async function saveAllRewardsToSupabase() {
        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        const configTable = localStorage.getItem('personality_sb_premios_config_table') || 'premios_config_personality';
        
        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                for (const item of adminPremiosConfig) {
                    const payload = {
                        categoria: item.categoria,
                        nome: item.nome,
                        pontos: item.pontos,
                        valor: item.valor,
                        tipo: item.tipo,
                        tecnologia: item.tecnologia,
                        familia: item.familia,
                        ir: item.ir
                    };
                    
                    let endpoint = `${cleanUrl}/rest/v1/${configTable}`;
                    let method = 'POST';
                    
                    if (item.id && !item.id.startsWith('def-') && item.id.length > 8) {
                        endpoint = `${cleanUrl}/rest/v1/${configTable}?id=eq.${item.id}`;
                        method = 'PATCH';
                    } else {
                        // Tenta achar por nome e categoria no Supabase
                        const checkRes = await fetch(`${cleanUrl}/rest/v1/${configTable}?nome=eq.${encodeURIComponent(item.nome)}&categoria=eq.${item.categoria}`, {
                            method: 'GET',
                            headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                        });
                        if (checkRes.ok) {
                            const existing = await checkRes.json();
                            if (existing && existing.length > 0) {
                                endpoint = `${cleanUrl}/rest/v1/${configTable}?id=eq.${existing[0].id}`;
                                method = 'PATCH';
                                item.id = existing[0].id;
                            }
                        }
                    }
                    
                    const response = await fetch(endpoint, {
                        method: method,
                        headers: {
                            'apikey': key,
                            'Authorization': `Bearer ${key}`,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(payload)
                    });
                    
                    // Fallback para tabela Supabase antiga
                    if (!response.ok && response.status === 400) {
                        const standardPayload = {
                            categoria: item.categoria,
                            nome: item.nome,
                            pontos: item.pontos,
                            valor: item.valor
                        };
                        await fetch(endpoint, {
                            method: method,
                            headers: {
                                'apikey': key,
                                'Authorization': `Bearer ${key}`,
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify(standardPayload)
                        });
                    }
                }
            } catch (error) {
                console.error("Erro ao salvar lote no Supabase:", error);
            }
        }
        localStorage.setItem('personality_premios_config', JSON.stringify(adminPremiosConfig));
    }

    function startEditingRewardConfig(index) {
        editingProductIndex = index;
        const item = adminPremiosConfig[index];
        
        document.getElementById('newProdName').value = item.nome || '';
        document.getElementById('newProdValue').value = item.valor || 0;
        document.getElementById('newProdType').value = item.tipo || 'Multifocal';
        document.getElementById('newProdTech').value = item.tecnologia || '';
        document.getElementById('newProdFamily').value = item.familia || '';
        document.getElementById('newProdIR').value = item.ir || '';
        document.getElementById('newProdPoints').value = item.pontos || 0;

        const submitBtn = document.getElementById('btnSubmitRewardForm');
        if (submitBtn) {
            submitBtn.innerHTML = 'Salvar Alterações 💾';
            submitBtn.style.background = 'var(--gold-light)';
            submitBtn.style.color = '#000';
        }
        
        const titleEl = document.getElementById('manualRewardTitle');
        if (titleEl) {
            titleEl.innerHTML = `✏️ Editar Produto: <span class="gold-text">${escapeHtml(item.nome)}</span>`;
        }

        // Scroll para o formulário
        const formEl = document.getElementById('addRewardProductForm');
        if (formEl) formEl.scrollIntoView({ behavior: 'smooth' });
    }

    async function deleteRewardConfigItem(id, name) {
        if (!confirm(`Deseja realmente remover o produto "${name}" da lista de prêmios?`)) return;

        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        const configTable = localStorage.getItem('personality_sb_premios_config_table') || 'premios_config_personality';

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                // Se tiver id válido (não default/local), deleta por id
                if (id && !id.startsWith('def-') && id.length > 8) {
                    const res = await fetch(`${cleanUrl}/rest/v1/${configTable}?id=eq.${id}`, {
                        method: 'DELETE',
                        headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                    });
                    if (!res.ok) throw new Error('Falha ao excluir no Supabase por ID.');
                } else {
                    // Fallback para deletar por nome e categoria
                    const item = adminPremiosConfig.find(p => p.id === id);
                    if (item) {
                        const res = await fetch(`${cleanUrl}/rest/v1/${configTable}?nome=eq.${encodeURIComponent(item.nome)}&categoria=eq.${item.categoria}`, {
                            method: 'DELETE',
                            headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                        });
                        if (!res.ok) throw new Error('Falha ao excluir no Supabase por nome.');
                    }
                }
            } catch (err) {
                console.error(err);
            }
        }
        
        adminPremiosConfig = adminPremiosConfig.filter(item => item.id !== id);
        localStorage.setItem('personality_premios_config', JSON.stringify(adminPremiosConfig));
        alert('Produto removido com sucesso!');
        loadRewardsConfig();
    }

    function downloadRewardCSVTemplate() {
        const headers = ["Produto", "Preço", "Tipo", "Tecnologia", "Família", "IR"];
        const rows = [
            ["Gold Design IA 1.67", "150.00", "Multifocal", "Transitions", "Linha IA", "1.67"],
            ["Antirreflexo Premium (Super Clean)", "60.00", "Antirreflexo", "Nenhum", "Linha Tradicional", "N/A"]
        ];
        
        let csvContent = "\ufeff"; // BOM para Excel
        csvContent += headers.join(";") + "\n";
        rows.forEach(row => {
            csvContent += row.join(";") + "\n";
        });
        
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", "modelo_importacao_premios_lentes.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    async function processRewardCSV(text) {
        // Remove Byte Order Mark (BOM) se presente
        const cleanText = text.replace(/^\ufeff/, "");
        const lines = cleanText.split(/\r?\n/);
        if (lines.length < 2) {
            alert("A planilha está vazia ou inválida!");
            return;
        }

        // Identifica o delimitador verificando qual caractere divide a linha em mais colunas
        const firstLine = lines[0];
        const candidates = [";", ",", "\t", "|"];
        let delimiter = ";";
        let maxCols = 0;
        candidates.forEach(cand => {
            const cols = firstLine.split(cand);
            if (cols.length > maxCols) {
                maxCols = cols.length;
                delimiter = cand;
            }
        });

        const headers = firstLine.split(delimiter).map(h => {
            // Remove aspas, espaços extras e caracteres Unicode não-imprimíveis ocultos (como BOMs adicionais)
            return h.replace(/[\u200B-\u200D\uFEFF\u00A0]/g, "")
                    .trim()
                    .replace(/^"|"$/g, '')
                    .toLowerCase();
        });
        
        // Mapeamento das colunas (robusto usando prefixos/substrings para contornar falhas de encoding)
        const idxProd = headers.findIndex(h => h.includes("prod") || h.includes("lent") || h.includes("nome"));
        const idxPreco = headers.findIndex(h => h.includes("pre") || h.includes("val") || h.includes("r$") || h.includes("preo"));
        const idxPontos = headers.findIndex(h => h.includes("ponto") || h.includes("pto") || h.includes("pts") || h.includes("score"));
        const idxTipo = headers.findIndex(h => h.includes("tip"));
        const idxTecnologia = headers.findIndex(h => h.includes("tec") || h.includes("tech"));
        const idxFamilia = headers.findIndex(h => h.includes("fam"));
        const idxIR = headers.findIndex(h => h.includes("ir") || h.includes("ref") || h.includes("ind"));

        if (idxProd === -1 || idxPreco === -1) {
            alert(`As colunas 'Produto' e 'Preço' são obrigatórias na planilha!\n\nCabeçalhos identificados na planilha: ${JSON.stringify(headers)}\nDelimitador detectado: "${delimiter}"\nPrimeira linha lida: "${firstLine}"`);
            return;
        }

        const toInsert = [];
        const toUpdate = [];
        const localPremiosMap = new Map();

        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;

            const cols = line.split(delimiter).map(c => c.trim().replace(/^"|"$/g, ''));
            if (cols.length < 2) continue;

            const nome = cols[idxProd];
            if (!nome || nome.toLowerCase() === "produto" || nome.trim() === "") continue;

            const precoRaw = cols[idxPreco] || "0";
            // Remove R$, espaços e qualquer caractere que não seja número, ponto ou vírgula
            let cleanPreco = precoRaw.replace(/[^\d.,]/g, "").trim();
            
            let preco = 0;
            if (cleanPreco) {
                // Se tem vírgula e ponto, remove o ponto e troca a vírgula por ponto (ex: 1.250,50 -> 1250.50)
                if (cleanPreco.includes(",") && cleanPreco.includes(".")) {
                    cleanPreco = cleanPreco.replace(/\./g, "").replace(",", ".");
                } else if (cleanPreco.includes(",")) {
                    // Se só tem vírgula, troca por ponto (ex: 1250,50 -> 1250.50)
                    cleanPreco = cleanPreco.replace(",", ".");
                } else if (cleanPreco.includes(".")) {
                    // Se só tem ponto: verifica se é separador de milhar (ex: 10.136 -> 10136)
                    const parts = cleanPreco.split(".");
                    if (parts[parts.length - 1].length === 3) {
                        cleanPreco = cleanPreco.replace(/\./g, "");
                    }
                }
                preco = parseFloat(cleanPreco) || 0;
            }
            
            const tipo = idxTipo !== -1 ? cols[idxTipo] : "Multifocal";
            const tecnologia = idxTecnologia !== -1 ? cols[idxTecnologia] : "Nenhum";
            const familia = idxFamilia !== -1 ? cols[idxFamilia] : "N/A";
            const ir = idxIR !== -1 ? cols[idxIR] : "N/A";

            // Se for "Antirreflexo" (case insensitive), categoria = "antirreflexo", caso contrário "lente"
            const categoria = (tipo.toLowerCase() === "antirreflexo") ? "antirreflexo" : "lente";

            // Determina pontos da campanha
            let pontos = 0;
            if (idxPontos !== -1 && cols[idxPontos]) {
                const parsedPts = parseInt(cols[idxPontos].replace(/\D/g, ''));
                if (!isNaN(parsedPts) && parsedPts <= 150) {
                    pontos = parsedPts;
                }
            }
            if (pontos === 0 && categoria !== 'antirreflexo') {
                const normTipo = normalizeProductType(tipo || nome);
                if (normTipo === 'Multifocal' || normTipo === 'Office' || nome.toUpperCase().startsWith('PR ') || nome.toUpperCase().startsWith('OC ')) {
                    pontos = 30;
                } else if (normTipo === 'Lente Pronta' || normTipo === 'Visão Simples' || nome.toUpperCase().startsWith('LP ') || nome.toUpperCase().startsWith('VS ')) {
                    pontos = 15;
                } else if (normTipo === 'Bifocal') {
                    pontos = 20;
                } else {
                    pontos = 15;
                }
            }

            const keyMap = `${categoria}_${nome.toLowerCase()}`;
            localPremiosMap.set(keyMap, {
                categoria,
                nome,
                valor: preco,
                pontos: pontos,
                tipo,
                tecnologia,
                familia,
                ir
            });
        }

        if (localPremiosMap.size === 0) {
            alert("Nenhum produto válido encontrado na planilha!");
            return;
        }

        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        const configTable = localStorage.getItem('personality_sb_premios_config_table') || 'premios_config_personality';

        const allItemsToUpsert = Array.from(localPremiosMap.values());

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const endpoint = `${cleanUrl}/rest/v1/${configTable}?on_conflict=nome`;

                // Formata o payload completo para as colunas estendidas
                const payloadExtended = allItemsToUpsert.map(item => ({
                    categoria: item.categoria,
                    nome: item.nome,
                    valor: item.valor,
                    pontos: item.pontos,
                    tipo: item.tipo,
                    tecnologia: item.tecnologia,
                    familia: item.familia,
                    ir: item.ir
                }));

                // 1. Tenta fazer UPSERT em lote com colunas estendidas
                let response = await fetch(endpoint, {
                    method: 'POST',
                    headers: {
                        'apikey': key,
                        'Authorization': `Bearer ${key}`,
                        'Content-Type': 'application/json',
                        'Prefer': 'resolution=merge-duplicates'
                    },
                    body: JSON.stringify(payloadExtended)
                });

                // 2. Se falhar com 400 (novas colunas não existem), tenta em lote com colunas padrão
                if (!response.ok && response.status === 400) {
                    console.warn("Falha no upsert estendido. Tentando com colunas padrão...");
                    const payloadStandard = allItemsToUpsert.map(item => ({
                        categoria: item.categoria,
                        nome: item.nome,
                        valor: item.valor,
                        pontos: item.pontos
                    }));

                    response = await fetch(endpoint, {
                        method: 'POST',
                        headers: {
                            'apikey': key,
                            'Authorization': `Bearer ${key}`,
                            'Content-Type': 'application/json',
                            'Prefer': 'resolution=merge-duplicates'
                        },
                        body: JSON.stringify(payloadStandard)
                    });
                }

                if (!response.ok) {
                    const errorText = await response.text();
                    throw new Error(errorText || 'Erro no batch upsert.');
                }

                // Recarrega a lista do Supabase para atualizar a memória com IDs reais
                const getRes = await fetch(`${cleanUrl}/rest/v1/${configTable}?select=*`, {
                    method: 'GET',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });
                if (getRes.ok) {
                    const data = await getRes.json();
                    if (data && data.length > 0) {
                        adminPremiosConfig = data;
                    }
                }
            } catch (error) {
                console.error("Erro na importação em lote Supabase:", error);
                alert("Erro ao sincronizar com o Supabase. Salvando alterações localmente.");
                applyLocalUpsert(allItemsToUpsert);
            }
        } else {
            applyLocalUpsert(allItemsToUpsert);
        }

        function applyLocalUpsert(items) {
            items.forEach(item => {
                const existingIndex = adminPremiosConfig.findIndex(p => 
                    p.categoria === item.categoria && 
                    p.nome.toLowerCase() === item.nome.toLowerCase()
                );
                if (existingIndex !== -1) {
                    adminPremiosConfig[existingIndex] = {
                        ...adminPremiosConfig[existingIndex],
                        ...item
                    };
                } else {
                    adminPremiosConfig.push(item);
                }
            });
        }

        localStorage.setItem('personality_premios_config', JSON.stringify(adminPremiosConfig));
        alert(`✅ SUCESSO DE IMPORTAÇÃO!\n\nPlanilha carregada e sincronizada com êxito no banco de dados Supabase!\n\nTotal de produtos salvos: ${allItemsToUpsert.length}`);
        loadRewardsConfig();
    }

    // Carga em Massa de Catálogo Completo Personality (v3.60 / v3.86)
    const btnBulkImportCatalog = document.getElementById('btnBulkImportCatalog');
    if (btnBulkImportCatalog) {
        btnBulkImportCatalog.addEventListener('click', async () => {
            const confirmMsg = "Tem certeza que deseja importar em massa o catálogo completo de lentes e tratamentos da Personality?\n\nOs produtos serão cadastrados com 0 pontos e 0 prêmio em R$, e você poderá configurar o que pagará por produto clicando no botão Editar (✏️) na listagem abaixo.";
            if (!confirm(confirmMsg)) return;

            const catalog = [
                // Linha IA (Lentes de Inteligência Artificial)
                { categoria: 'lente', nome: 'Gold Design IA', pontos: 0, valor: 0, tipo: 'Multifocal', tecnologia: 'Inteligência Artificial', familia: 'Linha IA', ir: '1.56' },
                { categoria: 'lente', nome: 'Premium HD IA', pontos: 0, valor: 0, tipo: 'Multifocal', tecnologia: 'Inteligência Artificial', familia: 'Linha IA', ir: '1.61' },
                { categoria: 'lente', nome: 'Tecno Line IA', pontos: 0, valor: 0, tipo: 'Multifocal', tecnologia: 'Inteligência Artificial', familia: 'Linha IA', ir: '1.67' },
                { categoria: 'lente', nome: 'Gold Design Office IA', pontos: 0, valor: 0, tipo: 'Office', tecnologia: 'Inteligência Artificial', familia: 'Linha IA', ir: '1.56' },
                { categoria: 'lente', nome: 'Gold Comfort IA', pontos: 0, valor: 0, tipo: 'Multifocal', tecnologia: 'Inteligência Artificial', familia: 'Linha IA', ir: '1.50' },
                { categoria: 'lente', nome: 'Gold Premium IA', pontos: 0, valor: 0, tipo: 'Multifocal', tecnologia: 'Inteligência Artificial', familia: 'Linha IA', ir: '1.67' },

                // Linha Tradicional (Lentes Digitais/Tradicionais)
                { categoria: 'lente', nome: 'Gold Design Digital', pontos: 0, valor: 0, tipo: 'Multifocal', tecnologia: 'Digital', familia: 'Linha Tradicional', ir: '1.56' },
                { categoria: 'lente', nome: 'Premium HD Digital', pontos: 0, valor: 0, tipo: 'Multifocal', tecnologia: 'Digital', familia: 'Linha Tradicional', ir: '1.61' },
                { categoria: 'lente', nome: 'Tecno Line Digital', pontos: 0, valor: 0, tipo: 'Multifocal', tecnologia: 'Digital', familia: 'Linha Tradicional', ir: '1.67' },
                { categoria: 'lente', nome: 'Maxvision Digital', pontos: 0, valor: 0, tipo: 'Multifocal', tecnologia: 'Digital', familia: 'Linha Tradicional', ir: '1.50' },
                { categoria: 'lente', nome: 'Multi Premium', pontos: 0, valor: 0, tipo: 'Multifocal', tecnologia: 'Digital', familia: 'Linha Tradicional', ir: '1.50' },
                { categoria: 'lente', nome: 'Gold Line', pontos: 0, valor: 0, tipo: 'Multifocal', tecnologia: 'Digital', familia: 'Linha Tradicional', ir: '1.50' },
                { categoria: 'lente', nome: 'Gold Design Office', pontos: 0, valor: 0, tipo: 'Office', tecnologia: 'Digital', familia: 'Linha Tradicional', ir: '1.56' },
                { categoria: 'lente', nome: 'Gold Comfort', pontos: 0, valor: 0, tipo: 'Multifocal', tecnologia: 'Digital', familia: 'Linha Tradicional', ir: '1.50' },
                { categoria: 'lente', nome: 'Gold Premium', pontos: 0, valor: 0, tipo: 'Multifocal', tecnologia: 'Digital', familia: 'Linha Tradicional', ir: '1.67' },

                // Tratamentos (Antirreflexos)
                { categoria: 'antirreflexo', nome: 'Antirreflexo Classic', pontos: 0, valor: 0, tipo: 'Antirreflexo', tecnologia: 'Nenhum', familia: 'N/A', ir: 'N/A' },
                { categoria: 'antirreflexo', nome: 'Antirreflexo Premium (Super Clean)', pontos: 0, valor: 0, tipo: 'Antirreflexo', tecnologia: 'Nenhum', familia: 'N/A', ir: 'N/A' },
                { categoria: 'antirreflexo', nome: 'Filtro Azul (Blue Control)', pontos: 0, valor: 0, tipo: 'Antirreflexo', tecnologia: 'Filtro Azul', familia: 'N/A', ir: 'N/A' },
                { categoria: 'antirreflexo', nome: 'Fotossensível (Active Transitions)', pontos: 0, valor: 0, tipo: 'Antirreflexo', tecnologia: 'Fotossensível', familia: 'N/A', ir: 'N/A' },
                { categoria: 'antirreflexo', nome: 'Sem Antirreflexo (Básico)', pontos: 0, valor: 0, tipo: 'Antirreflexo', tecnologia: 'Nenhum', familia: 'N/A', ir: 'N/A' }
            ];

            // Filtra os itens que já existem
            const newItems = [];
            catalog.forEach(item => {
                const exists = adminPremiosConfig.some(existing => existing.nome.toLowerCase() === item.nome.toLowerCase());
                if (!exists) {
                    newItems.push(item);
                }
            });

            if (newItems.length === 0) {
                alert("Todos os produtos do catálogo já estão cadastrados na lista!");
                return;
            }

            const url = getSupabaseUrl();
            const key = getSupabaseKey();
            const configTable = localStorage.getItem('personality_sb_premios_config_table') || 'premios_config_personality';

            btnBulkImportCatalog.disabled = true;
            btnBulkImportCatalog.textContent = 'Importando... ⏳';

            if (url && key) {
                try {
                    const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                    const endpoint = `${cleanUrl}/rest/v1/${configTable}?on_conflict=nome`;
                    
                    // 1. Tenta fazer UPSERT em lote com colunas estendidas
                    let response = await fetch(endpoint, {
                        method: 'POST',
                        headers: {
                            'apikey': key,
                            'Authorization': `Bearer ${key}`,
                            'Content-Type': 'application/json',
                            'Prefer': 'resolution=merge-duplicates'
                        },
                        body: JSON.stringify(newItems)
                    });

                    // 2. Se falhar com 400 (novas colunas não existem), tenta em lote com colunas padrão
                    if (!response.ok && response.status === 400) {
                        console.warn("Falha no upsert estendido do catálogo padrão. Tentando com colunas padrão...");
                        const payloadStandard = newItems.map(item => ({
                            categoria: item.categoria,
                            nome: item.nome,
                            valor: item.valor,
                            pontos: item.pontos
                        }));

                        response = await fetch(endpoint, {
                            method: 'POST',
                            headers: {
                                'apikey': key,
                                'Authorization': `Bearer ${key}`,
                                'Content-Type': 'application/json',
                                'Prefer': 'resolution=merge-duplicates'
                            },
                            body: JSON.stringify(payloadStandard)
                        });
                    }

                    if (response.ok) {
                        alert(`${newItems.length} novos itens do catálogo importados com sucesso no Supabase!`);
                    } else {
                        throw new Error('Falha no upload do catálogo para o Supabase.');
                    }
                } catch (error) {
                    console.error(error);
                    alert("Aviso: Falha ao sincronizar catálogo online. Salvando importação localmente.");
                }
            } else {
                alert(`${newItems.length} novos itens do catálogo importados localmente!`);
            }

            // Atualiza memória local e renderiza
            adminPremiosConfig.push(...newItems);
            localStorage.setItem('personality_premios_config', JSON.stringify(adminPremiosConfig));
            
            btnBulkImportCatalog.disabled = false;
            btnBulkImportCatalog.textContent = '📦 Catálogo Padrão';

            loadRewardsConfig();
        });
    }

    // Listener para o formulário de adicionar/editar produto de prêmio
    const addRewardProductForm = document.getElementById('addRewardProductForm');
    if (addRewardProductForm) {
        addRewardProductForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const nameVal = document.getElementById('newProdName').value.trim();
            const valueVal = Number(document.getElementById('newProdValue').value);
            const tipoVal = document.getElementById('newProdType').value;
            const techVal = document.getElementById('newProdTech').value.trim() || 'Nenhum';
            const familyVal = document.getElementById('newProdFamily').value.trim() || 'N/A';
            const irVal = document.getElementById('newProdIR').value.trim() || 'N/A';
            const pointsVal = Number(document.getElementById('newProdPoints').value) || 0;

            if (!nameVal) return;

            // Define a categoria
            const categoryVal = (tipoVal.toLowerCase() === 'antirreflexo') ? 'antirreflexo' : 'lente';

            const url = getSupabaseUrl();
            const key = getSupabaseKey();
            const configTable = localStorage.getItem('personality_sb_premios_config_table') || 'premios_config_personality';

            if (editingProductIndex !== null) {
                // Modo Edição!
                const originalItem = adminPremiosConfig[editingProductIndex];
                
                // Evita duplicação se o nome mudou e já existe outro com esse novo nome
                if (originalItem.nome.toLowerCase() !== nameVal.toLowerCase()) {
                    const duplicate = adminPremiosConfig.find((item, idx) => idx !== editingProductIndex && item.nome.toLowerCase() === nameVal.toLowerCase());
                    if (duplicate) {
                        alert('Já existe outro produto cadastrado com este nome!');
                        return;
                    }
                }

                const updatedProduct = {
                    ...originalItem,
                    categoria: categoryVal,
                    nome: nameVal,
                    valor: valueVal,
                    pontos: pointsVal,
                    tipo: tipoVal,
                    tecnologia: techVal,
                    familia: familyVal,
                    ir: irVal
                };

                if (url && key) {
                    try {
                        const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                        const payload = {
                            categoria: categoryVal,
                            nome: nameVal,
                            pontos: pointsVal,
                            valor: valueVal,
                            tipo: tipoVal,
                            tecnologia: techVal,
                            familia: familyVal,
                            ir: irVal
                        };
                        
                        let endpoint = `${cleanUrl}/rest/v1/${configTable}`;
                        let method = 'POST';

                        // Se o nome mudou, atualiza usando o id ou primeiro deleta e reinsere se não tiver id
                        if (originalItem.id && !originalItem.id.startsWith('def-') && originalItem.id.length > 8) {
                            endpoint = `${cleanUrl}/rest/v1/${configTable}?id=eq.${originalItem.id}`;
                            method = 'PATCH';
                        } else {
                            // Sem id: deleta pelo nome antigo e insere o novo
                            await fetch(`${cleanUrl}/rest/v1/${configTable}?nome=eq.${encodeURIComponent(originalItem.nome)}&categoria=eq.${originalItem.categoria}`, {
                                method: 'DELETE',
                                headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                            });
                        }
                        
                        const res = await fetch(endpoint, {
                            method: method,
                            headers: {
                                'apikey': key,
                                'Authorization': `Bearer ${key}`,
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify(payload)
                        });

                        // Fallback se falhar
                        if (!res.ok && res.status === 400) {
                            const standardPayload = {
                                categoria: categoryVal,
                                nome: nameVal,
                                pontos: pointsVal,
                                valor: valueVal
                            };
                            await fetch(endpoint, {
                                method: method,
                                headers: {
                                    'apikey': key,
                                    'Authorization': `Bearer ${key}`,
                                    'Content-Type': 'application/json'
                                },
                                body: JSON.stringify(standardPayload)
                            });
                        }
                    } catch (err) {
                        console.error(err);
                    }
                }

                adminPremiosConfig[editingProductIndex] = updatedProduct;
                localStorage.setItem('personality_premios_config', JSON.stringify(adminPremiosConfig));
                
                alert('Produto editado com sucesso!');
                
                // Reseta modo edição
                editingProductIndex = null;
                const titleEl = document.getElementById('manualRewardTitle');
                if (titleEl) titleEl.innerHTML = '➕ Adicionar Novo Produto para Prêmios';

                const submitBtn = document.getElementById('btnSubmitRewardForm');
                if (submitBtn) {
                    submitBtn.innerHTML = 'Adicionar Produto ➕';
                    submitBtn.style.background = '';
                    submitBtn.style.color = '';
                }

            } else {
                // Modo Adição!
                const duplicate = adminPremiosConfig.find(item => item.nome.toLowerCase() === nameVal.toLowerCase());
                if (duplicate) {
                    alert('Já existe um produto cadastrado com este nome!');
                    return;
                }

                const newProduct = {
                    id: Math.random().toString(36).substring(2, 15),
                    categoria: categoryVal,
                    nome: nameVal,
                    pontos: pointsVal,
                    valor: valueVal,
                    tipo: tipoVal,
                    tecnologia: techVal,
                    familia: familyVal,
                    ir: irVal
                };

                if (url && key) {
                    try {
                        const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                        const payload = {
                            categoria: categoryVal,
                            nome: nameVal,
                            pontos: pointsVal,
                            valor: valueVal,
                            tipo: tipoVal,
                            tecnologia: techVal,
                            familia: familyVal,
                            ir: irVal
                        };
                        const res = await fetch(`${cleanUrl}/rest/v1/${configTable}?on_conflict=nome`, {
                            method: 'POST',
                            headers: {
                                'apikey': key,
                                'Authorization': `Bearer ${key}`,
                                'Content-Type': 'application/json',
                                'Prefer': 'resolution=merge-duplicates'
                            },
                            body: JSON.stringify(payload)
                        });
                        
                        if (!res.ok && res.status === 400) {
                            const standardPayload = {
                                categoria: categoryVal,
                                nome: nameVal,
                                pontos: pointsVal,
                                valor: valueVal
                            };
                            await fetch(`${cleanUrl}/rest/v1/${configTable}?on_conflict=nome`, {
                                method: 'POST',
                                headers: {
                                    'apikey': key,
                                    'Authorization': `Bearer ${key}`,
                                    'Content-Type': 'application/json',
                                    'Prefer': 'resolution=merge-duplicates'
                                },
                                body: JSON.stringify(standardPayload)
                            });
                        }
                    } catch (err) {
                        console.error(err);
                    }
                }

                adminPremiosConfig.push(newProduct);
                localStorage.setItem('personality_premios_config', JSON.stringify(adminPremiosConfig));
                
                alert('Produto adicionado com sucesso!');
            }

            addRewardProductForm.reset();
            loadRewardsConfig();
        });
    }

    // Sugere Pontos com base no Tipo de Produto no modo Adição (v4.01)
    const newProdType = document.getElementById('newProdType');
    const newProdPoints = document.getElementById('newProdPoints');
    if (newProdType && newProdPoints) {
        newProdType.addEventListener('change', () => {
            if (editingProductIndex === null) {
                const norm = normalizeProductType(newProdType.value);
                if (norm === 'Antirreflexo') newProdPoints.value = 0;
                else if (norm === 'Multifocal' || norm === 'Office') newProdPoints.value = 30;
                else if (norm === 'Visão Simples' || norm === 'Lente Pronta') newProdPoints.value = 15;
                else if (norm === 'Bifocal') newProdPoints.value = 20;
                else newProdPoints.value = 15;
            }
        });
    }

    // Vincula botões de download e upload de planilha modelo
    const btnDownloadTemplateReward = document.getElementById('btnDownloadTemplateReward');
    const btnUploadTemplateReward = document.getElementById('btnUploadTemplateReward');
    const fileImportReward = document.getElementById('fileImportReward');

    if (btnDownloadTemplateReward) {
        btnDownloadTemplateReward.addEventListener('click', () => {
            downloadRewardCSVTemplate();
        });
    }

    if (btnUploadTemplateReward && fileImportReward) {
        btnUploadTemplateReward.addEventListener('click', () => {
            fileImportReward.click();
        });
        
        fileImportReward.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            reader.onload = async (evt) => {
                const text = evt.target.result;
                await processRewardCSV(text);
                fileImportReward.value = '';
            };
            reader.readAsText(file, 'UTF-8');
        });
    }

    // -------------------------------------------------------------
    // 5.2 Relatório Gerencial e Conciliação de Prêmios (O.S.)
    // -------------------------------------------------------------
    const adminPremiosTableBody = document.getElementById('adminPremiosTableBody');
    const adminConsolidadoTableBody = document.getElementById('adminConsolidadoTableBody');
    const btnExportPremios = document.getElementById('btnExportPremios');
    
    // Filtros e Botões do Card 1: Relatório de Lançamentos de Prêmios (v3.88)
    const filterPremVendedor = document.getElementById('filterPremVendedor');
    const filterPremLoja = document.getElementById('filterPremLoja');
    const filterPremStatus = document.getElementById('filterPremStatus');
    const filterPremGroupBy = document.getElementById('filterPremGroupBy');
    const adminPremiosTableHead = document.getElementById('adminPremiosTableHead');
    const btnPrintSelectedPremios = document.getElementById('btnPrintSelectedPremios');
    const btnPrintAllPremios = document.getElementById('btnPrintAllPremios');
    const btnPrintListPremios = document.getElementById('btnPrintListPremios');
    const btnClearPremiosFilters = document.getElementById('btnClearPremiosFilters');
    const selectAllPremiosOS = document.getElementById('selectAllPremiosOS');
    const btnPrevPagePremios = document.getElementById('btnPrevPagePremios');
    const btnNextPagePremios = document.getElementById('btnNextPagePremios');
    const adminPremiosPaginationInfo = document.getElementById('adminPremiosPaginationInfo');

    let currentPremiosPage = 1;
    const limitPremiosPerPage = 25;
    const selectedPremioIds = new Set();
    let lastGroupedSellersCount = 0;
    let premiosSortField = null; // 'seller' | 'points' | 'status'
    let premiosSortDir = 'asc'; // 'asc' | 'desc'

    function handlePremiosSort(field, defaultDir = 'asc') {
        if (premiosSortField === field) {
            premiosSortDir = premiosSortDir === 'asc' ? 'desc' : 'asc';
        } else {
            premiosSortField = field;
            premiosSortDir = defaultDir;
        }
        currentPremiosPage = 1;
        renderPremiosManager();
    }

    function updatePremiosSortIcons() {
        const arrowSeller = document.getElementById('arrowSortPremSeller');
        const arrowPoints = document.getElementById('arrowSortPremPoints');
        const arrowStatus = document.getElementById('arrowSortPremStatus');

        if (arrowSeller) {
            if (premiosSortField === 'seller') {
                arrowSeller.textContent = premiosSortDir === 'asc' ? '▲' : '▼';
                arrowSeller.style.opacity = '1';
                arrowSeller.style.color = 'var(--gold-light)';
            } else {
                arrowSeller.textContent = '⇅';
                arrowSeller.style.opacity = '0.4';
                arrowSeller.style.color = '';
            }
        }

        if (arrowPoints) {
            if (premiosSortField === 'points') {
                arrowPoints.textContent = premiosSortDir === 'desc' ? '▼' : '▲';
                arrowPoints.style.opacity = '1';
                arrowPoints.style.color = 'var(--gold-light)';
            } else {
                arrowPoints.textContent = '⇅';
                arrowPoints.style.opacity = '0.4';
                arrowPoints.style.color = '';
            }
        }

        if (arrowStatus) {
            if (premiosSortField === 'status') {
                arrowStatus.textContent = premiosSortDir === 'asc' ? '▲' : '▼';
                arrowStatus.style.opacity = '1';
                arrowStatus.style.color = 'var(--gold-light)';
            } else {
                arrowStatus.textContent = '⇅';
                arrowStatus.style.opacity = '0.4';
                arrowStatus.style.color = '';
            }
        }
    }

    // Filtros e Botões do Card 2: Apuração Consolidada (v3.86)
    const filterApuracaoVendedor = document.getElementById('filterApuracaoVendedor');
    const filterApuracaoLoja = document.getElementById('filterApuracaoLoja');
    const filterApuracaoStatus = document.getElementById('filterApuracaoStatus');
    const btnPrintSelectedApuracao = document.getElementById('btnPrintSelectedApuracao');
    const btnPrintAllApuracao = document.getElementById('btnPrintAllApuracao');
    const btnPrintListApuracao = document.getElementById('btnPrintListApuracao');
    const btnClearApuracaoFilters = document.getElementById('btnClearApuracaoFilters');

    // Filtros e Botões do Card 3: Histórico de Pagos Consolidado (v3.86)
    const filterHistPagosVendedor = document.getElementById('filterHistPagosVendedor');
    const filterHistPagosLoja = document.getElementById('filterHistPagosLoja');
    const filterHistPagosStatus = document.getElementById('filterHistPagosStatus');
    const btnPrintSelectedHistPagos = document.getElementById('btnPrintSelectedHistPagos');
    const btnPrintAllHistPagos = document.getElementById('btnPrintAllHistPagos');
    const btnClearHistPagosFilters = document.getElementById('btnClearHistPagosFilters');

    let allSubmittedSales = [];
    let lastFilteredPremiosSales = [];
    let lastFilteredApuracaoRows = [];
    let lastAllApuracaoRows = [];
    let lastFilteredHistPagosRows = [];
    let lastAllHistPagosRows = [];

    // Novos controles (filtro por período e paginação do Histórico)
    const filterPremDateStart = document.getElementById('filterPremDateStart');
    const filterPremDateEnd = document.getElementById('filterPremDateEnd');
    const filterApuracaoDateStart = document.getElementById('filterApuracaoDateStart');
    const filterApuracaoDateEnd = document.getElementById('filterApuracaoDateEnd');
    const btnPrevPageHistPagos = document.getElementById('btnPrevPageHistPagos');
    const btnNextPageHistPagos = document.getElementById('btnNextPageHistPagos');
    let currentHistPagosPage = 1;
    const limitHistPagosPerPage = 25;

    // Compara a data da venda (YYYY-MM-DD) com o período escolhido; mesma convenção do Dashboard
    function saleMatchesDateRange(sale, startVal, endVal) {
        if (!startVal && !endVal) return true;
        const dateSource = sale.data_venda || sale.created_at;
        if (!dateSource) return false;
        const saleDate = String(dateSource).substring(0, 10);
        if (startVal && saleDate < startVal) return false;
        if (endVal && saleDate > endVal) return false;
        return true;
    }

    function updateSelectAllPremiosCheckbox() {
        const selectAllEl = document.getElementById('selectAllPremiosOS');
        if (!selectAllEl) return;
        const groupByVal = filterPremGroupBy ? filterPremGroupBy.value : '';
        if (groupByVal === 'vendedor') {
            const allCheckboxes = adminPremiosTableBody ? adminPremiosTableBody.querySelectorAll('.chk-premio-os') : [];
            if (allCheckboxes.length === 0) {
                selectAllEl.checked = false;
                selectAllEl.indeterminate = false;
                return;
            }
            let checkedCount = 0;
            allCheckboxes.forEach(chk => {
                if (chk.checked) checkedCount++;
            });
            selectAllEl.checked = checkedCount > 0 && checkedCount === allCheckboxes.length;
            selectAllEl.indeterminate = checkedCount > 0 && checkedCount < allCheckboxes.length;
            return;
        }

        if (!lastFilteredPremiosSales) return;
        const startIndex = (currentPremiosPage - 1) * limitPremiosPerPage;
        const paginatedSales = lastFilteredPremiosSales.slice(startIndex, startIndex + limitPremiosPerPage);
        if (paginatedSales.length === 0) {
            selectAllEl.checked = false;
            selectAllEl.indeterminate = false;
            return;
        }
        const checkedCount = paginatedSales.filter(s => selectedPremioIds.has(String(s.id))).length;
        selectAllEl.checked = checkedCount === paginatedSales.length;
        selectAllEl.indeterminate = checkedCount > 0 && checkedCount < paginatedSales.length;
    }

    if (selectAllPremiosOS) {
        selectAllPremiosOS.addEventListener('change', () => {
            const groupByVal = filterPremGroupBy ? filterPremGroupBy.value : '';
            if (groupByVal === 'vendedor') {
                if (adminPremiosTableBody) {
                    const checkboxes = adminPremiosTableBody.querySelectorAll('.chk-premio-os');
                    checkboxes.forEach(chk => {
                        chk.checked = selectAllPremiosOS.checked;
                        const id = chk.getAttribute('data-id');
                        if (id) {
                            if (selectAllPremiosOS.checked) selectedPremioIds.add(String(id));
                            else selectedPremioIds.delete(String(id));
                        }
                    });
                }
            } else {
                if (!lastFilteredPremiosSales) return;
                const startIndex = (currentPremiosPage - 1) * limitPremiosPerPage;
                const paginatedSales = lastFilteredPremiosSales.slice(startIndex, startIndex + limitPremiosPerPage);
                if (selectAllPremiosOS.checked) {
                    paginatedSales.forEach(s => selectedPremioIds.add(String(s.id)));
                } else {
                    paginatedSales.forEach(s => selectedPremioIds.delete(String(s.id)));
                }
                if (adminPremiosTableBody) {
                    const checkboxes = adminPremiosTableBody.querySelectorAll('.chk-premio-os');
                    checkboxes.forEach(chk => {
                        chk.checked = selectAllPremiosOS.checked;
                    });
                }
            }
        });
    }

    if (btnPrevPagePremios) {
        btnPrevPagePremios.addEventListener('click', () => {
            if (currentPremiosPage > 1) {
                currentPremiosPage--;
                renderPremiosManager();
            }
        });
    }

    if (btnNextPagePremios) {
        btnNextPagePremios.addEventListener('click', () => {
            const groupByVal = filterPremGroupBy ? filterPremGroupBy.value : '';
            let totalItems = 0;
            if (groupByVal === 'vendedor') {
                totalItems = lastGroupedSellersCount || 0;
            } else {
                totalItems = lastFilteredPremiosSales ? lastFilteredPremiosSales.length : 0;
            }
            const totalPages = Math.max(1, Math.ceil(totalItems / limitPremiosPerPage));
            if (currentPremiosPage < totalPages) {
                currentPremiosPage++;
                renderPremiosManager();
            }
        });
    }

    // Listeners de Filtros - Card 1 (Relatório de Prêmios)
    [filterPremVendedor, filterPremLoja, filterPremStatus, filterPremGroupBy, filterPremDateStart, filterPremDateEnd].forEach(el => {
        if (el) el.addEventListener('input', () => {
            currentPremiosPage = 1;
            renderPremiosManager();
        });
        if (el && el.tagName === 'SELECT') el.addEventListener('change', () => {
            currentPremiosPage = 1;
            renderPremiosManager();
        });
    });

    if (btnPrintSelectedPremios) {
        btnPrintSelectedPremios.addEventListener('click', () => {
            if (!lastFilteredPremiosSales || lastFilteredPremiosSales.length === 0) {
                alert('Nenhum lançamento de venda encontrado para os filtros atuais!');
                return;
            }
            let itemsToPrint = lastFilteredPremiosSales.filter(s => selectedPremioIds.has(String(s.id)));
            if (itemsToPrint.length === 0) {
                itemsToPrint = lastFilteredPremiosSales;
            }
            generatePremiosLancadosPDF(itemsToPrint, 'Relatório de Lançamentos de Prêmios (Seleção)');
        });
    }

    if (btnPrintAllPremios) {
        btnPrintAllPremios.addEventListener('click', () => {
            if (!allSubmittedSales || allSubmittedSales.length === 0) {
                alert('Nenhum lançamento de venda registrado no sistema!');
                return;
            }
            generatePremiosLancadosPDF(allSubmittedSales, 'Relatório Completo de Lançamentos de Prêmios');
        });
    }

    if (btnPrintListPremios) {
        btnPrintListPremios.addEventListener('click', () => {
            const baseList = (lastFilteredPremiosSales && lastFilteredPremiosSales.length > 0) ? lastFilteredPremiosSales : allSubmittedSales;
            if (!baseList || baseList.length === 0) {
                alert('Nenhum lançamento de venda encontrado para gerar o PDF por vendedor!');
                return;
            }
            let itemsToPrint = baseList.filter(s => selectedPremioIds.has(String(s.id)));
            let title = 'Relatório e Conciliação de Prêmios por Vendedor (Seleção)';
            if (itemsToPrint.length === 0) {
                itemsToPrint = baseList;
                title = 'Relatório e Conciliação de Prêmios por Vendedor';
            }
            generatePremiosPorVendedorPDF(itemsToPrint, title);
        });
    }

    if (btnClearPremiosFilters) {
        btnClearPremiosFilters.addEventListener('click', () => {
            if (filterPremVendedor) filterPremVendedor.value = '';
            if (filterPremLoja) filterPremLoja.value = '';
            if (filterPremStatus) filterPremStatus.value = '';
            if (filterPremGroupBy) filterPremGroupBy.value = '';
            if (filterPremDateStart) filterPremDateStart.value = '';
            if (filterPremDateEnd) filterPremDateEnd.value = '';
            selectedPremioIds.clear();
            premiosSortField = null;
            premiosSortDir = 'asc';
            currentPremiosPage = 1;
            renderPremiosManager();
        });
    }

    // Listeners de Filtros - Card 2 (Apuração Consolidada)
    [filterApuracaoVendedor, filterApuracaoLoja, filterApuracaoStatus, filterApuracaoDateStart, filterApuracaoDateEnd].forEach(el => {
        if (el) el.addEventListener('input', () => renderPremiosManager());
        if (el && el.tagName === 'SELECT') el.addEventListener('change', () => renderPremiosManager());
    });

    if (btnPrintSelectedApuracao) {
        btnPrintSelectedApuracao.addEventListener('click', () => {
            if (!lastFilteredApuracaoRows || lastFilteredApuracaoRows.length === 0) {
                alert('Nenhum vendedor encontrado com saldo a pagar para os filtros atuais!');
                return;
            }
            // Verifica se há checkboxes de O.S. marcados individualmente nas sub-tabelas
            const checkedBoxes = adminConsolidadoTableBody ? adminConsolidadoTableBody.querySelectorAll('.chk-apuracao-os:checked') : [];
            if (checkedBoxes.length > 0) {
                const checkedIds = new Set(Array.from(checkedBoxes).map(c => String(c.getAttribute('data-id'))));
                const customGroups = [];
                lastFilteredApuracaoRows.forEach(g => {
                    const matchedSales = (g.sales || []).filter(s => checkedIds.has(String(s.id)));
                    if (matchedSales.length > 0) {
                        let pts = 0;
                        matchedSales.forEach(s => { pts += getSalePoints(s).totalPts; });
                        customGroups.push({
                            ...g,
                            sales: matchedSales,
                            validados_count: matchedSales.length,
                            validados_pontos: pts,
                            subtotal_a_pagar: pts * valorPontoConfig
                        });
                    }
                });
                if (customGroups.length > 0) {
                    generateApuracaoConsolidadaPDF(customGroups, 'Apuração de Pagamento de Prêmios - Resumo da Seleção');
                    return;
                }
            }
            generateApuracaoConsolidadaPDF(lastFilteredApuracaoRows, 'Apuração de Pagamento de Prêmios - Resumo da Seleção');
        });
    }

    if (btnPrintAllApuracao) {
        btnPrintAllApuracao.addEventListener('click', () => {
            if (!lastAllApuracaoRows || lastAllApuracaoRows.length === 0) {
                alert('Nenhum vendedor possui saldo pendente de pagamento no momento!');
                return;
            }
            generateApuracaoConsolidadaPDF(lastAllApuracaoRows, 'Apuração de Pagamento de Prêmios - Resumo Geral Consolidado');
        });
    }

    if (btnPrintListApuracao) {
        btnPrintListApuracao.addEventListener('click', () => {
            const rowsToUse = (lastFilteredApuracaoRows && lastFilteredApuracaoRows.length > 0) ? lastFilteredApuracaoRows : lastAllApuracaoRows;
            if (!rowsToUse || rowsToUse.length === 0) {
                alert('Nenhum lançamento ou vendedor encontrado com saldo a pagar!');
                return;
            }
            // Verifica se há checkboxes de O.S. marcados individualmente nas sub-tabelas
            const checkedBoxes = adminConsolidadoTableBody ? adminConsolidadoTableBody.querySelectorAll('.chk-apuracao-os:checked') : [];
            if (checkedBoxes.length > 0) {
                const checkedIds = new Set(Array.from(checkedBoxes).map(c => String(c.getAttribute('data-id'))));
                const customGroups = [];
                rowsToUse.forEach(g => {
                    const matchedSales = (g.sales || []).filter(s => checkedIds.has(String(s.id)));
                    if (matchedSales.length > 0) {
                        let pts = 0;
                        matchedSales.forEach(s => { pts += getSalePoints(s).totalPts; });
                        customGroups.push({
                            ...g,
                            sales: matchedSales,
                            validados_count: matchedSales.length,
                            validados_pontos: pts,
                            subtotal_a_pagar: pts * valorPontoConfig
                        });
                    }
                });
                if (customGroups.length > 0) {
                    generateApuracaoDetalhadaListaPDF(customGroups, 'Apuração de Pagamento de Prêmios - Lista de O.S. por Vendedor');
                    return;
                }
            }
            generateApuracaoDetalhadaListaPDF(rowsToUse, 'Apuração de Pagamento de Prêmios - Lista Completa de O.S. por Vendedor');
        });
    }

    if (btnClearApuracaoFilters) {
        btnClearApuracaoFilters.addEventListener('click', () => {
            if (filterApuracaoVendedor) filterApuracaoVendedor.value = '';
            if (filterApuracaoLoja) filterApuracaoLoja.value = '';
            if (filterApuracaoStatus) filterApuracaoStatus.value = '';
            if (filterApuracaoDateStart) filterApuracaoDateStart.value = '';
            if (filterApuracaoDateEnd) filterApuracaoDateEnd.value = '';
            renderPremiosManager();
        });
    }

    // Listeners de Filtros - Card 3 (Histórico de Pagos Consolidado)
    [filterHistPagosVendedor, filterHistPagosLoja, filterHistPagosStatus].forEach(el => {
        if (el) el.addEventListener('input', () => { currentHistPagosPage = 1; renderPremiosManager(); });
        if (el && el.tagName === 'SELECT') el.addEventListener('change', () => { currentHistPagosPage = 1; renderPremiosManager(); });
    });

    if (btnPrintSelectedHistPagos) {
        btnPrintSelectedHistPagos.addEventListener('click', () => {
            if (!lastFilteredHistPagosRows || lastFilteredHistPagosRows.length === 0) {
                alert('Nenhum pagamento realizado encontrado para os filtros atuais!');
                return;
            }
            generateHistPagosConsolidadoPDF(lastFilteredHistPagosRows, 'Histórico de Pagamentos Realizados (Seleção)');
        });
    }

    if (btnPrintAllHistPagos) {
        btnPrintAllHistPagos.addEventListener('click', () => {
            if (!lastAllHistPagosRows || lastAllHistPagosRows.length === 0) {
                alert('Nenhum pagamento realizado registrado no sistema!');
                return;
            }
            generateHistPagosConsolidadoPDF(lastAllHistPagosRows, 'Histórico de Pagamentos Realizados - Relatório Completo');
        });
    }

    if (btnClearHistPagosFilters) {
        btnClearHistPagosFilters.addEventListener('click', () => {
            if (filterHistPagosVendedor) filterHistPagosVendedor.value = '';
            if (filterHistPagosLoja) filterHistPagosLoja.value = '';
            if (filterHistPagosStatus) filterHistPagosStatus.value = '';
            currentHistPagosPage = 1;
            renderPremiosManager();
        });
    }

    if (btnPrevPageHistPagos) {
        btnPrevPageHistPagos.addEventListener('click', () => {
            if (currentHistPagosPage > 1) {
                currentHistPagosPage--;
                renderPremiosManager();
            }
        });
    }

    if (btnNextPageHistPagos) {
        btnNextPageHistPagos.addEventListener('click', () => {
            const totalItems = lastFilteredHistPagosRows ? lastFilteredHistPagosRows.length : 0;
            const totalPages = Math.max(1, Math.ceil(totalItems / limitHistPagosPerPage));
            if (currentHistPagosPage < totalPages) {
                currentHistPagosPage++;
                renderPremiosManager();
            }
        });
    }

    // Filtros e Botões do Dashboard de Performance (v3.87)
    const dashFilterVendedor = document.getElementById('dashFilterVendedor');
    const dashFilterLoja = document.getElementById('dashFilterLoja');
    const dashFilterStatus = document.getElementById('dashFilterStatus');
    const dashFilterTipo = document.getElementById('dashFilterTipo');
    const dashDateStart = document.getElementById('dashDateStart');
    const dashDateEnd = document.getElementById('dashDateEnd');
    const btnPrintSelectedDash = document.getElementById('btnPrintSelectedDash');
    const btnPrintAllDash = document.getElementById('btnPrintAllDash');
    const btnClearDashFilter = document.getElementById('btnClearDashFilter');
    const btnRefreshDashboard = document.getElementById('btnRefreshDashboard');
    const btnRefreshDashboardHeader = document.getElementById('btnRefreshDashboardHeader');
    const btnRefreshPremios = document.getElementById('btnRefreshPremios');

    let lastFilteredDashSales = [];

    // Listeners do Dashboard (v3.87 / v3.97)
    [dashFilterVendedor, dashFilterLoja, dashFilterStatus, dashFilterTipo, dashDateStart, dashDateEnd].forEach(el => {
        if (el) el.addEventListener('input', () => renderDashboardPremios());
        if (el && (el.tagName === 'SELECT' || el.type === 'date')) el.addEventListener('change', () => renderDashboardPremios());
    });

    async function handleRefreshDashboard(btn) {
        if (!btn) return;
        const originalText = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '⏳';

        try {
            // 1. Recarrega configurações gerais
            await loadGeneralConfig();

            // 2. Recarrega lista atualizada de membros/vendedores do banco
            await loadProfessionals();

            // 3. Recarrega configurações de produtos / prêmios
            await loadRewardsConfig();

            // 4. Recarrega todos os lançamentos de vendas do Supabase (com headers anti-cache)
            const url = getSupabaseUrl();
            const key = getSupabaseKey();
            const table = localStorage.getItem('personality_sb_premios_table') || 'premios_lancados_personality';

            if (url && key) {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const response = await fetch(`${cleanUrl}/rest/v1/${table}?select=*&order=created_at.desc`, {
                    method: 'GET',
                    headers: { 
                        'apikey': key, 
                        'Authorization': `Bearer ${key}`,
                        'Cache-Control': 'no-cache, no-store'
                    },
                    cache: 'no-store'
                });
                if (response.ok) {
                    allSubmittedSales = await response.json();
                    if (Array.isArray(allSubmittedSales)) {
                        try {
                            localStorage.setItem('personality_local_premios', JSON.stringify(allSubmittedSales));
                        } catch(e) {}
                    }
                } else {
                    throw new Error('Falha ao buscar lançamentos no Supabase.');
                }
            } else {
                allSubmittedSales = JSON.parse(localStorage.getItem('personality_local_premios')) || [];
            }

            if (!allSubmittedSales || allSubmittedSales.length === 0) {
                const localSales = JSON.parse(localStorage.getItem('personality_local_premios')) || [];
                if (localSales.length > 0) {
                    allSubmittedSales = localSales;
                }
            }

            // 5. Renderiza tudo com os dados frescos
            renderPremiosManager();
            renderDashboardPremios();

            btn.innerHTML = '✅';
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.disabled = false;
            }, 1200);
        } catch (err) {
            console.error('Erro ao sincronizar dados:', err);
            allSubmittedSales = JSON.parse(localStorage.getItem('personality_local_premios')) || [];
            renderPremiosManager();
            renderDashboardPremios();

            btn.innerHTML = '⚠️';
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.disabled = false;
            }, 2000);
        }
    }

    if (btnRefreshDashboard) {
        btnRefreshDashboard.addEventListener('click', () => handleRefreshDashboard(btnRefreshDashboard));
    }
    if (btnRefreshDashboardHeader) {
        btnRefreshDashboardHeader.addEventListener('click', () => handleRefreshDashboard(btnRefreshDashboardHeader));
    }
    if (btnRefreshPremios) {
        btnRefreshPremios.addEventListener('click', () => handleRefreshDashboard(btnRefreshPremios));
    }

    if (btnPrintSelectedDash) {
        btnPrintSelectedDash.addEventListener('click', () => {
            if (!lastFilteredDashSales || lastFilteredDashSales.length === 0) {
                alert('Nenhum lançamento encontrado para os filtros atuais do Dashboard!');
                return;
            }
            generateDashboardPerformancePDF(lastFilteredDashSales, 'Relatório de Performance & Rankings (Seleção)');
        });
    }

    if (btnPrintAllDash) {
        btnPrintAllDash.addEventListener('click', () => {
            if (!allSubmittedSales || allSubmittedSales.length === 0) {
                alert('Nenhum lançamento de venda registrado no sistema!');
                return;
            }
            generateDashboardPerformancePDF(allSubmittedSales, 'Relatório Geral de Performance & Rankings');
        });
    }

    if (btnClearDashFilter) {
        btnClearDashFilter.addEventListener('click', () => {
            if (dashFilterVendedor) dashFilterVendedor.value = '';
            if (dashFilterLoja) dashFilterLoja.value = '';
            if (dashFilterStatus) dashFilterStatus.value = '';
            if (dashFilterTipo) dashFilterTipo.value = '';
            if (dashDateStart) dashDateStart.value = '';
            if (dashDateEnd) dashDateEnd.value = '';
            renderDashboardPremios();
        });
    }

    let valorPontoConfig = 1.00;

    async function loadGeneralConfig() {
        const localVal = localStorage.getItem('personality_valor_ponto');
        if (localVal !== null) {
            valorPontoConfig = parseFloat(localVal) || 1.00;
        }

        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const res = await fetch(`${cleanUrl}/rest/v1/config_geral_personality?chave=eq.valor_ponto`, {
                    method: 'GET',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    if (data && data.length > 0) {
                        valorPontoConfig = parseFloat(data[0].valor) || 1.00;
                        localStorage.setItem('personality_valor_ponto', valorPontoConfig.toString());
                    }
                }
            } catch (err) {
                console.error("Erro ao buscar config_geral_personality:", err);
            }
        }

        if (pointsCashValueInput) {
            pointsCashValueInput.value = valorPontoConfig.toFixed(2);
        }
    }

    async function saveGeneralConfig(value) {
        valorPontoConfig = parseFloat(value) || 1.00;
        localStorage.setItem('personality_valor_ponto', valorPontoConfig.toString());

        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const payload = { chave: 'valor_ponto', valor: valorPontoConfig.toString() };
                await fetch(`${cleanUrl}/rest/v1/config_geral_personality`, {
                    method: 'POST',
                    headers: {
                        'apikey': key,
                        'Authorization': `Bearer ${key}`,
                        'Content-Type': 'application/json',
                        'Prefer': 'resolution=merge-duplicates'
                    },
                    body: JSON.stringify(payload)
                });
            } catch (err) {
                console.error("Erro ao salvar no Supabase:", err);
            }
        }
        renderPremiosManager();
        renderDashboardPremios();
    }

    function getSellerInfo(row, sellersList = null) {
        const list = Array.isArray(sellersList) && sellersList.length > 0 ? sellersList : (loadedMembersList || []);
        const rowIdStr = row.vendedor_id !== undefined && row.vendedor_id !== null ? String(row.vendedor_id).trim() : '';
        const rowName = (row.vendedor_nome || row.nome || '').trim().toLowerCase();
        const rowCpf = (row.cpf || row.cpf_vendedor || '').replace(/\D/g, '');

        const found = list.find(s => {
            const sIdStr = s.id !== undefined && s.id !== null ? String(s.id).trim() : '';
            const sName = (s.nome || s.vendedor_nome || '').trim().toLowerCase();
            const sCpf = (s.cpf_cnpj || s.cpf || '').replace(/\D/g, '');

            if (rowIdStr && sIdStr && rowIdStr === sIdStr) return true;
            if (rowCpf && sCpf && rowCpf === sCpf) return true;
            if (rowName && sName && rowName === sName) return true;
            return false;
        });

        return found || {
            cpf_cnpj: row.cpf || row.cpf_vendedor || 'n/d',
            whatsapp: row.whatsapp || '',
            loja_clinica: row.loja || row.loja_clinica || ''
        };
    }

    function getSaleCurrentStore(sale) {
        if (!sale) return 'Sem Loja';
        const sellerInfo = getSellerInfo(sale, loadedMembersList);
        const store = (sellerInfo.loja_clinica || sellerInfo.loja || sale.loja || 'Sem Loja').trim();
        return store || 'Sem Loja';
    }

    async function loadPremiosManager() {
        if (!adminPremiosTableBody) return;

        await loadGeneralConfig();

        // Garante que a lista de membros/vendedores esteja carregada para cruzar CPF, WhatsApp e Ótica
        if (!loadedMembersList || loadedMembersList.length === 0) {
            await loadProfessionals();
        }

        // Garante que a lista de produtos/prêmios esteja carregada
        if (!adminPremiosConfig || adminPremiosConfig.length === 0) {
            await loadRewardsConfig();
        }

        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        const table = localStorage.getItem('personality_sb_premios_table') || 'premios_lancados_personality';

        if (url && key) {
            adminPremiosTableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">Buscando lançamentos...</td></tr>`;
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const response = await fetch(`${cleanUrl}/rest/v1/${table}?select=*&order=created_at.desc`, {
                    method: 'GET',
                    headers: { 
                        'apikey': key, 
                        'Authorization': `Bearer ${key}`,
                        'Cache-Control': 'no-cache, no-store'
                    },
                    cache: 'no-store'
                });
                if (response.ok) {
                    allSubmittedSales = await response.json();
                } else {
                    throw new Error('Falha ao buscar lançamentos no Supabase.');
                }
            } catch (error) {
                console.error(error);
                allSubmittedSales = JSON.parse(localStorage.getItem('personality_local_premios')) || [];
            }
        } else {
            allSubmittedSales = JSON.parse(localStorage.getItem('personality_local_premios')) || [];
        }

        if (!allSubmittedSales || allSubmittedSales.length === 0) {
            const localSales = JSON.parse(localStorage.getItem('personality_local_premios')) || [];
            if (localSales.length > 0) {
                allSubmittedSales = localSales;
            }
        }

        renderPremiosManager();
        renderDashboardPremios();
    }

    function getSalePoints(sale) {
        if (!sale) return { ptsLente: 0, ptsAr: 0, totalPts: 0 };
        let ptsLente = Number(sale.pontos_lente) || 0;
        let ptsAr = Number(sale.pontos_ar) || 0;

        // Se pontos_lente veio corrompido com o valor em R$ da lente (ex: > 500), ou zerado com lente informada
        if (ptsLente > 500 || ptsLente <= 0) {
            let matched = false;
            if (sale.lente_familia && typeof adminPremiosConfig !== 'undefined' && Array.isArray(adminPremiosConfig)) {
                const conf = adminPremiosConfig.find(p => p.categoria === 'lente' && (p.nome || '').trim().toLowerCase() === (sale.lente_familia || '').trim().toLowerCase());
                if (conf && conf.pontos !== undefined && conf.pontos !== null && !isNaN(conf.pontos)) {
                    ptsLente = Number(conf.pontos);
                    matched = true;
                }
            }
            if (!matched && ptsLente > 500) {
                // Heurística pelo nome da família do produto
                const u = (sale.lente_familia || '').toUpperCase();
                if (u.startsWith('PR ') || u.startsWith('PR-') || u.startsWith('OC ') || u.includes('OFFICE') || u.includes('MULTI') || u.includes('PROGRESSIV') || u.includes('GOLD') || u.includes('TECNO') || u.includes('MAXVISION') || u.includes('DIGITAL HD') || u.includes('PREMIUM')) {
                    ptsLente = 30;
                } else if (u.startsWith('LP ') || u.startsWith('LP-') || u.startsWith('VS ') || u.startsWith('VS-') || u.includes('PRONTA') || u.includes('VISAO') || u.includes('VISÃO') || u.includes('ESTOQUE') || u.includes('MONOFOCAL')) {
                    ptsLente = 15;
                } else {
                    ptsLente = 30;
                }
            }
        }

        // Se pontos_ar veio corrompido (ex: > 300)
        if (ptsAr > 300) {
            let matchedAr = false;
            if (sale.ar_familia && typeof adminPremiosConfig !== 'undefined' && Array.isArray(adminPremiosConfig)) {
                const confAr = adminPremiosConfig.find(p => p.categoria === 'antirreflexo' && (p.nome || '').trim().toLowerCase() === (sale.ar_familia || '').trim().toLowerCase());
                if (confAr && Number(confAr.pontos) >= 0) {
                    ptsAr = Number(confAr.pontos);
                    matchedAr = true;
                }
            }
            if (!matchedAr) ptsAr = 0;
        }

        return {
            ptsLente: ptsLente,
            ptsAr: ptsAr,
            totalPts: ptsLente + ptsAr
        };
    }

    function getSaleRevenue(sale) {
        let valLente = Number(sale.valor_lente) || 0;
        let valAr = Number(sale.valor_ar) || 0;

        // Fallback se o valor do produto não foi persistido diretamente na O.S., busca na config de produtos
        if (valLente === 0 && sale.lente_familia && typeof adminPremiosConfig !== 'undefined' && Array.isArray(adminPremiosConfig) && adminPremiosConfig.length > 0) {
            const matchL = adminPremiosConfig.find(c => c.categoria === 'lente' && c.nome === sale.lente_familia);
            if (matchL && matchL.valor) valLente = Number(matchL.valor) || 0;
        }
        if (valAr === 0 && sale.ar_familia && typeof adminPremiosConfig !== 'undefined' && Array.isArray(adminPremiosConfig) && adminPremiosConfig.length > 0) {
            const matchA = adminPremiosConfig.find(c => c.categoria === 'antirreflexo' && c.nome === sale.ar_familia);
            if (matchA && matchA.valor) valAr = Number(matchA.valor) || 0;
        }

        return valLente + valAr;
    }

    function normalizeProductType(str) {
        if (!str) return 'Outros';
        const s = String(str).trim().toUpperCase();

        // 1. Office / Ocupacional (Verificar antes de multifocal para não conflitar com IA/Digital)
        if (s === 'OFFICE' || s === 'OCUPACIONAL' || s === 'OCUPACIONAIS' || s.startsWith('OF ') || s.includes('OFFICE') || s.includes('OCUPACIONAL')) {
            return 'Office';
        }

        // 2. Multifocais / Progressivas (PR, Multi, Progressiva, IA, etc.)
        if (
            s === 'MULTIFOCAL' || s === 'MULTIFOCAIS' || 
            s === 'PROGRESSIVA' || s === 'PROGRESSIVAS' || 
            s === 'PROGRESSIVO' || s === 'PROGRESSIVOS' || 
            s.startsWith('PR ') || s.startsWith('PR-') || 
            s.includes('MULTI') || s.includes('PROGRESSIV') || 
            s.includes('DIGITAL HD') || s.includes('MAXVISION') || 
            s.includes('TECNO LINE') || s.includes('GOLD DESIGN') || 
            s.includes('GOLD COMFORT') || s.includes('GOLD LINE') || 
            s.includes('GOLD PREMIUM') || s.includes('PREMIUM HD')
        ) {
            return 'Multifocal';
        }

        // 3. Lentes Prontas (LP, Estoque, Pronta)
        if (
            s === 'LENTE PRONTA' || s === 'LENTES PRONTAS' || 
            s.startsWith('LP ') || s.startsWith('LP-') || 
            s.includes('LENTE PRONTA') || s.includes('PRONTA') || 
            s.includes('ESTOQUE')
        ) {
            return 'Lente Pronta';
        }

        // 4. Visão Simples / Monofocal (Surfaçada / Digital)
        if (
            s === 'VISÃO SIMPLES' || s === 'VISAO SIMPLES' || 
            s === 'MONOFOCAL' || s === 'MONOFOCAIS' || 
            s === 'SINGLE VISION' || 
            s.startsWith('VS ') || s.startsWith('VS-') || 
            s.includes('VISAO SIMPLES') || s.includes('VISÃO SIMPLES') || 
            s.includes('MONOFOCAL')
        ) {
            return 'Visão Simples';
        }

        // 5. Bifocais
        if (s === 'BIFOCAL' || s === 'BIFOCAIS' || s.startsWith('BF ') || s.includes('BIFOCAL')) {
            return 'Bifocal';
        }

        // 6. Antirreflexo / Tratamentos
        if (
            s === 'ANTIRREFLEXO' || s === 'ANTIRREFLEXOS' || 
            s === 'AR' || s.startsWith('AR ') || 
            s.includes('ANTIRREFLEXO') || s.includes('CLEAN GREEN') || 
            s.includes('BLUE CONTROL') || s.includes('SUPER CLEAN') || 
            s.includes('BLUECUT') || s.includes('FILTRO AZUL')
        ) {
            return 'Antirreflexo';
        }

        return 'Outros';
    }

    function getSaleProductType(sale) {
        if (!sale) return 'Outros';

        const lf = sale.lente_familia || '';

        // 1. Busca se há correspondência na configuração de produtos (adminPremiosConfig)
        if (lf && typeof adminPremiosConfig !== 'undefined' && Array.isArray(adminPremiosConfig)) {
            const matchL = adminPremiosConfig.find(p => p.nome && (p.nome === lf || p.nome.trim().toLowerCase() === lf.trim().toLowerCase()));
            if (matchL) {
                if (matchL.tipo) {
                    const norm = normalizeProductType(matchL.tipo);
                    if (norm !== 'Outros') return norm;
                }
                if (matchL.categoria === 'antirreflexo') return 'Antirreflexo';
            }
        }

        // 2. Normaliza diretamente a partir da família/nome da lente (ex: "PR MULTI PREMIUM 1.61", "LP PERSONALITY 1.61", etc.)
        if (lf) {
            const normLf = normalizeProductType(lf);
            if (normLf !== 'Outros') return normLf;
        }

        // 3. Fallback se a O.S. tiver campo tipo explícito
        if (sale.tipo) {
            const normSaleTipo = normalizeProductType(sale.tipo);
            if (normSaleTipo !== 'Outros') return normSaleTipo;
        }

        return 'Outros';
    }

    function renderDashboardPremios() {
        if (!allSubmittedSales) return;

        const startVal = dashDateStart ? dashDateStart.value : '';
        const endVal = dashDateEnd ? dashDateEnd.value : '';
        const vendedorVal = dashFilterVendedor ? dashFilterVendedor.value.trim().toLowerCase() : '';
        const lojaVal = dashFilterLoja ? dashFilterLoja.value.trim().toLowerCase() : '';
        const statusVal = dashFilterStatus ? dashFilterStatus.value : '';
        const tipoVal = dashFilterTipo ? dashFilterTipo.value : '';

        // Filtra vendas por data, vendedor, loja, status e tipo de produto (v3.97)
        const filtered = allSubmittedSales.filter(sale => {
            // Filtro de data (YYYY-MM-DD)
            if (startVal || endVal) {
                const dateSource = sale.data_venda || sale.created_at;
                if (!dateSource) return false;
                const saleDate = dateSource.substring(0, 10);
                if (startVal && saleDate < startVal) return false;
                if (endVal && saleDate > endVal) return false;
            }

            // Filtro vendedor
            if (vendedorVal && !(sale.vendedor_nome || '').toLowerCase().includes(vendedorVal)) return false;

            // Filtro loja (verifica tanto a ótica atual do vendedor quanto a original registrada na venda)
            if (lojaVal) {
                const sStore = getSaleCurrentStore(sale).toLowerCase();
                const origStore = (sale.loja || '').toLowerCase();
                if (!sStore.includes(lojaVal) && !origStore.includes(lojaVal)) return false;
            }

            // Filtro status
            if (statusVal && sale.status !== statusVal) return false;

            // Filtro tipo de produto
            if (tipoVal) {
                const targetNorm = normalizeProductType(tipoVal);
                if (targetNorm === 'Antirreflexo') {
                    const hasAr = sale.ar_familia && sale.ar_familia !== 'N/A' && sale.ar_familia !== 'Nenhum' && sale.ar_familia.trim() !== '';
                    const isArLens = getSaleProductType(sale) === 'Antirreflexo';
                    if (!hasAr && !isArLens) return false;
                } else {
                    const pType = getSaleProductType(sale);
                    if (pType !== targetNorm) return false;
                }
            }

            return true;
        });

        lastFilteredDashSales = filtered;

        // 1. Métricas Rápidas
        const totalSales = filtered.length;
        let totalPoints = 0;
        let totalRevenue = 0;
        const storesSet = new Set();

        // 2. Agrupamentos para Rankings
        const sellersMap = {};
        const storesMap = {};
        const lensesMap = {};
        const arsMap = {};

        filtered.forEach(sale => {
            const pts = getSalePoints(sale).totalPts;
            const saleRev = getSaleRevenue(sale);

            totalPoints += pts;
            totalRevenue += saleRev;

            const currentStore = getSaleCurrentStore(sale);
            if (currentStore && currentStore !== 'Sem Loja') {
                storesSet.add(currentStore.toLowerCase());
            }

            // Vendedores (agrupamento inteligente insensível a maiúsculas/minúsculas)
            const rawSeller = (sale.vendedor_nome || 'Desconhecido').trim();
            const sellerKey = rawSeller.toLowerCase();
            if (!sellersMap[sellerKey]) {
                sellersMap[sellerKey] = { name: rawSeller, points: 0, salesCount: 0, revenue: 0 };
            }
            // Prioriza o nome com capitalização correta/mais completa
            if (rawSeller !== rawSeller.toLowerCase() && (sellersMap[sellerKey].name === sellersMap[sellerKey].name.toLowerCase() || rawSeller.length > sellersMap[sellerKey].name.length)) {
                sellersMap[sellerKey].name = rawSeller;
            }
            sellersMap[sellerKey].points += pts;
            sellersMap[sellerKey].salesCount++;
            sellersMap[sellerKey].revenue += saleRev;

            // Lojas (agrupamento inteligente baseado na ótica atual do vendedor)
            const storeKey = currentStore.toLowerCase();
            if (!storesMap[storeKey]) {
                storesMap[storeKey] = { name: currentStore, points: 0, salesCount: 0, revenue: 0 };
            }
            if (currentStore !== currentStore.toLowerCase() && (storesMap[storeKey].name === storesMap[storeKey].name.toLowerCase() || currentStore.length > storesMap[storeKey].name.length)) {
                storesMap[storeKey].name = currentStore;
            }
            storesMap[storeKey].points += pts;
            storesMap[storeKey].salesCount++;
            storesMap[storeKey].revenue += saleRev;

            // Lentes (por quantidade)
            if (sale.lente_familia) {
                const lens = sale.lente_familia;
                if (!lensesMap[lens]) lensesMap[lens] = 0;
                lensesMap[lens]++;
            }

            // Antirreflexos (por quantidade)
            if (sale.ar_familia) {
                const ar = sale.ar_familia;
                if (!arsMap[ar]) arsMap[ar] = 0;
                arsMap[ar]++;
            }
        });

        const avgPoints = totalSales > 0 ? Math.round(totalPoints / totalSales) : 0;
        const avgTicketGeneral = totalSales > 0 ? (totalRevenue / totalSales) : 0;

        const elTotalSales = document.getElementById('dashTotalSales');
        const elTotalPoints = document.getElementById('dashTotalPoints');
        const elAvgPoints = document.getElementById('dashAveragePoints');
        const elActiveStores = document.getElementById('dashActiveStores');
        const elTotalRevenue = document.getElementById('dashTotalRevenue');
        const elAvgTicket = document.getElementById('dashAverageTicket');

        if (elTotalSales) elTotalSales.textContent = totalSales;
        if (elTotalPoints) elTotalPoints.textContent = `${totalPoints} Pts`;
        if (elAvgPoints) elAvgPoints.textContent = avgPoints;
        if (elActiveStores) elActiveStores.textContent = storesSet.size;
        if (elTotalRevenue) elTotalRevenue.textContent = `R$ ${totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        if (elAvgTicket) elAvgTicket.textContent = `R$ ${avgTicketGeneral.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

        // Converte em arrays e ordena
        const sellersList = Object.values(sellersMap).map(item => ({ name: item.name, val: item.points })).sort((a,b) => b.val - a.val);
        const storesList = Object.values(storesMap).map(item => ({ name: item.name, val: item.points })).sort((a,b) => b.val - a.val);
        const lensesList = Object.keys(lensesMap).map(k => ({ name: k, val: Number(lensesMap[k]) || 0 })).sort((a,b) => b.val - a.val);
        const arsList = Object.keys(arsMap).map(k => ({ name: k, val: Number(arsMap[k]) || 0 })).sort((a,b) => b.val - a.val);

        // Ticket Médio por Vendedor (v3.93)
        const sellersTicketList = Object.values(sellersMap).map(item => {
            const avg = item.salesCount > 0 ? (item.revenue / item.salesCount) : 0;
            const osText = item.salesCount === 1 ? '1 O.S.' : `${item.salesCount} O.S.`;
            const totText = `R$ ${item.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
            return {
                name: item.name,
                val: avg,
                extraInfo: `${osText} • Total ${totText}`
            };
        }).sort((a,b) => b.val - a.val);

        // Ticket Médio por Loja (v3.93)
        const storesTicketList = Object.values(storesMap).map(item => {
            const avg = item.salesCount > 0 ? (item.revenue / item.salesCount) : 0;
            const osText = item.salesCount === 1 ? '1 O.S.' : `${item.salesCount} O.S.`;
            const totText = `R$ ${item.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
            return {
                name: item.name,
                val: avg,
                extraInfo: `${osText} • Total ${totText}`
            };
        }).sort((a,b) => b.val - a.val);

        // Renderiza
        renderRankingList('dashRankingSellers', sellersList, 'points');
        renderRankingList('dashRankingStores', storesList, 'points');
        renderRankingList('dashRankingLenses', lensesList, 'sales');
        renderRankingList('dashRankingArs', arsList, 'sales');
        renderRankingList('dashRankingTicketSellers', sellersTicketList, 'currency');
        renderRankingList('dashRankingTicketStores', storesTicketList, 'currency');
    }

    function renderRankingList(containerId, list, type) {
        const container = document.getElementById(containerId);
        if (!container) return;
        if (!list || list.length === 0) {
            container.innerHTML = '<div style="padding: 15px 0; text-align: center; color: var(--text-muted); font-size: 11px;">Nenhum lançamento no período</div>';
            return;
        }

        const maxVal = list[0].val || 1;
        container.innerHTML = '';

        list.slice(0, 5).forEach((item, index) => {
            const rawVal = Number(item.val) || 0;
            const pct = maxVal > 0 ? (rawVal / maxVal) * 100 : 0;
            let valFormatted = '';
            let detailHtml = '';

            if (type === 'points') {
                valFormatted = `${rawVal} Pts`;
            } else if (type === 'sales') {
                const textSuffix = rawVal === 1 ? 'venda' : 'vendas';
                valFormatted = `${rawVal} ${textSuffix}`;
            } else if (type === 'currency') {
                valFormatted = `R$ ${rawVal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
                if (item.extraInfo) {
                    detailHtml = `<span style="font-size: 10px; color: var(--text-muted); font-weight: normal; margin-left: 4px;">(${escapeHtml(item.extraInfo)})</span>`;
                }
            }

            const valColor = type === 'currency' ? '#10b981' : 'var(--gold-light)';
            const barBg = type === 'currency' 
                ? 'linear-gradient(90deg, #059669, #10b981)' 
                : 'linear-gradient(90deg, #cfad52, #e5c060)';

            const itemHtml = `
                <div style="margin-bottom: 12px;">
                    <div style="display: flex; justify-content: space-between; align-items: baseline; font-size: 11px; margin-bottom: 4px; color: #fff;">
                        <span style="font-weight: 500; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 65%;" title="${escapeHtml(item.name)}">
                            #${index + 1} ${escapeHtml(item.name)} ${detailHtml}
                        </span>
                        <strong style="color: ${valColor}; white-space: nowrap; margin-left: 8px;">${valFormatted}</strong>
                    </div>
                    <div style="width: 100%; height: 5px; background: rgba(255,255,255,0.03); border-radius: 3px; overflow: hidden;">
                        <div style="width: ${pct}%; height: 100%; background: ${barBg}; border-radius: 3px;"></div>
                    </div>
                </div>
            `;
            container.insertAdjacentHTML('beforeend', itemHtml);
        });
    }

    function renderPremiosManager() {
        if (!adminPremiosTableBody || !adminConsolidadoTableBody) return;

        adminPremiosTableBody.innerHTML = '';
        adminConsolidadoTableBody.innerHTML = '';

        // Filtra dados da Tabela 1: Lançamentos de Vendas
        const vendedorVal = filterPremVendedor ? filterPremVendedor.value.trim().toLowerCase() : '';
        const lojaVal = filterPremLoja ? filterPremLoja.value.trim().toLowerCase() : '';
        const statusVal = filterPremStatus ? filterPremStatus.value : '';
        const premDateStartVal = filterPremDateStart ? filterPremDateStart.value : '';
        const premDateEndVal = filterPremDateEnd ? filterPremDateEnd.value : '';

        const filteredSales = allSubmittedSales.filter(sale => {
            const vendMatch = !vendedorVal || (sale.vendedor_nome || '').toLowerCase().includes(vendedorVal);
            const lojaMatch = !lojaVal || (sale.loja || '').toLowerCase().includes(lojaVal);
            const statusMatch = !statusVal || sale.status === statusVal;
            const dateMatch = saleMatchesDateRange(sale, premDateStartVal, premDateEndVal);
            return vendMatch && lojaMatch && statusMatch && dateMatch;
        });

        lastFilteredPremiosSales = filteredSales;

        // 1. Calcula Resumos Gerais baseando-se em TODOS os lançamentos (não filtrados)
        let ptsPendente = 0, countPendente = 0;
        let ptsSaldoAPagar = 0, countSaldoAPagar = 0;
        let ptsTotalPago = 0, countTotalPago = 0;

        allSubmittedSales.forEach(sale => {
            const salePts = getSalePoints(sale).totalPts;
            if (sale.status === 'Pendente') {
                ptsPendente += salePts;
                countPendente++;
            } else if (sale.status === 'Validado') {
                ptsSaldoAPagar += salePts;
                countSaldoAPagar++;
            } else if (sale.status === 'Pago') {
                ptsTotalPago += salePts;
                countTotalPago++;
            }
        });

        const cashPendente = ptsPendente * valorPontoConfig;
        const cashSaldoAPagar = ptsSaldoAPagar * valorPontoConfig;
        const cashTotalPago = ptsTotalPago * valorPontoConfig;

        document.getElementById('adminPendenteVal').textContent = `R$ ${cashPendente.toFixed(2)}`;
        document.getElementById('adminPendenteValOS').textContent = `${countPendente} O.S. Pendentes (${ptsPendente} Pts)`;

        document.getElementById('adminSaldoPagar').textContent = `R$ ${cashSaldoAPagar.toFixed(2)}`;
        document.getElementById('adminSaldoPagarOS').textContent = `${countSaldoAPagar} O.S. Validadas (${ptsSaldoAPagar} Pts)`;

        document.getElementById('adminTotalPago').textContent = `R$ ${cashTotalPago.toFixed(2)}`;
        document.getElementById('adminTotalPagoOS').textContent = `${countTotalPago} O.S. Pagas (${ptsTotalPago} Pts)`;

        // 2. Renderiza Tabela Detalhada (Lançamentos de Vendas Compacta com Expansão e Paginação)
        const groupByVal = filterPremGroupBy ? filterPremGroupBy.value : '';

        // Atualiza o Cabeçalho da Tabela dinamicamente conforme o agrupamento
        if (adminPremiosTableHead) {
            if (groupByVal === 'vendedor') {
                adminPremiosTableHead.innerHTML = `
                    <tr>
                        <th style="width: 45px; text-align: center;">+</th>
                        <th id="thSortPremSeller" style="text-align: left; padding-left: 15px; cursor: pointer; user-select: none;" title="Ordenar por Vendedor">
                            Vendedor / Ótica <span id="arrowSortPremSeller" style="font-size: 11px; margin-left: 4px; opacity: 0.4;">⇅</span>
                        </th>
                        <th style="text-align: center; min-width: 140px;">O.S. Vinculadas</th>
                        <th id="thSortPremPoints" style="text-align: center; min-width: 160px; cursor: pointer; user-select: none;" title="Ordenar por Pontuação / Valor">
                            Pontos / A Pagar <span id="arrowSortPremPoints" style="font-size: 11px; margin-left: 4px; opacity: 0.4;">⇅</span>
                        </th>
                        <th id="thSortPremStatus" style="text-align: center; min-width: 150px; cursor: pointer; user-select: none;" title="Ordenar por Status">
                            Status Resumo <span id="arrowSortPremStatus" style="font-size: 11px; margin-left: 4px; opacity: 0.4;">⇅</span>
                        </th>
                        <th style="text-align: center; width: 170px;">Ações</th>
                    </tr>
                `;
            } else {
                adminPremiosTableHead.innerHTML = `
                    <tr>
                        <th style="width: 45px; text-align: center;">+</th>
                        <th id="thSortPremSeller" style="text-align: left; padding-left: 15px; cursor: pointer; user-select: none;" title="Ordenar por Vendedor">
                            Vendedor <span id="arrowSortPremSeller" style="font-size: 11px; margin-left: 4px; opacity: 0.4;">⇅</span>
                        </th>
                        <th style="text-align: center; min-width: 130px;">
                            <label style="display: inline-flex; align-items: center; gap: 6px; cursor: pointer; font-size: 11px; margin: 0; text-transform: uppercase;">
                                <input type="checkbox" id="selectAllPremiosOS" title="Selecionar Todos para PDF" style="cursor: pointer;" />
                                <span>O.S.</span>
                            </label>
                        </th>
                        <th id="thSortPremPoints" style="text-align: center; cursor: pointer; user-select: none;" title="Ordenar por Pontuação">
                            Pontuação Total <span id="arrowSortPremPoints" style="font-size: 11px; margin-left: 4px; opacity: 0.4;">⇅</span>
                        </th>
                        <th id="thSortPremStatus" style="text-align: center; cursor: pointer; user-select: none;" title="Ordenar por Status">
                            Status <span id="arrowSortPremStatus" style="font-size: 11px; margin-left: 4px; opacity: 0.4;">⇅</span>
                        </th>
                        <th style="text-align: center; width: 170px;">Ações</th>
                    </tr>
                `;
                const newSelectAll = document.getElementById('selectAllPremiosOS');
                if (newSelectAll) {
                    newSelectAll.addEventListener('change', () => {
                        const startIndex = (currentPremiosPage - 1) * limitPremiosPerPage;
                        const paginatedSales = lastFilteredPremiosSales.slice(startIndex, startIndex + limitPremiosPerPage);
                        if (newSelectAll.checked) {
                            paginatedSales.forEach(s => selectedPremioIds.add(String(s.id)));
                        } else {
                            paginatedSales.forEach(s => selectedPremioIds.delete(String(s.id)));
                        }
                        if (adminPremiosTableBody) {
                            const checkboxes = adminPremiosTableBody.querySelectorAll('.chk-premio-os');
                            checkboxes.forEach(chk => {
                                chk.checked = newSelectAll.checked;
                            });
                        }
                    });
                }
            }

            const thSortSeller = document.getElementById('thSortPremSeller');
            const thSortPoints = document.getElementById('thSortPremPoints');
            const thSortStatus = document.getElementById('thSortPremStatus');

            if (thSortSeller) {
                thSortSeller.addEventListener('click', () => handlePremiosSort('seller', 'asc'));
            }
            if (thSortPoints) {
                thSortPoints.addEventListener('click', () => handlePremiosSort('points', 'desc'));
            }
            if (thSortStatus) {
                thSortStatus.addEventListener('click', () => handlePremiosSort('status', 'asc'));
            }
            updatePremiosSortIcons();
        }

        if (groupByVal === 'vendedor') {
            // Agrupamento por Vendedor
            const sellerGroupsMap = {};
            filteredSales.forEach(sale => {
                const vKey = sale.vendedor_id 
                    ? String(sale.vendedor_id) 
                    : (sale.vendedor_nome ? 'nome_' + sale.vendedor_nome.trim().toLowerCase() : 'os_' + (sale.os || Math.random()));
                
                if (!sellerGroupsMap[vKey]) {
                    sellerGroupsMap[vKey] = {
                        vendedor_id: sale.vendedor_id || '',
                        vendedor_nome: sale.vendedor_nome || 'Vendedor Desconhecido',
                        loja: sale.loja || '',
                        cpf: sale.cpf_vendedor || sale.cpf || '',
                        sales: [],
                        totalPts: 0,
                        validadosPts: 0,
                        pendentesPts: 0,
                        pagosPts: 0,
                        validadosCount: 0,
                        pendentesCount: 0,
                        pagosCount: 0,
                        totalValProdutos: 0
                    };
                }
                
                const ptsInfo = getSalePoints(sale);
                const ptsLente = ptsInfo.ptsLente;
                const ptsAr = ptsInfo.ptsAr;
                const pts = ptsInfo.totalPts;
                const valProdutos = Number(sale.valor_lente || 0) + Number(sale.valor_ar || 0);

                sellerGroupsMap[vKey].sales.push(sale);
                sellerGroupsMap[vKey].totalPts += pts;
                sellerGroupsMap[vKey].totalValProdutos += valProdutos;
                if (!sellerGroupsMap[vKey].loja && sale.loja) sellerGroupsMap[vKey].loja = sale.loja;

                const st = (sale.status || '').trim().toLowerCase();
                if (st === 'validado' || st === 'a pagar') {
                    sellerGroupsMap[vKey].validadosPts += pts;
                    sellerGroupsMap[vKey].validadosCount++;
                } else if (st === 'pendente') {
                    sellerGroupsMap[vKey].pendentesPts += pts;
                    sellerGroupsMap[vKey].pendentesCount++;
                } else if (st === 'pago' || st.startsWith('pago')) {
                    sellerGroupsMap[vKey].pagosPts += pts;
                    sellerGroupsMap[vKey].pagosCount++;
                }
            });

            const sellerGroups = Object.values(sellerGroupsMap).map(g => {
                g.valorAPagar = g.validadosPts * valorPontoConfig;
                g.valorTotalPremio = g.totalPts * valorPontoConfig;
                return g;
            });

            if (premiosSortField === 'seller') {
                sellerGroups.sort((a, b) => {
                    const cmp = (a.vendedor_nome || '').localeCompare(b.vendedor_nome || '', 'pt-BR');
                    return premiosSortDir === 'asc' ? cmp : -cmp;
                });
            } else if (premiosSortField === 'points') {
                sellerGroups.sort((a, b) => {
                    const ptsA = (a.valorAPagar > 0 ? a.valorAPagar : (a.totalPts * valorPontoConfig));
                    const ptsB = (b.valorAPagar > 0 ? b.valorAPagar : (b.totalPts * valorPontoConfig));
                    return premiosSortDir === 'asc' ? (ptsA - ptsB) : (ptsB - ptsA);
                });
            } else if (premiosSortField === 'status') {
                sellerGroups.sort((a, b) => {
                    const rankA = a.pendentesCount > 0 ? 1 : (a.validadosCount > 0 ? 2 : 3);
                    const rankB = b.pendentesCount > 0 ? 1 : (b.validadosCount > 0 ? 2 : 3);
                    return premiosSortDir === 'asc' ? (rankA - rankB) : (rankB - rankA);
                });
            } else {
                sellerGroups.sort((a, b) => (b.valorAPagar - a.valorAPagar) || (b.totalPts - a.totalPts) || (a.vendedor_nome || '').localeCompare(b.vendedor_nome || '', 'pt-BR'));
            }

            lastGroupedSellersCount = sellerGroups.length;

            const totalItems = sellerGroups.length;
            const totalPages = Math.max(1, Math.ceil(totalItems / limitPremiosPerPage));
            if (currentPremiosPage > totalPages) {
                currentPremiosPage = totalPages;
            }
            const startIndex = (currentPremiosPage - 1) * limitPremiosPerPage;
            const endIndex = startIndex + limitPremiosPerPage;
            const paginatedGroups = sellerGroups.slice(startIndex, endIndex);

            if (adminPremiosPaginationInfo) {
                adminPremiosPaginationInfo.textContent = `Página ${currentPremiosPage} de ${totalPages} (Mostrando ${totalItems === 0 ? 0 : startIndex + 1} a ${Math.min(endIndex, totalItems)} de ${totalItems} Vendedores)`;
            }
            if (btnPrevPagePremios) btnPrevPagePremios.disabled = currentPremiosPage === 1;
            if (btnNextPagePremios) btnNextPagePremios.disabled = currentPremiosPage === totalPages;

            if (sellerGroups.length === 0) {
                adminPremiosTableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 25px 0;">Nenhum vendedor ou lançamento corresponde aos filtros ativos.</td></tr>`;
            } else {
                paginatedGroups.forEach(group => {
                    const tr = document.createElement('tr');
                    tr.className = 'group-row-seller';

                    let statusBadges = [];
                    if (group.validadosCount > 0) {
                        statusBadges.push(`<span class="status-vendedor-validado" style="font-size:11px; padding:2px 7px; margin:2px; display:inline-block;">${group.validadosCount} A Pagar (R$ ${(group.validadosPts * valorPontoConfig).toFixed(2)})</span>`);
                    }
                    if (group.pendentesCount > 0) {
                        statusBadges.push(`<span class="status-vendedor-pendente" style="font-size:11px; padding:2px 7px; margin:2px; display:inline-block;">${group.pendentesCount} Pendente${group.pendentesCount > 1 ? 's' : ''}</span>`);
                    }
                    if (group.pagosCount > 0) {
                        statusBadges.push(`<span class="status-vendedor-pago" style="font-size:11px; padding:2px 7px; margin:2px; display:inline-block;">${group.pagosCount} Pago${group.pagosCount > 1 ? 's' : ''}</span>`);
                    }
                    if (statusBadges.length === 0) {
                        statusBadges.push(`<span style="color:var(--text-muted); font-size:11px;">Sem O.S.</span>`);
                    }

                    let actionButtons = `<div style="display: inline-flex; gap: 5px; align-items: center; justify-content: center; flex-wrap: wrap;">`;
                    if (group.pendentesCount > 0) {
                        actionButtons += `<button type="button" class="btn btn-success btn-xs btn-bulk-validate" data-vendedor-id="${escapeHtml(group.vendedor_id)}" data-name="${escapeHtml(group.vendedor_nome)}" style="padding: 4px 10px; font-size: 11px; font-weight: 700; border-radius: 4px;" title="Validar todas as ${group.pendentesCount} O.S. pendentes deste vendedor e encaminhar para a Apuração de Pagamentos">Validar Lote (${group.pendentesCount}) ✅</button>`;
                    }
                    actionButtons += `<button type="button" class="btn btn-outline-gold btn-xs btn-toggle-group-os" style="padding: 4px 8px; font-size: 11px;">Ver O.S. (${group.sales.length}) 📂</button></div>`;

                    tr.innerHTML = `
                        <td style="text-align: center;">
                            <button type="button" class="btn-toggle-group-icon" style="background: none; border: none; color: var(--gold-light); font-size: 16px; cursor: pointer; padding: 4px;" title="Expandir O.S.">+</button>
                        </td>
                        <td style="text-align: left; padding-left: 15px;">
                            <strong style="color: #fff; font-size: 13.5px;">${escapeHtml(group.vendedor_nome)}</strong>
                            <div style="font-size: 11.5px; color: var(--gold-light); margin-top: 2px;">🏬 ${escapeHtml(group.loja || 'Ótica não informada')}</div>
                        </td>
                        <td style="text-align: center;">
                            <span class="badge" style="background: rgba(212, 160, 23, 0.12); border: 1px solid rgba(212, 160, 23, 0.3); color: var(--gold-light); font-weight: 700; padding: 4px 10px; border-radius: 12px; font-size: 12px;">${group.sales.length} O.S.</span>
                        </td>
                        <td style="text-align: center;">
                            <div><strong style="color: #10b981; font-size: 13.5px;">R$ ${group.valorAPagar.toFixed(2)}</strong> <span style="font-size: 11px; color: #a7f3d0; font-weight: 600;">a pagar</span></div>
                            <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${group.totalPts} Pts totais (${(group.valorTotalPremio).toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})})</div>
                        </td>
                        <td style="text-align: center;">
                            <div style="display: flex; flex-direction: column; align-items: center; gap: 2px;">
                                ${statusBadges.join('')}
                            </div>
                        </td>
                        <td style="text-align: center; white-space: nowrap;">
                            ${actionButtons}
                        </td>
                    `;

                    // Linha expandida com a sub-tabela de O.S.
                    const trSubTable = document.createElement('tr');
                    trSubTable.className = 'group-subtable-row';
                    trSubTable.style.display = 'none';

                    let subRowsHtml = '';
                    group.sales.forEach(sale => {
                        const sValProdutos = Number(sale.valor_lente || 0) + Number(sale.valor_ar || 0);
                        const sPtsInfo = getSalePoints(sale);
                        const sPts = sPtsInfo.totalPts;
                        const sCash = sPts * valorPontoConfig;
                        const isChecked = selectedPremioIds.has(String(sale.id));

                        let sStatusBadge = '';
                        let sActionBtns = '';

                        if (sale.status === 'Pendente') {
                            sStatusBadge = `<span class="status-vendedor-pendente" style="font-size: 10.5px; padding: 2px 6px;">Pendente</span>`;
                            sActionBtns = `<button type="button" class="btn btn-success btn-xs btn-os-validate" data-id="${sale.id}" style="padding: 3px 6px; font-size: 10.5px; margin-right: 4px;">Validar ✅</button>`;
                        } else if (sale.status === 'Validado') {
                            sStatusBadge = `<span class="status-vendedor-validado" style="font-size: 10.5px; padding: 2px 6px;">Validado (Na Apuração) ⏳</span>`;
                        } else {
                            sStatusBadge = `<span class="status-vendedor-pago" style="font-size: 10.5px; padding: 2px 6px;">Pago ✅</span>`;
                        }

                        sActionBtns += `<button type="button" class="btn btn-outline-gold btn-xs btn-os-delete" data-id="${sale.id}" style="border-color: rgba(255, 85, 85, 0.3); color: #fca5a5; padding: 3px 6px; font-size: 10.5px;">🗑️</button>`;

                        const dtFormatada = sale.created_at ? new Date(sale.created_at).toLocaleDateString('pt-BR') : '-';

                        subRowsHtml += `
                            <tr style="border-bottom: 1px solid rgba(255,255,255,0.04); background: rgba(0,0,0,0.15);">
                                <td style="padding: 8px 10px; text-align: center;">
                                    <label style="display: inline-flex; align-items: center; gap: 6px; cursor: pointer; margin: 0; font-size: 12px;">
                                        <input type="checkbox" class="chk-premio-os" data-id="${sale.id}" ${isChecked ? 'checked' : ''} style="cursor: pointer;" />
                                        <code style="font-weight: 700; color: var(--gold-light); font-size: 12px;">#${escapeHtml(sale.os)}</code>
                                    </label>
                                </td>
                                <td style="padding: 8px 10px; font-size: 11.5px; color: #ddd; text-align: left;">
                                    <div><strong>${escapeHtml(sale.cliente_nome || 'Cliente não informado')}</strong></div>
                                    <div style="font-size: 10.5px; color: var(--text-muted);">Data: ${dtFormatada}</div>
                                </td>
                                <td style="padding: 8px 10px; font-size: 11.5px; text-align: left;">
                                    <div>${escapeHtml(sale.lente_familia || 'Lente Padrão')} <small style="color:var(--gold-light);">(${sPtsInfo.ptsLente} Ptos)</small></div>
                                    ${sale.ar_familia ? `<div style="color: var(--text-muted); font-size: 10.5px;">+ ${escapeHtml(sale.ar_familia)} (${sPtsInfo.ptsAr} Ptos)</div>` : ''}
                                </td>
                                <td style="padding: 8px 10px; font-size: 12px; text-align: center;">
                                    <div style="display: inline-flex; align-items: center; justify-content: center; gap: 6px;">
                                        <strong style="color: var(--gold-light);">${sPts} Pts</strong>
                                        <button type="button" class="btn-edit-sale-points" data-id="${sale.id}" title="Editar pontuação deste produto da data de corte para frente" style="background: rgba(197, 168, 92, 0.12); border: 1px solid rgba(197, 168, 92, 0.35); color: var(--gold-light); border-radius: 4px; padding: 2px 6px; font-size: 11px; cursor: pointer; line-height: 1.2;">✏️</button>
                                    </div>
                                    <div style="font-size: 10.5px; color: var(--text-muted);">R$ ${sValProdutos.toFixed(2)} venda</div>
                                </td>
                                <td style="padding: 8px 10px; font-size: 12px; text-align: center;">
                                    <strong style="color: #10b981;">R$ ${sCash.toFixed(2)}</strong>
                                </td>
                                <td style="padding: 8px 10px; text-align: center;">
                                    ${sStatusBadge}
                                </td>
                                <td style="padding: 8px 10px; text-align: center; white-space: nowrap;">
                                    <div style="display:inline-flex; gap:3px; align-items:center; justify-content:center;">
                                        ${sActionBtns}
                                    </div>
                                </td>
                            </tr>
                        `;
                    });

                    trSubTable.innerHTML = `
                        <td colspan="6" style="background: rgba(10, 10, 14, 0.7); padding: 12px 18px; border-left: 3px solid var(--gold-primary); border-bottom: 1px solid rgba(212, 160, 23, 0.2);">
                            <div style="margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px;">
                                <div style="font-size: 12px; font-weight: 700; color: var(--gold-light); text-transform: uppercase; letter-spacing: 0.5px;">
                                    📋 Ordens de Serviço de ${escapeHtml(group.vendedor_nome)} (${group.sales.length} O.S.)
                                </div>
                                <div style="font-size: 11.5px; color: #fff;">
                                    Total a Pagar deste vendedor: <strong style="color: #10b981; font-size: 13px;">R$ ${group.valorAPagar.toFixed(2)}</strong>
                                </div>
                            </div>
                            <div style="max-height: 280px; overflow-y: auto; border: 1px solid rgba(255,255,255,0.06); border-radius: 6px;">
                                <table style="width: 100%; border-collapse: collapse; font-size: 11.5px;">
                                    <thead>
                                        <tr style="background: rgba(255,255,255,0.04); color: var(--gold-light); font-size: 10.5px; text-transform: uppercase; border-bottom: 1px solid rgba(255,255,255,0.08);">
                                            <th style="padding: 6px 10px; text-align: center;">O.S.</th>
                                            <th style="padding: 6px 10px; text-align: left;">Cliente / Data</th>
                                            <th style="padding: 6px 10px; text-align: left;">Lente / Tratamento</th>
                                            <th style="padding: 6px 10px; text-align: center;">Pontuação</th>
                                            <th style="padding: 6px 10px; text-align: center;">Prêmio (R$)</th>
                                            <th style="padding: 6px 10px; text-align: center;">Status</th>
                                            <th style="padding: 6px 10px; text-align: center;">Ações</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${subRowsHtml}
                                    </tbody>
                                </table>
                            </div>
                        </td>
                    `;

                    // Toggle function
                    const toggleExpander = () => {
                        const isHidden = trSubTable.style.display === 'none';
                        trSubTable.style.display = isHidden ? 'table-row' : 'none';
                        const iconBtn = tr.querySelector('.btn-toggle-group-icon');
                        if (iconBtn) iconBtn.textContent = isHidden ? '➖' : '+';
                        const txtBtn = tr.querySelector('.btn-toggle-group-os');
                        if (txtBtn) txtBtn.textContent = isHidden ? `Ocultar O.S. 📂` : `Ver O.S. (${group.sales.length}) 📂`;
                    };

                    const iconBtn = tr.querySelector('.btn-toggle-group-icon');
                    if (iconBtn) iconBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleExpander(); });
                    
                    const txtBtn = tr.querySelector('.btn-toggle-group-os');
                    if (txtBtn) txtBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleExpander(); });

                    // Checkbox listeners in subtable
                    const subCheckboxes = trSubTable.querySelectorAll('.chk-premio-os');
                    subCheckboxes.forEach(chk => {
                        chk.addEventListener('change', () => {
                            const sid = chk.getAttribute('data-id');
                            if (sid) {
                                if (chk.checked) selectedPremioIds.add(String(sid));
                                else selectedPremioIds.delete(String(sid));
                            }
                            updateSelectAllPremiosCheckbox();
                        });
                    });

                    adminPremiosTableBody.appendChild(tr);
                    adminPremiosTableBody.appendChild(trSubTable);
                });
            }
        } else {
            // 2. Renderiza Tabela Detalhada Individual (Lançamentos de Vendas Compacta com Expansão e Paginação)
            if (premiosSortField === 'seller') {
                filteredSales.sort((a, b) => {
                    const cmp = (a.vendedor_nome || '').localeCompare(b.vendedor_nome || '', 'pt-BR');
                    return premiosSortDir === 'asc' ? cmp : -cmp;
                });
            } else if (premiosSortField === 'points') {
                filteredSales.sort((a, b) => {
                    const ptsA = getSalePoints(a).totalPts;
                    const ptsB = getSalePoints(b).totalPts;
                    return premiosSortDir === 'asc' ? (ptsA - ptsB) : (ptsB - ptsA);
                });
            } else if (premiosSortField === 'status') {
                const getStatusRank = (st) => {
                    const s = (st || '').trim().toLowerCase();
                    if (s === 'pendente') return 1;
                    if (s === 'validado' || s === 'a pagar') return 2;
                    return 3;
                };
                filteredSales.sort((a, b) => {
                    const rankA = getStatusRank(a.status);
                    const rankB = getStatusRank(b.status);
                    return premiosSortDir === 'asc' ? (rankA - rankB) : (rankB - rankA);
                });
            }

            const totalItems = filteredSales.length;
            const totalPages = Math.max(1, Math.ceil(totalItems / limitPremiosPerPage));
            if (currentPremiosPage > totalPages) {
                currentPremiosPage = totalPages;
            }
            const startIndex = (currentPremiosPage - 1) * limitPremiosPerPage;
            const endIndex = startIndex + limitPremiosPerPage;
            const paginatedSales = filteredSales.slice(startIndex, endIndex);

            if (adminPremiosPaginationInfo) {
                adminPremiosPaginationInfo.textContent = `Página ${currentPremiosPage} de ${totalPages} (Mostrando ${totalItems === 0 ? 0 : startIndex + 1} a ${Math.min(endIndex, totalItems)} de ${totalItems} O.S.)`;
            }
            if (btnPrevPagePremios) btnPrevPagePremios.disabled = currentPremiosPage === 1;
            if (btnNextPagePremios) btnNextPagePremios.disabled = currentPremiosPage === totalPages;

            if (filteredSales.length === 0) {
                adminPremiosTableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 25px 0;">Nenhum lançamento corresponde aos filtros ativos.</td></tr>`;
            } else {
                paginatedSales.forEach(sale => {
                    const totalVal = Number(sale.valor_lente || 0) + Number(sale.valor_ar || 0);
                    const ptsInfo = getSalePoints(sale);
                    const totalPts = ptsInfo.totalPts;
                    const cashReward = totalPts * valorPontoConfig;
                    const isChecked = selectedPremioIds.has(String(sale.id));

                    let statusText = '';
                    let actionBtn = '';

                    if (sale.status === 'Pendente') {
                        statusText = `<span class="status-vendedor-pendente">Pendente</span>`;
                        actionBtn = `<button type="button" class="btn btn-success btn-xs btn-os-validate" data-id="${sale.id}" style="padding: 4px 8px; font-size:11px; margin-right: 5px;" title="Validar O.S. e encaminhar para a Apuração de Pagamentos">Validar O.S. ✅</button>`;
                    } else if (sale.status === 'Validado') {
                        statusText = `<span class="status-vendedor-validado" title="Validado e encaminhado para Apuração de Pagamentos">Validado (Na Apuração) ⏳</span>`;
                    } else {
                        statusText = `<span class="status-vendedor-pago">Pago ✅</span>`;
                    }

                    // Botão de deletar lançamento
                    actionBtn += `<button type="button" class="btn btn-outline-gold btn-xs btn-os-delete" data-id="${sale.id}" style="border-color: rgba(255, 85, 85, 0.3); color: #fca5a5; padding: 4px 8px; font-size:11px;">🗑️ Excluir</button>`;

                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td style="text-align: center;">
                            <button type="button" class="btn-toggle-premio-details" style="background: none; border: none; color: var(--gold-light); font-size: 15px; cursor: pointer; padding: 4px;" title="Ver detalhes">+</button>
                        </td>
                        <td style="text-align: left; padding-left: 15px;"><strong>${escapeHtml(sale.vendedor_nome)}</strong></td>
                        <td style="text-align: center;">
                            <label style="display: inline-flex; align-items: center; gap: 6px; cursor: pointer; margin: 0; font-size: 12px;">
                                <input type="checkbox" class="chk-premio-os" data-id="${sale.id}" ${isChecked ? 'checked' : ''} style="cursor: pointer;" />
                                <code style="font-weight: 700; color: var(--gold-light); font-size: 12px;">${escapeHtml(sale.os)}</code>
                            </label>
                        </td>
                        <td style="text-align: center;">
                            <div style="display: inline-flex; align-items: center; justify-content: center; gap: 6px;">
                                <strong style="color: var(--gold-light); font-size: 12.5px;">${totalPts} Ptos</strong>
                                <button type="button" class="btn-edit-sale-points" data-id="${sale.id}" title="Editar pontuação deste produto da data de corte para frente" style="background: rgba(197, 168, 92, 0.12); border: 1px solid rgba(197, 168, 92, 0.35); color: var(--gold-light); border-radius: 4px; padding: 2px 6px; font-size: 11px; cursor: pointer; line-height: 1.2;">✏️</button>
                            </div>
                        </td>
                        <td style="text-align: center;">${statusText}</td>
                        <td style="text-align: center; white-space: nowrap;"><div style="display:inline-flex; gap:4px; align-items:center; justify-content:center;">${actionBtn}</div></td>
                    `;

                    // Linha de Detalhes Adicionais (+)
                    const trDetails = document.createElement('tr');
                    trDetails.style.display = 'none';
                    trDetails.innerHTML = `
                        <td></td>
                        <td colspan="5" style="background: rgba(0,0,0,0.3); padding: 14px 18px; border-radius: 8px; border-left: 3px solid var(--gold-primary);">
                            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 15px; font-size: 11.5px; text-align: left;">
                                <div><strong style="color: var(--gold-light);">Loja / Ótica:</strong><br>${escapeHtml(sale.loja || 'N/A')}</div>
                                <div><strong style="color: var(--gold-light);">Paciente / Cliente:</strong><br>${escapeHtml(sale.cliente_nome || 'N/A')}</div>
                                <div><strong style="color: var(--gold-light);">Família da Lente:</strong><br>${escapeHtml(sale.lente_familia || 'N/A')} <span style="color:var(--text-muted);">(${ptsInfo.ptsLente} Ptos)</span></div>
                                <div><strong style="color: var(--gold-light);">Tratamento Antirreflexo:</strong><br>${escapeHtml(sale.ar_familia || 'N/A')} <span style="color:var(--text-muted);">(${ptsInfo.ptsAr} Ptos)</span></div>
                                <div><strong style="color: var(--gold-light);">Total Produtos:</strong><br><span style="color: #fff; font-weight: 600;">R$ ${totalVal.toFixed(2)}</span></div>
                                <div><strong style="color: var(--gold-light);">Prêmio Calculado:</strong><br><span style="color: #10b981; font-weight: 700;">R$ ${cashReward.toFixed(2)}</span></div>
                                <div><strong style="color: var(--gold-light);">Data do Lançamento:</strong><br>${sale.created_at ? new Date(sale.created_at).toLocaleString('pt-BR') : 'N/A'}</div>
                                <div><strong style="color: var(--gold-light);">Registro:</strong><br>O.S. #${escapeHtml(sale.os)}</div>
                            </div>
                        </td>
                    `;

                    // Toggle do botão +
                    const btnToggle = tr.querySelector('.btn-toggle-premio-details');
                    if (btnToggle) {
                        btnToggle.addEventListener('click', () => {
                            const isHidden = trDetails.style.display === 'none';
                            trDetails.style.display = isHidden ? 'table-row' : 'none';
                            btnToggle.textContent = isHidden ? '➖' : '+';
                        });
                    }

                    // Checkbox individual
                    const chk = tr.querySelector('.chk-premio-os');
                    if (chk) {
                        chk.addEventListener('change', () => {
                            if (chk.checked) {
                                selectedPremioIds.add(String(sale.id));
                            } else {
                                selectedPremioIds.delete(String(sale.id));
                            }
                            updateSelectAllPremiosCheckbox();
                        });
                    }

                    adminPremiosTableBody.appendChild(tr);
                    adminPremiosTableBody.appendChild(trDetails);
                });
            }
        }
        updateSelectAllPremiosCheckbox();

        // 3. Renderiza Tabela de Apuração Consolidada por Vendedor (Card 2) com Subtotal e Total Geral
        const sellersList = (loadedMembersList || []).filter(m => m.tipo === 'vend');
        const apuracaoStatusVal = filterApuracaoStatus ? filterApuracaoStatus.value : '';
        const apuracaoVendVal = filterApuracaoVendedor ? filterApuracaoVendedor.value.trim().toLowerCase() : '';
        const apuracaoLojaVal = filterApuracaoLoja ? filterApuracaoLoja.value.trim().toLowerCase() : '';
        const apuracaoDateStartVal = filterApuracaoDateStart ? filterApuracaoDateStart.value : '';
        const apuracaoDateEndVal = filterApuracaoDateEnd ? filterApuracaoDateEnd.value : '';

        const buildApuracaoGroups = (salesList) => {
            const groupsMap = {};

            salesList.forEach(sale => {
                const st = (sale.status || '').trim().toLowerCase();
                const isValidado = (st === 'validado' || st === 'a pagar');
                const isMatchStatus = apuracaoStatusVal === 'Todos' ? true : isValidado;

                if (isMatchStatus) {
                    const vKey = sale.vendedor_id 
                        ? String(sale.vendedor_id) 
                        : (sale.vendedor_nome ? 'nome_' + sale.vendedor_nome.trim().toLowerCase() : 'vend_' + (sale.os || Math.random()));

                    if (!groupsMap[vKey]) {
                        groupsMap[vKey] = {
                            key: vKey,
                            vendedor_id: sale.vendedor_id || '',
                            vendedor_nome: sale.vendedor_nome || 'Vendedor Desconhecido',
                            loja: sale.loja || '',
                            cpf: sale.cpf_vendedor || sale.cpf || '',
                            sales: [],
                            total_pontos: 0,
                            validados_pontos: 0,
                            validados_count: 0
                        };
                    }

                    const pts = getSalePoints(sale).totalPts;
                    groupsMap[vKey].sales.push(sale);
                    groupsMap[vKey].total_pontos += pts;
                    if (!groupsMap[vKey].loja && sale.loja) groupsMap[vKey].loja = sale.loja;

                    if (isValidado) {
                        groupsMap[vKey].validados_pontos += pts;
                        groupsMap[vKey].validados_count++;
                    }
                }
            });

            return Object.values(groupsMap).map(g => {
                g.subtotal_a_pagar = g.validados_pontos * valorPontoConfig;
                return g;
            });
        };

        // "Geral" = todas as O.S. sem filtros; visão filtrada = O.S. dentro do período escolhido
        const allApuracaoGroups = buildApuracaoGroups(allSubmittedSales);
        const hasApuracaoPeriod = !!(apuracaoDateStartVal || apuracaoDateEndVal);
        const periodApuracaoGroups = hasApuracaoPeriod
            ? buildApuracaoGroups(allSubmittedSales.filter(s => saleMatchesDateRange(s, apuracaoDateStartVal, apuracaoDateEndVal)))
            : allApuracaoGroups;

        const filteredApuracaoGroups = periodApuracaoGroups.filter(g => {
            const vendMatch = !apuracaoVendVal || (g.vendedor_nome || '').toLowerCase().includes(apuracaoVendVal);
            const lojaMatch = !apuracaoLojaVal || (g.loja || '').toLowerCase().includes(apuracaoLojaVal);
            return vendMatch && lojaMatch;
        });

        filteredApuracaoGroups.sort((a, b) => (b.subtotal_a_pagar - a.subtotal_a_pagar) || (b.total_pontos - a.total_pontos) || a.vendedor_nome.localeCompare(b.vendedor_nome));

        lastFilteredApuracaoRows = filteredApuracaoGroups;
        lastAllApuracaoRows = allApuracaoGroups;

        // Calcula Totais Gerais da Apuração
        let totalGeralVendedores = filteredApuracaoGroups.length;
        let totalGeralOS = 0;
        let totalGeralPontos = 0;
        let totalGeralCash = 0;

        filteredApuracaoGroups.forEach(g => {
            totalGeralOS += g.validados_count;
            totalGeralPontos += g.validados_pontos;
            totalGeralCash += g.subtotal_a_pagar;
        });

        const adminConsolidadoFixedSummary = document.getElementById('adminConsolidadoFixedSummary');
        if (adminConsolidadoFixedSummary) {
            adminConsolidadoFixedSummary.innerHTML = `
                <div style="display: inline-flex; align-items: center; gap: 10px; flex-shrink: 0;">
                    <span style="font-size: 12.5px; font-weight: 800; color: var(--gold-light); text-transform: uppercase; letter-spacing: 0.5px;">💰 TOTAL GERAL (A PAGAR):</span>
                    <span class="badge" style="background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.4); color: #10b981; font-weight: 700; padding: 3px 10px; border-radius: 12px; font-size: 12px;">${totalGeralOS} O.S. Validadas</span>
                </div>
                <div style="display: inline-flex; align-items: center; gap: 16px; flex-shrink: 0;">
                    <div style="font-size: 12px; color: var(--text-muted);">
                        Vendedores com Saldo: <strong style="color: #fff; font-size: 12.5px;">${totalGeralVendedores}</strong>
                    </div>
                    <div style="font-size: 12px; color: var(--gold-light);">
                        Pontuação Acumulada: <strong style="color: var(--gold-light); font-size: 13px;">${totalGeralPontos} Pts</strong>
                    </div>
                    <div style="background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(16, 185, 129, 0.35); padding: 4px 12px; border-radius: 6px; display: inline-flex; align-items: center; gap: 6px;">
                        <span style="font-size: 11px; color: #a7f3d0; text-transform: uppercase; font-weight: 600;">TOTAL A PAGAR:</span>
                        <strong style="color: #10b981; font-size: 15px;">R$ ${totalGeralCash.toFixed(2)}</strong>
                    </div>
                </div>
            `;
        }

        const adminConsolidadoTableFoot = document.getElementById('adminConsolidadoTableFoot');
        if (adminConsolidadoTableFoot) {
            adminConsolidadoTableFoot.innerHTML = `
                <tr>
                    <td colspan="2" style="text-align: right; padding: 12px 15px; color: var(--gold-light); font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px;">
                        <strong>TOTAL GERAL ACUMULADO (A PAGAR):</strong>
                    </td>
                    <td style="text-align: center; padding: 12px; color: #fff; font-size: 13px;">
                        <span class="badge" style="background: rgba(16, 185, 129, 0.15); border: 1px solid rgba(16, 185, 129, 0.4); color: #10b981; font-weight: 700; padding: 4px 10px; border-radius: 12px; font-size: 12px;">${totalGeralOS} O.S. Validadas</span>
                    </td>
                    <td style="text-align: center; padding: 12px;">
                        <strong style="color: #10b981; font-size: 15px;">R$ ${totalGeralCash.toFixed(2)}</strong>
                        <div style="font-size: 11px; color: var(--gold-light);">${totalGeralPontos} Pts totais</div>
                    </td>
                    <td style="text-align: center; padding: 12px; font-size: 11.5px; color: var(--text-muted);">
                        ${totalGeralVendedores} Vendedores a Pagar
                    </td>
                </tr>
            `;
        }

        if (filteredApuracaoGroups.length === 0) {
            adminConsolidadoTableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 25px 0;">Nenhum vendedor possui saldo pendente de pagamento correspondente aos filtros.</td></tr>`;
        } else {
            filteredApuracaoGroups.forEach(group => {
                const sellerInfo = getSellerInfo(group, sellersList);
                const storeDisplay = group.loja || sellerInfo.loja_clinica || 'Não informada';

                const tr = document.createElement('tr');
                tr.className = 'group-row-apuracao';

                tr.innerHTML = `
                    <td style="text-align: left; padding: 10px 15px;">
                        <div style="display: flex; align-items: center; gap: 8px;">
                            <button type="button" class="btn-toggle-apuracao-icon" style="background: none; border: none; color: var(--gold-light); font-size: 16px; cursor: pointer; padding: 4px;" title="Expandir O.S. deste vendedor">+</button>
                            <strong style="color: #fff; font-size: 13.5px; cursor: pointer;" class="btn-toggle-apuracao-name" title="Clique para expandir/recolher">${escapeHtml(group.vendedor_nome)}</strong>
                        </div>
                    </td>
                    <td style="text-align: left; padding-left: 12px;">
                        <div style="font-weight: 600; color: var(--gold-light); font-size: 12.5px;">🏬 ${escapeHtml(storeDisplay)}</div>
                    </td>
                    <td style="text-align: center;">
                        <span class="badge" style="background: rgba(16, 185, 129, 0.12); border: 1px solid rgba(16, 185, 129, 0.35); color: #10b981; font-weight: 700; padding: 4px 10px; border-radius: 12px; font-size: 12px;">${group.validados_count} O.S. A Pagar</span>
                    </td>
                    <td style="text-align: center;">
                        <div><strong style="color: #10b981; font-size: 14px;">R$ ${group.subtotal_a_pagar.toFixed(2)}</strong> <span style="font-size: 11px; color: #a7f3d0; font-weight: 600;">Subtotal</span></div>
                        <div style="font-size: 11px; color: var(--gold-light); margin-top: 2px;">${group.validados_pontos} Pts acumulados</div>
                    </td>
                    <td style="text-align: center; white-space: nowrap;">
                        <button type="button" class="btn btn-success btn-xs btn-bulk-payout" data-vendedor-id="${escapeHtml(group.vendedor_id)}" data-name="${escapeHtml(group.vendedor_nome)}" data-vendedor-key="${escapeHtml(group.key)}" style="padding: 5px 12px; font-size: 11.5px; font-weight: 700; border-radius: 4px;" title="Pagar todas as O.S. ou as selecionadas deste vendedor">Pagar Todos 💰</button>
                    </td>
                `;

                // Sub-tabela de Ordens por Vendedor (Card 2)
                const trSubTable = document.createElement('tr');
                trSubTable.className = 'apuracao-subtable-row';
                trSubTable.setAttribute('data-vendedor-key', group.key);
                trSubTable.style.display = 'none';

                let subRowsHtml = '';
                group.sales.forEach(sale => {
                    const sValProdutos = Number(sale.valor_lente || 0) + Number(sale.valor_ar || 0);
                    const sPtsInfo = getSalePoints(sale);
                    const sPts = sPtsInfo.totalPts;
                    const sCash = sPts * valorPontoConfig;
                    const isChecked = true;

                    let sStatusBadge = '';
                    let sActionBtns = '';

                    const st = (sale.status || '').trim().toLowerCase();
                    if (st === 'validado' || st === 'a pagar') {
                        sStatusBadge = `<span class="status-vendedor-validado" style="font-size: 10.5px; padding: 2px 6px;">A Pagar</span>`;
                        sActionBtns = `<button type="button" class="btn btn-primary btn-xs btn-os-pay" data-id="${sale.id}" style="padding: 3px 8px; font-size: 11px; background: var(--gold-light); color:#000; font-weight:700;">Pagar 💵</button>`;
                    } else if (st === 'pago' || st.startsWith('pago')) {
                        sStatusBadge = `<span class="status-vendedor-pago" style="font-size: 10.5px; padding: 2px 6px;">Pago ✅</span>`;
                    } else {
                        sStatusBadge = `<span class="status-vendedor-pendente" style="font-size: 10.5px; padding: 2px 6px;">Pendente</span>`;
                    }

                    const dtFormatada = sale.created_at ? new Date(sale.created_at).toLocaleDateString('pt-BR') : '-';

                    subRowsHtml += `
                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.04); background: rgba(0,0,0,0.15);">
                            <td style="padding: 8px 10px; text-align: center;">
                                <label style="display: inline-flex; align-items: center; gap: 6px; cursor: pointer; margin: 0; font-size: 12px;">
                                    <input type="checkbox" class="chk-apuracao-os" data-id="${sale.id}" data-vendedor-key="${group.key}" ${isChecked ? 'checked' : ''} style="cursor: pointer;" />
                                    <code style="font-weight: 700; color: var(--gold-light); font-size: 12px;">#${escapeHtml(sale.os)}</code>
                                </label>
                            </td>
                            <td style="padding: 8px 10px; font-size: 11.5px; color: #ddd; text-align: left;">
                                <div><strong>${escapeHtml(sale.cliente_nome || 'Cliente não informado')}</strong></div>
                                <div style="font-size: 10.5px; color: var(--text-muted);">Data: ${dtFormatada}</div>
                            </td>
                            <td style="padding: 8px 10px; font-size: 11.5px; text-align: left;">
                                <div>${escapeHtml(sale.lente_familia || 'Lente Padrão')} <small style="color:var(--gold-light);">(${sPtsInfo.ptsLente} Pts)</small></div>
                                ${sale.ar_familia ? `<div style="color: var(--text-muted); font-size: 10.5px;">+ ${escapeHtml(sale.ar_familia)} (${sPtsInfo.ptsAr} Pts)</div>` : ''}
                            </td>
                            <td style="padding: 8px 10px; font-size: 12px; text-align: center;">
                                <div style="display: inline-flex; align-items: center; justify-content: center; gap: 6px;">
                                    <strong style="color: var(--gold-light);">${sPts} Pts</strong>
                                    <button type="button" class="btn-edit-sale-points" data-id="${sale.id}" title="Editar pontuação deste produto da data de corte para frente" style="background: rgba(197, 168, 92, 0.12); border: 1px solid rgba(197, 168, 92, 0.35); color: var(--gold-light); border-radius: 4px; padding: 2px 6px; font-size: 11px; cursor: pointer; line-height: 1.2;">✏️</button>
                                </div>
                                <div style="font-size: 10.5px; color: var(--text-muted);">R$ ${sValProdutos.toFixed(2)} venda</div>
                            </td>
                            <td style="padding: 8px 10px; font-size: 12px; text-align: center;">
                                <strong style="color: #10b981;">R$ ${sCash.toFixed(2)}</strong>
                            </td>
                            <td style="padding: 8px 10px; text-align: center;">
                                ${sStatusBadge}
                            </td>
                            <td style="padding: 8px 10px; text-align: center; white-space: nowrap;">
                                <div style="display:inline-flex; gap:3px; align-items:center; justify-content:center;">
                                    ${sActionBtns}
                                </div>
                            </td>
                        </tr>
                    `;
                });

                trSubTable.innerHTML = `
                    <td colspan="5" style="background: rgba(10, 10, 14, 0.7); padding: 10px 15px; border-left: 3px solid #10b981; border-bottom: 1px solid rgba(16, 185, 129, 0.25);">
                        <div style="max-height: 280px; overflow-y: auto; border: 1px solid rgba(255,255,255,0.06); border-radius: 6px;">
                            <table style="width: 100%; border-collapse: collapse; font-size: 11.5px;">
                                <thead>
                                    <tr style="background: rgba(255,255,255,0.04); color: var(--gold-light); font-size: 10.5px; text-transform: uppercase; border-bottom: 1px solid rgba(255,255,255,0.08);">
                                        <th style="padding: 6px 10px; text-align: center;">O.S.</th>
                                        <th style="padding: 6px 10px; text-align: left;">Cliente / Data</th>
                                        <th style="padding: 6px 10px; text-align: left;">Lente / Tratamento</th>
                                        <th style="padding: 6px 10px; text-align: center;">Pontuação</th>
                                        <th style="padding: 6px 10px; text-align: center;">Valor a Pagar</th>
                                        <th style="padding: 6px 10px; text-align: center;">Status</th>
                                        <th style="padding: 6px 10px; text-align: center;">Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${subRowsHtml}
                                </tbody>
                            </table>
                        </div>
                    </td>
                `;

                // Toggle expander function
                const toggleApuracaoExpander = () => {
                    const isHidden = trSubTable.style.display === 'none';
                    trSubTable.style.display = isHidden ? 'table-row' : 'none';
                    const iconBtn = tr.querySelector('.btn-toggle-apuracao-icon');
                    if (iconBtn) iconBtn.textContent = isHidden ? '➖' : '+';
                };

                const iconBtn = tr.querySelector('.btn-toggle-apuracao-icon');
                if (iconBtn) iconBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleApuracaoExpander(); });
                
                const nameClickable = tr.querySelector('.btn-toggle-apuracao-name');
                if (nameClickable) nameClickable.addEventListener('click', (e) => { e.stopPropagation(); toggleApuracaoExpander(); });

                adminConsolidadoTableBody.appendChild(tr);
                adminConsolidadoTableBody.appendChild(trSubTable);
            });
        }

        // Filtros do Card 3 (Histórico de Pagos Consolidado)
        const histStatusVal = filterHistPagosStatus ? filterHistPagosStatus.value : '';
        const pagosPorVendedor = {};
        allSubmittedSales.forEach(sale => {
            const st = (sale.status || '').trim().toLowerCase();
            if (st === 'pago' || st.startsWith('pago')) {
                const vKey = sale.vendedor_id ? String(sale.vendedor_id) : (sale.vendedor_nome ? 'nome_' + sale.vendedor_nome.trim().toLowerCase() : 'vend_' + (sale.os || Math.random()));
                if (!pagosPorVendedor[vKey]) {
                    pagosPorVendedor[vKey] = {
                        vendedor_nome: sale.vendedor_nome || 'Vendedor Desconhecido',
                        loja: sale.loja || '',
                        total_pontos: 0,
                        vendedor_id: sale.vendedor_id || '',
                        cpf: sale.cpf_vendedor || sale.cpf || '',
                        status: 'Pago'
                    };
                }
                pagosPorVendedor[vKey].total_pontos += getSalePoints(sale).totalPts;
                if (!pagosPorVendedor[vKey].loja && sale.loja) pagosPorVendedor[vKey].loja = sale.loja;
            }
        });

        let allConsolidadoPagosRows = Object.values(pagosPorVendedor);

        if (histStatusVal === 'Todos') {
            const todosHistPorVendedor = {};
            allSubmittedSales.forEach(sale => {
                const vKey = sale.vendedor_id ? String(sale.vendedor_id) : (sale.vendedor_nome ? 'nome_' + sale.vendedor_nome.trim().toLowerCase() : 'vend_' + (sale.os || Math.random()));
                if (!todosHistPorVendedor[vKey]) {
                    todosHistPorVendedor[vKey] = {
                        vendedor_nome: sale.vendedor_nome || 'Vendedor Desconhecido',
                        loja: sale.loja || '',
                        total_pontos: 0,
                        vendedor_id: sale.vendedor_id || '',
                        cpf: sale.cpf_vendedor || sale.cpf || '',
                        status: sale.status || 'Pago'
                    };
                }
                todosHistPorVendedor[vKey].total_pontos += getSalePoints(sale).totalPts;
                if (!todosHistPorVendedor[vKey].loja && sale.loja) todosHistPorVendedor[vKey].loja = sale.loja;
            });
            allConsolidadoPagosRows = Object.values(todosHistPorVendedor);
        }

        const histVendVal = filterHistPagosVendedor ? filterHistPagosVendedor.value.trim().toLowerCase() : '';
        const histLojaVal = filterHistPagosLoja ? filterHistPagosLoja.value.trim().toLowerCase() : '';

        const filteredConsolidadoPagosRows = allConsolidadoPagosRows.filter(row => {
            const vendMatch = !histVendVal || (row.vendedor_nome || '').toLowerCase().includes(histVendVal);
            const lojaMatch = !histLojaVal || (row.loja || '').toLowerCase().includes(histLojaVal);
            return vendMatch && lojaMatch;
        });

        lastFilteredHistPagosRows = filteredConsolidadoPagosRows;
        lastAllHistPagosRows = allConsolidadoPagosRows;

        // Paginação do Histórico (25 vendedores por página)
        const histTotalItems = filteredConsolidadoPagosRows.length;
        const histTotalPages = Math.max(1, Math.ceil(histTotalItems / limitHistPagosPerPage));
        if (currentHistPagosPage > histTotalPages) currentHistPagosPage = histTotalPages;
        if (currentHistPagosPage < 1) currentHistPagosPage = 1;
        const histStartIndex = (currentHistPagosPage - 1) * limitHistPagosPerPage;
        const histEndIndex = histStartIndex + limitHistPagosPerPage;
        const histPageRows = filteredConsolidadoPagosRows.slice(histStartIndex, histEndIndex);

        const histPaginationInfo = document.getElementById('adminHistPagosPaginationInfo');
        if (histPaginationInfo) {
            histPaginationInfo.textContent = `Página ${currentHistPagosPage} de ${histTotalPages} (Mostrando ${histTotalItems === 0 ? 0 : histStartIndex + 1} a ${Math.min(histEndIndex, histTotalItems)} de ${histTotalItems} vendedores)`;
        }
        if (btnPrevPageHistPagos) btnPrevPageHistPagos.disabled = currentHistPagosPage === 1;
        if (btnNextPageHistPagos) btnNextPageHistPagos.disabled = currentHistPagosPage >= histTotalPages;

        const adminConsolidadoPagosTableBody = document.getElementById('adminConsolidadoPagosTableBody');
        if (adminConsolidadoPagosTableBody) {
            adminConsolidadoPagosTableBody.innerHTML = '';
            if (filteredConsolidadoPagosRows.length === 0) {
                adminConsolidadoPagosTableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted); padding: 20px 0;">Nenhum pagamento correspondente aos filtros ativos.</td></tr>`;
            } else {
                histPageRows.forEach(row => {
                    const sellerInfo = getSellerInfo(row, sellersList);
                    const totalCashPaid = row.total_pontos * valorPontoConfig;
                    const storeDisplay = row.loja || sellerInfo.loja_clinica || 'Não informada';
                    const cpfDisplay = sellerInfo.cpf_cnpj || row.cpf || 'n/d';

                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <td><strong>${escapeHtml(row.vendedor_nome)}</strong></td>
                        <td><code>${escapeHtml(cpfDisplay)}</code></td>
                        <td>${escapeHtml(storeDisplay)}</td>
                        <td>
                            <strong style="color: #60a5fa; font-size:16px;">R$ ${totalCashPaid.toFixed(2)}</strong>
                            <br><small style="color:var(--text-muted);">${row.total_pontos} Pts pagos</small>
                        </td>
                        <td><span class="status-vendedor-pago">Pago e Conciliado ✅</span></td>
                    `;
                    adminConsolidadoPagosTableBody.appendChild(tr);
                });
            }
        }

        // Resumo final (fora do card): Total Geral x Selecionados pelos filtros ativos
        const histSummaryEl = document.getElementById('adminHistPagosSummary');
        if (histSummaryEl) {
            const sumHist = (rows) => {
                const pts = rows.reduce((acc, r) => acc + (Number(r.total_pontos) || 0), 0);
                return { count: rows.length, pts, cash: pts * valorPontoConfig };
            };
            const histTotal = sumHist(allConsolidadoPagosRows);
            const histSel = sumHist(filteredConsolidadoPagosRows);
            const histBlock = (label, color, borderColor, bg, data) => `
                <div style="display: inline-flex; align-items: center; gap: 14px; flex-wrap: wrap;">
                    <span style="font-size: 12px; font-weight: 800; color: ${color}; text-transform: uppercase; letter-spacing: 0.5px;">${label}</span>
                    <span style="font-size: 12px; color: var(--text-muted);">Vendedores: <strong style="color: #fff;">${data.count}</strong></span>
                    <span style="font-size: 12px; color: var(--gold-light);">Pontos Pagos: <strong>${data.pts} Pts</strong></span>
                    <span style="background: ${bg}; border: 1px solid ${borderColor}; padding: 3px 12px; border-radius: 6px; font-size: 12px; color: ${color};">Total Pago: <strong style="font-size: 14px;">R$ ${data.cash.toFixed(2)}</strong></span>
                </div>
            `;
            histSummaryEl.innerHTML =
                histBlock('📊 Total Geral', '#60a5fa', 'rgba(96, 165, 250, 0.35)', 'rgba(96, 165, 250, 0.10)', histTotal) +
                histBlock('🎯 Selecionados (filtros)', '#10b981', 'rgba(16, 185, 129, 0.35)', 'rgba(16, 185, 129, 0.12)', histSel);
        }

        // Configura os Listeners dos botões de ação do relatório
        configureRelatorioActions();
    }

    // -------------------------------------------------------------
    // Funções de Geração de PDF - Módulo de Prêmios e Dashboard (v3.87)
    // -------------------------------------------------------------
    function generateDashboardPerformancePDF(items, title = 'Dashboard de Performance & Rankings') {
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            alert('Por favor, permita pop-ups para abrir a versão de impressão!');
            return;
        }

        // 1. Calcula Métricas Rápidas
        const totalSales = items.length;
        let totalPoints = 0;
        let totalRevenue = 0;
        const storesSet = new Set();
        const sellersMap = {};
        const storesMap = {};
        const lensesMap = {};
        const arsMap = {};

        items.forEach(sale => {
            const pts = getSalePoints(sale).totalPts;
            const saleRev = getSaleRevenue(sale);

            totalPoints += pts;
            totalRevenue += saleRev;

            const currentStore = getSaleCurrentStore(sale);
            if (currentStore && currentStore !== 'Sem Loja') {
                storesSet.add(currentStore.toLowerCase());
            }

            // Vendedores (agrupamento inteligente insensível a maiúsculas/minúsculas)
            const rawSeller = (sale.vendedor_nome || 'Desconhecido').trim();
            const sellerKey = rawSeller.toLowerCase();
            if (!sellersMap[sellerKey]) {
                sellersMap[sellerKey] = { name: rawSeller, points: 0, salesCount: 0, revenue: 0 };
            }
            if (rawSeller !== rawSeller.toLowerCase() && (sellersMap[sellerKey].name === sellersMap[sellerKey].name.toLowerCase() || rawSeller.length > sellersMap[sellerKey].name.length)) {
                sellersMap[sellerKey].name = rawSeller;
            }
            sellersMap[sellerKey].points += pts;
            sellersMap[sellerKey].salesCount++;
            sellersMap[sellerKey].revenue += saleRev;

            // Lojas (agrupamento inteligente baseado na loja atual do vendedor)
            const storeKey = currentStore.toLowerCase();
            if (!storesMap[storeKey]) {
                storesMap[storeKey] = { name: currentStore, points: 0, salesCount: 0, revenue: 0 };
            }
            if (currentStore !== currentStore.toLowerCase() && (storesMap[storeKey].name === storesMap[storeKey].name.toLowerCase() || currentStore.length > storesMap[storeKey].name.length)) {
                storesMap[storeKey].name = currentStore;
            }
            storesMap[storeKey].points += pts;
            storesMap[storeKey].salesCount++;
            storesMap[storeKey].revenue += saleRev;

            // Lentes
            if (sale.lente_familia) {
                const lens = sale.lente_familia;
                if (!lensesMap[lens]) lensesMap[lens] = 0;
                lensesMap[lens]++;
            }

            // Antirreflexos
            if (sale.ar_familia) {
                const ar = sale.ar_familia;
                if (!arsMap[ar]) arsMap[ar] = 0;
                arsMap[ar]++;
            }
        });

        const avgPoints = totalSales > 0 ? Math.round(totalPoints / totalSales) : 0;
        const avgTicketGeneral = totalSales > 0 ? (totalRevenue / totalSales) : 0;
        const activeStoresCount = storesSet.size;

        const sellersList = Object.values(sellersMap).map(item => ({ name: item.name, val: item.points })).sort((a,b) => b.val - a.val);
        const storesList = Object.values(storesMap).map(item => ({ name: item.name, val: item.points })).sort((a,b) => b.val - a.val);
        const lensesList = Object.keys(lensesMap).map(k => ({ name: k, val: lensesMap[k] })).sort((a,b) => b.val - a.val);
        const arsList = Object.keys(arsMap).map(k => ({ name: k, val: arsMap[k] })).sort((a,b) => b.val - a.val);

        // Ticket Médio por Vendedor
        const sellersTicketList = Object.values(sellersMap).map(item => {
            const avg = item.salesCount > 0 ? (item.revenue / item.salesCount) : 0;
            const osText = item.salesCount === 1 ? '1 O.S.' : `${item.salesCount} O.S.`;
            const totText = `R$ ${item.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
            return {
                name: item.name,
                val: avg,
                extraInfo: `${osText} • Total ${totText}`
            };
        }).sort((a,b) => b.val - a.val);

        // Ticket Médio por Loja
        const storesTicketList = Object.values(storesMap).map(item => {
            const avg = item.salesCount > 0 ? (item.revenue / item.salesCount) : 0;
            const osText = item.salesCount === 1 ? '1 O.S.' : `${item.salesCount} O.S.`;
            const totText = `R$ ${item.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
            return {
                name: item.name,
                val: avg,
                extraInfo: `${osText} • Total ${totText}`
            };
        }).sort((a,b) => b.val - a.val);

        // Filtros textuais
        const vendFilter = dashFilterVendedor && dashFilterVendedor.value.trim() ? dashFilterVendedor.value.trim() : 'Todos';
        const lojaFilter = dashFilterLoja && dashFilterLoja.value.trim() ? dashFilterLoja.value.trim() : 'Todas';
        const statusFilter = dashFilterStatus && dashFilterStatus.value ? dashFilterStatus.value : 'Todos';
        const tipoFilter = dashFilterTipo && dashFilterTipo.value ? dashFilterTipo.value : 'Todos os Tipos';
        const startFilter = dashDateStart && dashDateStart.value ? new Date(dashDateStart.value + 'T00:00:00').toLocaleDateString('pt-BR') : 'Início';
        const endFilter = dashDateEnd && dashDateEnd.value ? new Date(dashDateEnd.value + 'T00:00:00').toLocaleDateString('pt-BR') : 'Atual';
        const periodoText = (dashDateStart && dashDateStart.value) || (dashDateEnd && dashDateEnd.value) ? `${startFilter} até ${endFilter}` : 'Geral (Todo o Período)';

        function renderRankingHtml(list, type) {
            if (!list || list.length === 0) {
                return '<div style="color: #94a3b8; font-size: 11px; padding: 10px 0; text-align: center;">Nenhum registro para os filtros ativos.</div>';
            }
            const maxVal = list[0].val || 1;
            return list.slice(0, 5).map((item, idx) => {
                const rawVal = Number(item.val) || 0;
                const pct = maxVal > 0 ? (rawVal / maxVal) * 100 : 0;
                let valFormatted = '';
                let detailText = '';

                if (type === 'points') {
                    valFormatted = `${rawVal} Pts`;
                } else if (type === 'sales') {
                    const textSuffix = rawVal === 1 ? 'venda' : 'vendas';
                    valFormatted = `${rawVal} ${textSuffix}`;
                } else if (type === 'currency') {
                    valFormatted = `R$ ${rawVal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
                    if (item.extraInfo) {
                        detailText = ` <span style="color: #64748b; font-size: 9.5px; font-weight: normal;">(${escapeHtml(item.extraInfo)})</span>`;
                    }
                }

                const valColor = type === 'currency' ? '#059669' : '#b48c36';
                const barGradient = type === 'currency' 
                    ? 'linear-gradient(90deg, #10b981, #34d399)' 
                    : 'linear-gradient(90deg, #c5a85c, #e5c060)';

                return `
                    <div class="ranking-item">
                        <div class="ranking-item-header">
                            <span class="ranking-item-name">#${idx + 1} ${escapeHtml(item.name)}${detailText}</span>
                            <strong class="ranking-item-val" style="color: ${valColor};">${valFormatted}</strong>
                        </div>
                        <div class="ranking-bar-track">
                            <div class="ranking-bar-fill" style="width: ${pct}%; background: ${barGradient};"></div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <title>${title} - Personality Lenses</title>
                <style>
                    @page {
                        size: A4 portrait;
                        margin: 10mm 12mm 12mm 12mm;
                    }
                    * {
                        box-sizing: border-box;
                    }
                    body {
                        font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
                        padding: 0;
                        color: #1e293b;
                        margin: 0;
                        background: #fff;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    .header {
                        display: flex;
                        justify-content: space-between;
                        align-items: center;
                        border-bottom: 3px solid #c5a85c;
                        padding-bottom: 10px;
                        margin-bottom: 14px;
                        break-inside: avoid;
                        page-break-inside: avoid;
                    }
                    .header h1 {
                        font-size: 20px;
                        color: #c5a85c;
                        margin: 0;
                        text-transform: uppercase;
                        font-weight: 800;
                        letter-spacing: 0.5px;
                    }
                    .header span {
                        font-size: 10.5px;
                        color: #64748b;
                        font-weight: 500;
                    }
                    .filters-info {
                        background: #f8fafc;
                        border: 1px solid #e2e8f0;
                        border-radius: 8px;
                        padding: 10px 14px;
                        margin-bottom: 16px;
                        font-size: 10.5px;
                        display: flex;
                        gap: 20px;
                        flex-wrap: wrap;
                        break-inside: avoid;
                        page-break-inside: avoid;
                    }
                    .kpi-grid {
                        display: grid;
                        grid-template-columns: repeat(6, 1fr);
                        gap: 10px;
                        margin-bottom: 18px;
                        break-inside: avoid !important;
                        page-break-inside: avoid !important;
                    }
                    .kpi-card {
                        background: #f8fafc;
                        border: 1px solid #e2e8f0;
                        border-radius: 8px;
                        padding: 10px 6px;
                        text-align: center;
                        break-inside: avoid !important;
                        page-break-inside: avoid !important;
                    }
                    .kpi-card.emerald { background: #f0fdf4; border-color: #bbf7d0; }
                    .kpi-card.gold-card { background: #fefce8; border-color: #fef08a; }
                    .kpi-title { font-size: 8.5px; text-transform: uppercase; color: #64748b; font-weight: 700; margin-bottom: 4px; letter-spacing: 0.5px; }
                    .kpi-value { font-size: 17px; font-weight: 800; color: #0f172a; }
                    .kpi-value.gold { color: #b48c36; }
                    .kpi-value.emerald-text { color: #059669; }

                    .rankings-row {
                        display: grid;
                        grid-template-columns: repeat(2, 1fr);
                        gap: 14px;
                        margin-bottom: 14px;
                        break-inside: avoid !important;
                        page-break-inside: avoid !important;
                        -webkit-column-break-inside: avoid !important;
                    }
                    .ranking-box {
                        border: 1px solid #e2e8f0;
                        border-radius: 8px;
                        padding: 12px 14px;
                        background: #fff;
                        box-shadow: 0 1px 3px rgba(0,0,0,0.02);
                        break-inside: avoid !important;
                        page-break-inside: avoid !important;
                        -webkit-column-break-inside: avoid !important;
                    }
                    .ranking-box.emerald-border { border-left: 3px solid #10b981; }
                    .ranking-box h3 {
                        margin: 0 0 10px 0;
                        font-size: 11px;
                        text-transform: uppercase;
                        color: #b48c36;
                        font-weight: 800;
                        border-bottom: 1px solid #f1f5f9;
                        padding-bottom: 5px;
                    }
                    .ranking-box.emerald-border h3 { color: #059669; }
                    .ranking-item {
                        margin-bottom: 9px;
                        break-inside: avoid;
                        page-break-inside: avoid;
                    }
                    .ranking-item:last-child {
                        margin-bottom: 0;
                    }
                    .ranking-item-header {
                        display: flex;
                        justify-content: space-between;
                        align-items: baseline;
                        font-size: 10.5px;
                        margin-bottom: 3px;
                    }
                    .ranking-item-name {
                        font-weight: 600;
                        color: #1e293b;
                        overflow: hidden;
                        text-overflow: ellipsis;
                        white-space: nowrap;
                        padding-right: 6px;
                    }
                    .ranking-item-val {
                        white-space: nowrap;
                        margin-left: 6px;
                        font-size: 10.5px;
                    }
                    .ranking-bar-track {
                        width: 100%;
                        height: 5px;
                        background: #e2e8f0;
                        border-radius: 3px;
                        overflow: hidden;
                    }
                    .ranking-bar-fill {
                        height: 100%;
                        border-radius: 3px;
                        -webkit-print-color-adjust: exact;
                        print-color-adjust: exact;
                    }
                    .footer {
                        margin-top: 20px;
                        font-size: 9px;
                        color: #94a3b8;
                        text-align: center;
                        border-top: 1px solid #e2e8f0;
                        padding-top: 10px;
                        break-inside: avoid;
                        page-break-inside: avoid;
                    }
                    @media print {
                        body { padding: 0; }
                        .no-print { display: none; }
                        .header, .filters-info, .kpi-grid, .kpi-card, .rankings-row, .ranking-box, .ranking-item, .footer {
                            break-inside: avoid !important;
                            page-break-inside: avoid !important;
                            -webkit-column-break-inside: avoid !important;
                        }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <div>
                        <h1>📈 ${title}</h1>
                        <span>Personality Lenses - Relatório Oficial de Desempenho e Metas</span>
                    </div>
                    <div style="text-align: right;">
                        <span>Emissão: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}</span>
                    </div>
                </div>

                <div class="filters-info">
                    <div><strong>Período:</strong> ${escapeHtml(periodoText)}</div>
                    <div><strong>Ótica / Loja:</strong> ${escapeHtml(lojaFilter)}</div>
                    <div><strong>Vendedor:</strong> ${escapeHtml(vendFilter)}</div>
                    <div><strong>Status:</strong> ${escapeHtml(statusFilter)}</div>
                    <div><strong>Tipo de Produto:</strong> ${escapeHtml(tipoFilter)}</div>
                </div>

                <!-- Os 6 Cards de Indicadores do Dashboard -->
                <div class="kpi-grid">
                    <div class="kpi-card">
                        <div class="kpi-title">O.S. Resgatadas</div>
                        <div class="kpi-value">${totalSales}</div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-title">Pontos Validados</div>
                        <div class="kpi-value gold">${totalPoints} Pts</div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-title">Média Pontos/O.S.</div>
                        <div class="kpi-value">${avgPoints}</div>
                    </div>
                    <div class="kpi-card">
                        <div class="kpi-title">Óticas Ativas</div>
                        <div class="kpi-value">${activeStoresCount}</div>
                    </div>
                    <div class="kpi-card emerald">
                        <div class="kpi-title" style="color:#059669;">Volume em Vendas</div>
                        <div class="kpi-value emerald-text">R$ ${totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                    </div>
                    <div class="kpi-card gold-card">
                        <div class="kpi-title" style="color:#b48c36;">Ticket Médio Geral</div>
                        <div class="kpi-value gold">R$ ${avgTicketGeneral.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                    </div>
                </div>

                <!-- Os 6 Rankings com Gráficos / Barras de Desempenho agrupados em Linhas sem quebra -->
                <div class="rankings-container">
                    <!-- Linha 1: Ranking Vendedores & Lojas -->
                    <div class="rankings-row">
                        <div class="ranking-box">
                            <h3>🏆 Ranking de Vendedores (Pontos)</h3>
                            ${renderRankingHtml(sellersList, 'points')}
                        </div>
                        <div class="ranking-box">
                            <h3>🏪 Ranking de Lojas (Pontos)</h3>
                            ${renderRankingHtml(storesList, 'points')}
                        </div>
                    </div>

                    <!-- Linha 2: Lentes Mais Vendidas & Antirreflexo -->
                    <div class="rankings-row">
                        <div class="ranking-box">
                            <h3>👓 Lentes Mais Vendidas</h3>
                            ${renderRankingHtml(lensesList, 'sales')}
                        </div>
                        <div class="ranking-box">
                            <h3>✨ Tratamentos Antirreflexo</h3>
                            ${renderRankingHtml(arsList, 'sales')}
                        </div>
                    </div>

                    <!-- Linha 3: Ticket Médio por Vendedor & Loja -->
                    <div class="rankings-row">
                        <div class="ranking-box emerald-border">
                            <h3>💰 Ticket Médio por Vendedor</h3>
                            ${renderRankingHtml(sellersTicketList, 'currency')}
                        </div>
                        <div class="ranking-box emerald-border">
                            <h3>🏬 Ticket Médio por Loja (Ótica)</h3>
                            ${renderRankingHtml(storesTicketList, 'currency')}
                        </div>
                    </div>
                </div>

                <div class="footer">
                    Documento oficial de performance e rankings comerciais. Gerado eletronicamente por Personality Lenses para acompanhamento de lojas e parceiros.
                </div>

                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(() => { window.close(); }, 500);
                    }
                </script>
            </body>
            </html>
        `;
        printWindow.document.write(html);
        printWindow.document.close();
    }

    function generatePremiosLancadosPDF(items, title = 'Relatório de Lançamentos de Prêmios') {
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            alert('Por favor, permita pop-ups para abrir a versão de impressão!');
            return;
        }

        let totalGeralPts = 0;
        let totalGeralCash = 0;

        items.forEach(sale => {
            const pts = getSalePoints(sale).totalPts;
            totalGeralPts += pts;
            totalGeralCash += (pts * valorPontoConfig);
        });

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <title>${title} - Personality Lenses</title>
                <style>
                    @page { size: A4 portrait; margin: 12mm 12mm 15mm 12mm; }
                    * { box-sizing: border-box; }
                    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 0; color: #1a1a1a; margin: 0; background: #fff; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #c5a85c; padding-bottom: 12px; margin-bottom: 20px; break-inside: avoid; page-break-inside: avoid; }
                    .header h1 { font-size: 20px; color: #c5a85c; margin: 0; text-transform: uppercase; font-weight: 800; }
                    .header span { font-size: 11px; color: #666; }
                    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                    thead { display: table-header-group; }
                    tbody { display: table-row-group; }
                    tr { break-inside: avoid !important; page-break-inside: avoid !important; }
                    th, td { border: 1px solid #ddd; padding: 8px 10px; text-align: left; font-size: 11px; }
                    th { background-color: #f5f5f7; color: #333; font-weight: bold; text-transform: uppercase; }
                    tr:nth-child(even) { background-color: #fafafa; }
                    .pts-column { font-weight: bold; color: #c5a85c; }
                    .cash-column { font-weight: bold; color: #10b981; }
                    .summary-box { display: flex; justify-content: flex-end; gap: 20px; margin-top: 20px; padding: 12px 15px; background: #f9f9f9; border: 1px solid #eee; border-radius: 6px; font-size: 12px; font-weight: bold; break-inside: avoid !important; page-break-inside: avoid !important; }
                    .footer { margin-top: 25px; font-size: 10px; color: #777; text-align: center; border-top: 1px solid #eee; padding-top: 12px; break-inside: avoid; page-break-inside: avoid; }
                    @media print {
                        body { padding: 0; }
                        .no-print { display: none; }
                        .header, .footer, .summary-box, tr { break-inside: avoid !important; page-break-inside: avoid !important; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <div>
                        <h1>${title}</h1>
                        <span>Personality Lenses - Conciliação e Controle de Prêmios</span>
                    </div>
                    <div>
                        <span>Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}</span>
                    </div>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>Data</th>
                            <th>Vendedor</th>
                            <th>Loja</th>
                            <th>O.S.</th>
                            <th>Cliente</th>
                            <th>Lente + AR</th>
                            <th>Pontos</th>
                            <th>Prêmio (R$)</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${items.map(sale => {
                            const pts = getSalePoints(sale).totalPts;
                            const cash = pts * valorPontoConfig;
                            const formattedDate = (sale.created_at || sale.data_venda) ? new Date(sale.created_at || sale.data_venda).toLocaleDateString('pt-BR') : 'N/A';
                            let statusLabel = sale.status;
                            if (sale.status === 'Validado') statusLabel = 'A Pagar (Validado)';
                            else if (sale.status === 'Pago') statusLabel = 'Pago ✅';
                            else if (sale.status === 'Pendente') statusLabel = 'Pendente ⏳';

                            return `
                                <tr>
                                    <td>${escapeHtml(formattedDate)}</td>
                                    <td><strong>${escapeHtml(sale.vendedor_nome)}</strong></td>
                                    <td>${escapeHtml(sale.loja)}</td>
                                    <td><code>${escapeHtml(sale.os)}</code></td>
                                    <td>${escapeHtml(sale.cliente_nome)}</td>
                                    <td>Lente: ${escapeHtml(sale.lente_familia || 'N/A')}<br>AR: ${escapeHtml(sale.ar_familia || 'N/A')}</td>
                                    <td class="pts-column">${pts} Pts</td>
                                    <td class="cash-column">R$ ${cash.toFixed(2)}</td>
                                    <td>${escapeHtml(statusLabel)}</td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
                <div class="summary-box">
                    <span>Total de Lançamentos: ${items.length} O.S.</span>
                    <span style="color: #c5a85c;">Total de Pontos: ${totalGeralPts} Pts</span>
                    <span style="color: #10b981;">Total em Prêmios: R$ ${totalGeralCash.toFixed(2)}</span>
                </div>
                <div class="footer">
                    Documento de prestação de contas de comissões e prêmios. Gerado eletronicamente por Personality Lenses.
                </div>
                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(() => { window.close(); }, 500);
                    }
                </script>
            </body>
            </html>
        `;
        printWindow.document.write(html);
        printWindow.document.close();
    }

    function generatePremiosPorVendedorPDF(items, title = 'Relatório e Conciliação de Prêmios por Vendedor') {
        if (!items || items.length === 0) {
            alert('Nenhum lançamento encontrado para gerar o PDF por vendedor.');
            return;
        }
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            alert('Por favor, permita pop-ups para abrir a versão de impressão!');
            return;
        }

        const sellersList = (loadedMembersList || []).filter(m => m.tipo === 'vend');
        const groupsMap = {};

        items.forEach(sale => {
            const vKey = sale.vendedor_id
                ? String(sale.vendedor_id)
                : (sale.vendedor_nome ? 'nome_' + sale.vendedor_nome.trim().toLowerCase() : 'os_' + (sale.os || Math.random()));

            if (!groupsMap[vKey]) {
                groupsMap[vKey] = {
                    vendedor_id: sale.vendedor_id || '',
                    vendedor_nome: sale.vendedor_nome || 'Vendedor Desconhecido',
                    loja: sale.loja || '',
                    cpf: sale.cpf_vendedor || sale.cpf || '',
                    sales: [],
                    totalPts: 0,
                    totalCash: 0,
                    totalValProdutos: 0,
                    pendentesPts: 0,
                    validadosPts: 0,
                    pagosPts: 0,
                    pendentesCount: 0,
                    validadosCount: 0,
                    pagosCount: 0
                };
            }

            const pts = getSalePoints(sale).totalPts;
            const cash = pts * valorPontoConfig;
            const valProdutos = Number(sale.valor_lente || 0) + Number(sale.valor_ar || 0);

            groupsMap[vKey].sales.push(sale);
            groupsMap[vKey].totalPts += pts;
            groupsMap[vKey].totalCash += cash;
            groupsMap[vKey].totalValProdutos += valProdutos;
            if (!groupsMap[vKey].loja && sale.loja) groupsMap[vKey].loja = sale.loja;

            const st = (sale.status || '').trim().toLowerCase();
            if (st === 'validado' || st === 'a pagar') {
                groupsMap[vKey].validadosPts += pts;
                groupsMap[vKey].validadosCount++;
            } else if (st === 'pendente') {
                groupsMap[vKey].pendentesPts += pts;
                groupsMap[vKey].pendentesCount++;
            } else if (st === 'pago' || st.startsWith('pago')) {
                groupsMap[vKey].pagosPts += pts;
                groupsMap[vKey].pagosCount++;
            }
        });

        const groups = Object.values(groupsMap).sort((a, b) =>
            (a.vendedor_nome || '').localeCompare(b.vendedor_nome || '', 'pt-BR')
        );

        let totalGeralPts = 0;
        let totalGeralCash = 0;
        let totalGeralOS = 0;
        groups.forEach(g => {
            totalGeralPts += g.totalPts;
            totalGeralCash += g.totalCash;
            totalGeralOS += g.sales.length;
        });

        const groupsHtml = groups.map(group => {
            const sellerInfo = getSellerInfo(group, sellersList);
            const storeDisplay = group.loja || sellerInfo.loja_clinica || 'Não informada';

            const statusParts = [];
            if (group.pendentesCount > 0) statusParts.push(`Pendentes: ${group.pendentesCount} (${group.pendentesPts} Pts)`);
            if (group.validadosCount > 0) statusParts.push(`A Pagar: ${group.validadosCount} (${group.validadosPts} Pts)`);
            if (group.pagosCount > 0) statusParts.push(`Pagos: ${group.pagosCount} (${group.pagosPts} Pts)`);
            const statusSummaryText = statusParts.join(' • ');

            const sortedSales = [...group.sales].sort((a, b) => {
                const da = a.data_venda || (a.created_at ? a.created_at.substring(0, 10) : '');
                const db = b.data_venda || (b.created_at ? b.created_at.substring(0, 10) : '');
                return da.localeCompare(db);
            });

            const salesRowsHtml = sortedSales.map(sale => {
                const sVal = Number(sale.valor_lente || 0) + Number(sale.valor_ar || 0);
                const sPts = getSalePoints(sale).totalPts;
                const sCash = sPts * valorPontoConfig;
                const dt = sale.data_venda
                    ? new Date(sale.data_venda + 'T12:00:00').toLocaleDateString('pt-BR')
                    : (sale.created_at ? new Date(sale.created_at).toLocaleDateString('pt-BR') : '-');

                const stRaw = (sale.status || 'Pendente').trim();
                const stLower = stRaw.toLowerCase();
                let statusBadge = `<span style="background: #fef3c7; color: #92400e; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: bold;">Pendente</span>`;
                if (stLower === 'validado' || stLower === 'a pagar') {
                    statusBadge = `<span style="background: #dcfce7; color: #166534; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: bold;">A Pagar</span>`;
                } else if (stLower === 'pago' || stLower.startsWith('pago')) {
                    statusBadge = `<span style="background: #dbeafe; color: #1e40af; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: bold;">Pago</span>`;
                }

                return `
                    <tr>
                        <td style="text-align: center; font-weight: bold; color: #1e293b;">#${escapeHtml(sale.os)}</td>
                        <td style="text-align: center;">${dt}</td>
                        <td><strong>${escapeHtml(sale.cliente_nome || 'Cliente não informado')}</strong></td>
                        <td>${escapeHtml(sale.lente_familia || 'Lente Padrão')}${sale.ar_familia ? ' + ' + escapeHtml(sale.ar_familia) : ''}</td>
                        <td style="text-align: center; font-weight: bold; color: #b45309;">${sPts} Pts</td>
                        <td style="text-align: right;">R$ ${sVal.toFixed(2)}</td>
                        <td style="text-align: right; font-weight: bold; color: #15803d;">R$ ${sCash.toFixed(2)}</td>
                        <td style="text-align: center;">${statusBadge}</td>
                    </tr>
                `;
            }).join('');

            return `
                <div class="seller-group-card" style="margin-top: 18px; border: 1px solid #e2e8f0; border-radius: 6px; overflow: hidden; break-inside: avoid !important; page-break-inside: avoid !important; -webkit-column-break-inside: avoid !important;">
                    <div class="seller-group-header" style="background: #f8fafc; border-bottom: 2px solid #c5a85c; padding: 10px 14px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
                        <div>
                            <span style="font-size: 13.5px; font-weight: 800; color: #0f172a;">👤 ${escapeHtml(group.vendedor_nome)}</span>
                            <span style="font-size: 11.5px; color: #64748b; margin-left: 12px;">🏬 Ótica: <b>${escapeHtml(storeDisplay)}</b></span>
                            ${statusSummaryText ? `<div style="font-size: 10.5px; color: #475569; margin-top: 3px;">${escapeHtml(statusSummaryText)}</div>` : ''}
                        </div>
                        <div style="text-align: right;">
                            <div style="font-size: 12.5px; font-weight: 800; color: #15803d;">
                                Total do Vendedor: R$ ${group.totalCash.toFixed(2)}
                            </div>
                            <div style="font-size: 11px; font-weight: 700; color: #b45309;">
                                ${group.totalPts} Pts • ${group.sales.length} O.S.
                            </div>
                        </div>
                    </div>
                    <table style="width: 100%; border-collapse: collapse;">
                        <thead>
                            <tr style="background: #f1f5f9; color: #475569; font-size: 10px; text-transform: uppercase;">
                                <th style="width: 70px; text-align: center; padding: 6px 8px; border: 1px solid #e2e8f0;">O.S.</th>
                                <th style="width: 80px; text-align: center; padding: 6px 8px; border: 1px solid #e2e8f0;">Data</th>
                                <th style="padding: 6px 8px; border: 1px solid #e2e8f0;">Cliente</th>
                                <th style="padding: 6px 8px; border: 1px solid #e2e8f0;">Lente / Tratamento</th>
                                <th style="width: 70px; text-align: center; padding: 6px 8px; border: 1px solid #e2e8f0;">Pontos</th>
                                <th style="width: 90px; text-align: right; padding: 6px 8px; border: 1px solid #e2e8f0;">Valor Venda</th>
                                <th style="width: 95px; text-align: right; padding: 6px 8px; border: 1px solid #e2e8f0;">Prêmio (R$)</th>
                                <th style="width: 80px; text-align: center; padding: 6px 8px; border: 1px solid #e2e8f0;">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${salesRowsHtml}
                        </tbody>
                    </table>
                </div>
            `;
        }).join('');

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <title>${title} - Personality Lenses</title>
                <style>
                    @page { size: A4 portrait; margin: 12mm 12mm 15mm 12mm; }
                    * { box-sizing: border-box; }
                    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 0; color: #1a1a1a; margin: 0; background: #fff; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #c5a85c; padding-bottom: 12px; margin-bottom: 18px; break-inside: avoid; page-break-inside: avoid; }
                    .header h1 { font-size: 19px; color: #c5a85c; margin: 0; text-transform: uppercase; font-weight: 800; }
                    .header span { font-size: 11px; color: #666; }
                    table { width: 100%; border-collapse: collapse; }
                    thead { display: table-header-group; }
                    tbody { display: table-row-group; }
                    tr { break-inside: avoid !important; page-break-inside: avoid !important; }
                    th, td { padding: 7px 10px; text-align: left; font-size: 11px; border: 1px solid #e2e8f0; }
                    tr:nth-child(even) { background-color: #fafafa; }
                    .seller-group-card { break-inside: avoid !important; page-break-inside: avoid !important; -webkit-column-break-inside: avoid !important; }
                    .summary-box { display: flex; justify-content: space-between; align-items: center; margin-top: 25px; padding: 14px 20px; background: #fdfbf7; border: 2px solid #c5a85c; border-radius: 8px; font-size: 12.5px; break-inside: avoid !important; page-break-inside: avoid !important; }
                    .footer { margin-top: 25px; font-size: 10px; color: #777; text-align: center; border-top: 1px solid #eee; padding-top: 12px; break-inside: avoid; page-break-inside: avoid; }
                    @media print {
                        body { padding: 0; }
                        .no-print { display: none; }
                        .header, .footer, .summary-box, .seller-group-card, tr { break-inside: avoid !important; page-break-inside: avoid !important; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <div>
                        <h1>${title}</h1>
                        <span>Personality Lenses - Conciliação por Vendedor e Ordens Vinculadas</span>
                    </div>
                    <div>
                        <span>Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}</span>
                    </div>
                </div>
                ${groupsHtml}
                <div class="summary-box">
                    <div>
                        <span>Vendedores Listados: <b>${groups.length}</b></span> &nbsp;&nbsp;|&nbsp;&nbsp;
                        <span>Total de O.S.: <b>${totalGeralOS}</b></span> &nbsp;&nbsp;|&nbsp;&nbsp;
                        <span style="color: #b45309;">Pontuação Total: <b>${totalGeralPts} Pts</b></span>
                    </div>
                    <div style="font-size: 15px; color: #15803d; font-weight: 800;">
                        TOTAL GERAL EM PRÊMIOS: R$ ${totalGeralCash.toFixed(2)}
                    </div>
                </div>
                <div class="footer">
                    Documento analítico de conciliação de prêmios por vendedor. Gerado eletronicamente por Personality Lenses.
                </div>
                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(() => { window.close(); }, 500);
                    }
                </script>
            </body>
            </html>
        `;
        printWindow.document.write(html);
        printWindow.document.close();
    }

    function generateSellerApuracaoPDF(group) {
        if (!group || !group.sales || group.sales.length === 0) {
            alert('Nenhuma O.S. encontrada para este vendedor.');
            return;
        }
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            alert('Por favor, permita pop-ups para abrir a versão de impressão!');
            return;
        }

        const sellersList = (loadedMembersList || []).filter(m => m.tipo === 'vend');
        const sellerInfo = getSellerInfo(group, sellersList);
        const storeDisplay = group.loja || sellerInfo.loja_clinica || 'Não informada';
        const cpfDisplay = sellerInfo.cpf_cnpj || group.cpf || 'Não informado';
        const waDisplay = sellerInfo.whatsapp || 'Não informado';

        let totalPts = 0;
        let totalCash = 0;

        const salesHtml = group.sales.map((sale, idx) => {
            const pts = getSalePoints(sale).totalPts;
            const cash = pts * valorPontoConfig;
            totalPts += pts;
            totalCash += cash;
            const dt = sale.created_at ? new Date(sale.created_at).toLocaleDateString('pt-BR') : '-';
            const lenteInfo = escapeHtml(sale.lente_familia || 'Lente');
            const arInfo = sale.ar_familia ? ` + ${escapeHtml(sale.ar_familia)}` : '';

            return `
                <tr>
                    <td style="text-align: center;">${idx + 1}</td>
                    <td style="text-align: center;"><strong>#${escapeHtml(sale.os)}</strong></td>
                    <td>${escapeHtml(sale.cliente_nome || 'Não informado')}</td>
                    <td style="text-align: center;">${dt}</td>
                    <td>${lenteInfo}${arInfo}</td>
                    <td style="text-align: center; font-weight: bold; color: #c5a85c;">${pts} Pts</td>
                    <td style="text-align: right; font-weight: bold; color: #10b981;">R$ ${cash.toFixed(2)}</td>
                    <td style="text-align: center;">${escapeHtml(sale.status || 'Validado')}</td>
                </tr>
            `;
        }).join('');

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <title>Extrato de Prêmios - ${escapeHtml(group.vendedor_nome)} - Personality Lenses</title>
                <style>
                    @page { size: A4 portrait; margin: 12mm 12mm 15mm 12mm; }
                    * { box-sizing: border-box; }
                    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 0; color: #1a1a1a; margin: 0; background: #fff; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #c5a85c; padding-bottom: 12px; margin-bottom: 20px; break-inside: avoid; page-break-inside: avoid; }
                    .header h1 { font-size: 20px; color: #c5a85c; margin: 0; text-transform: uppercase; font-weight: 800; }
                    .seller-card { background: #fdfbf7; border: 1px solid #ebd9a5; border-radius: 6px; padding: 14px 18px; margin-bottom: 20px; display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; font-size: 12px; break-inside: avoid !important; page-break-inside: avoid !important; }
                    .seller-card strong { color: #8a6d2b; display: block; font-size: 11px; text-transform: uppercase; margin-bottom: 3px; }
                    table { width: 100%; border-collapse: collapse; margin-top: 15px; }
                    thead { display: table-header-group; }
                    tbody { display: table-row-group; }
                    tr { break-inside: avoid !important; page-break-inside: avoid !important; }
                    th, td { border: 1px solid #ddd; padding: 8px 10px; font-size: 11px; }
                    th { background-color: #f5f5f7; color: #333; font-weight: bold; text-transform: uppercase; }
                    tr:nth-child(even) { background-color: #fafafa; }
                    .subtotal-box { display: flex; justify-content: flex-end; gap: 25px; margin-top: 20px; padding: 14px 18px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 6px; font-size: 13px; font-weight: bold; break-inside: avoid !important; page-break-inside: avoid !important; }
                    .signatures { display: grid; grid-template-columns: 1fr 1fr; gap: 50px; margin-top: 45px; padding-top: 20px; break-inside: avoid !important; page-break-inside: avoid !important; }
                    .sig-line { border-top: 1px solid #333; text-align: center; padding-top: 8px; font-size: 11px; }
                    .footer { margin-top: 25px; font-size: 10px; color: #777; text-align: center; border-top: 1px solid #eee; padding-top: 12px; break-inside: avoid; page-break-inside: avoid; }
                    @media print {
                        body { padding: 0; }
                        .no-print { display: none; }
                        .header, .footer, .seller-card, .subtotal-box, .signatures, tr { break-inside: avoid !important; page-break-inside: avoid !important; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <div>
                        <h1>Demonstrativo de Pagamento de Prêmios</h1>
                        <span style="font-size: 11px; color: #666;">Personality Lenses - Departamento Financeiro</span>
                    </div>
                    <div style="text-align: right; font-size: 11px; color: #666;">
                        <div>Emissão: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}</div>
                    </div>
                </div>

                <div class="seller-card">
                    <div><strong>Vendedor (Balconista)</strong><span style="font-size: 14px; font-weight: bold;">${escapeHtml(group.vendedor_nome)}</span></div>
                    <div><strong>CPF</strong><span>${escapeHtml(cpfDisplay)}</span></div>
                    <div><strong>Ótica / Loja</strong><span>${escapeHtml(storeDisplay)}</span></div>
                    <div><strong>WhatsApp / Contato</strong><span>${escapeHtml(waDisplay)}</span></div>
                </div>

                <table>
                    <thead>
                        <tr>
                            <th style="width: 30px; text-align: center;">Item</th>
                            <th style="width: 80px; text-align: center;">Nº O.S.</th>
                            <th>Paciente / Cliente</th>
                            <th style="width: 80px; text-align: center;">Data</th>
                            <th>Lente / Tratamento</th>
                            <th style="width: 80px; text-align: center;">Pontuação</th>
                            <th style="width: 100px; text-align: right;">Valor Prêmio</th>
                            <th style="width: 80px; text-align: center;">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${salesHtml}
                    </tbody>
                </table>

                <div class="subtotal-box">
                    <span>Total de O.S.: ${group.sales.length}</span>
                    <span style="color: #b45309;">Total de Pontos: ${totalPts} Pts</span>
                    <span style="color: #15803d; font-size: 14px;">SUBTOTAL A PAGAR: R$ ${totalCash.toFixed(2)}</span>
                </div>

                <div class="signatures">
                    <div class="sig-line">
                        <strong>Autorização do Financeiro</strong><br>
                        Personality Lenses
                    </div>
                    <div class="sig-line">
                        <strong>Recibo de Quitação do Balconista</strong><br>
                        ${escapeHtml(group.vendedor_nome)}
                    </div>
                </div>

                <div class="footer">
                    Documento comprobatório de apuração de prêmios de vendas. Personality Lenses © 2026.
                </div>

                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(() => { window.close(); }, 500);
                    }
                </script>
            </body>
            </html>
        `;
        printWindow.document.write(html);
        printWindow.document.close();
    }

    function generateApuracaoConsolidadaPDF(items, title = 'Apuração de Pagamento de Prêmios (Consolidado)') {
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            alert('Por favor, permita pop-ups para abrir a versão de impressão!');
            return;
        }

        const sellersList = (loadedMembersList || []).filter(m => m.tipo === 'vend');
        let totalGeralPts = 0;
        let totalGeralCash = 0;
        let totalGeralOS = 0;

        items.forEach(row => {
            const pts = Number(row.validados_pontos !== undefined ? row.validados_pontos : (row.total_pontos || 0));
            const osCount = Number(row.validados_count !== undefined ? row.validados_count : (row.sales ? row.sales.length : 0));
            totalGeralPts += pts;
            totalGeralCash += (pts * valorPontoConfig);
            totalGeralOS += osCount;
        });

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <title>${title} - Personality Lenses</title>
                <style>
                    @page { size: A4 portrait; margin: 12mm 12mm 15mm 12mm; }
                    * { box-sizing: border-box; }
                    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 0; color: #1a1a1a; margin: 0; background: #fff; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #c5a85c; padding-bottom: 12px; margin-bottom: 20px; break-inside: avoid; page-break-inside: avoid; }
                    .header h1 { font-size: 20px; color: #c5a85c; margin: 0; text-transform: uppercase; font-weight: 800; }
                    .header span { font-size: 11px; color: #666; }
                    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                    thead { display: table-header-group; }
                    tbody { display: table-row-group; }
                    tr { break-inside: avoid !important; page-break-inside: avoid !important; }
                    th, td { border: 1px solid #ddd; padding: 9px 12px; text-align: left; font-size: 11px; }
                    th { background-color: #f5f5f7; color: #333; font-weight: bold; text-transform: uppercase; }
                    tr:nth-child(even) { background-color: #fafafa; }
                    .pts-column { font-weight: bold; color: #c5a85c; }
                    .cash-column { font-weight: bold; color: #10b981; }
                    .summary-box { display: flex; justify-content: flex-end; gap: 20px; margin-top: 20px; padding: 12px 15px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 6px; font-size: 12px; font-weight: bold; break-inside: avoid !important; page-break-inside: avoid !important; }
                    .footer { margin-top: 25px; font-size: 10px; color: #777; text-align: center; border-top: 1px solid #eee; padding-top: 12px; break-inside: avoid; page-break-inside: avoid; }
                    @media print {
                        body { padding: 0; }
                        .no-print { display: none; }
                        .header, .footer, .summary-box, tr { break-inside: avoid !important; page-break-inside: avoid !important; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <div>
                        <h1>${title}</h1>
                        <span>Personality Lenses - Payouts Consolidados a Pagar</span>
                    </div>
                    <div>
                        <span>Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}</span>
                    </div>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>Nome do Vendedor</th>
                            <th>Ótica / Clínica</th>
                            <th style="text-align: center;">O.S. Validadas</th>
                            <th style="text-align: center;">Pontos Acumulados</th>
                            <th style="text-align: right;">Subtotal a Pagar (R$)</th>
                            <th style="text-align: center;">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${items.map(row => {
                            const sellerInfo = getSellerInfo(row, sellersList);
                            const pts = Number(row.validados_pontos !== undefined ? row.validados_pontos : (row.total_pontos || 0));
                            const cash = pts * valorPontoConfig;
                            const osCount = Number(row.validados_count !== undefined ? row.validados_count : (row.sales ? row.sales.length : 0));
                            const storeDisplay = row.loja || sellerInfo.loja_clinica || 'Não informada';
                            return `
                                <tr>
                                    <td><strong>${escapeHtml(row.vendedor_nome)}</strong></td>
                                    <td>${escapeHtml(storeDisplay)}</td>
                                    <td style="text-align: center; font-weight: bold;">${osCount} O.S.</td>
                                    <td class="pts-column" style="text-align: center;">${pts} Pts</td>
                                    <td class="cash-column" style="text-align: right;">R$ ${cash.toFixed(2)}</td>
                                    <td style="text-align: center;">A Pagar (Validado) ⏳</td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
                <div class="summary-box">
                    <span>Vendedores Listados: ${items.length}</span>
                    <span>Total de O.S.: ${totalGeralOS}</span>
                    <span style="color: #b45309;">Total de Pontos: ${totalGeralPts} Pts</span>
                    <span style="color: #15803d; font-size: 13.5px;">TOTAL GERAL A PAGAR: R$ ${totalGeralCash.toFixed(2)}</span>
                </div>
                <div class="footer">
                    Documento interno de apuração financeira de prêmios por vendedor. Gerado eletronicamente por Personality Lenses.
                </div>
                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(() => { window.close(); }, 500);
                    }
                </script>
            </body>
            </html>
        `;
        printWindow.document.write(html);
        printWindow.document.close();
    }

    function generateApuracaoDetalhadaListaPDF(items, title = 'Apuração de Pagamento de Prêmios - Lista Detalhada por Vendedor') {
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            alert('Por favor, permita pop-ups para abrir a versão de impressão!');
            return;
        }

        const sellersList = (loadedMembersList || []).filter(m => m.tipo === 'vend');
        let totalGeralPts = 0;
        let totalGeralCash = 0;
        let totalGeralOS = 0;

        items.forEach(group => {
            const sales = group.sales || [];
            sales.forEach(sale => {
                const pts = getSalePoints(sale).totalPts;
                totalGeralPts += pts;
                totalGeralCash += (pts * valorPontoConfig);
                totalGeralOS++;
            });
        });

        const groupsHtml = items.map(group => {
            const sellerInfo = getSellerInfo(group, sellersList);
            const storeDisplay = group.loja || sellerInfo.loja_clinica || 'Não informada';
            const sales = group.sales || [];

            let groupPts = 0;
            let groupCash = 0;
            const salesRowsHtml = sales.map(sale => {
                const sVal = Number(sale.valor_lente || 0) + Number(sale.valor_ar || 0);
                const sPts = getSalePoints(sale).totalPts;
                const sCash = sPts * valorPontoConfig;
                groupPts += sPts;
                groupCash += sCash;
                const dt = sale.created_at ? new Date(sale.created_at).toLocaleDateString('pt-BR') : '-';
                return `
                    <tr>
                        <td style="text-align: center; font-weight: bold; color: #1e293b;">#${escapeHtml(sale.os)}</td>
                        <td style="text-align: center;">${dt}</td>
                        <td><strong>${escapeHtml(sale.cliente_nome || 'Cliente não informado')}</strong></td>
                        <td>${escapeHtml(sale.lente_familia || 'Lente Padrão')}${sale.ar_familia ? ' + ' + escapeHtml(sale.ar_familia) : ''}</td>
                        <td style="text-align: center; font-weight: bold; color: #b45309;">${sPts} Pts</td>
                        <td style="text-align: right;">R$ ${sVal.toFixed(2)}</td>
                        <td style="text-align: right; font-weight: bold; color: #15803d;">R$ ${sCash.toFixed(2)}</td>
                        <td style="text-align: center;"><span style="background: #dcfce7; color: #166534; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: bold;">A Pagar</span></td>
                    </tr>
                `;
            }).join('');

            return `
                <div class="seller-group-card" style="margin-top: 20px; border: 1px solid #e2e8f0; border-radius: 6px; overflow: hidden; break-inside: avoid !important; page-break-inside: avoid !important; -webkit-column-break-inside: avoid !important;">
                    <div style="background: #f8fafc; border-bottom: 2px solid #c5a85c; padding: 10px 14px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
                        <div>
                            <span style="font-size: 13.5px; font-weight: 800; color: #0f172a;">👤 ${escapeHtml(group.vendedor_nome)}</span>
                            <span style="font-size: 11.5px; color: #64748b; margin-left: 12px;">🏬 Ótica: <b>${escapeHtml(storeDisplay)}</b></span>
                        </div>
                        <div style="font-size: 12px; font-weight: bold; color: #15803d;">
                            Subtotal do Vendedor: R$ ${groupCash.toFixed(2)} (${groupPts} Pts / ${sales.length} O.S.)
                        </div>
                    </div>
                    <table style="width: 100%; border-collapse: collapse;">
                        <thead>
                            <tr style="background: #f1f5f9; color: #475569; font-size: 10px; text-transform: uppercase;">
                                <th style="width: 70px; text-align: center; padding: 6px 8px; border: 1px solid #e2e8f0;">O.S.</th>
                                <th style="width: 80px; text-align: center; padding: 6px 8px; border: 1px solid #e2e8f0;">Data</th>
                                <th style="padding: 6px 8px; border: 1px solid #e2e8f0;">Cliente</th>
                                <th style="padding: 6px 8px; border: 1px solid #e2e8f0;">Lente / Tratamento</th>
                                <th style="width: 70px; text-align: center; padding: 6px 8px; border: 1px solid #e2e8f0;">Pontos</th>
                                <th style="width: 90px; text-align: right; padding: 6px 8px; border: 1px solid #e2e8f0;">Valor Venda</th>
                                <th style="width: 95px; text-align: right; padding: 6px 8px; border: 1px solid #e2e8f0;">Prêmio a Pagar</th>
                                <th style="width: 80px; text-align: center; padding: 6px 8px; border: 1px solid #e2e8f0;">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${salesRowsHtml}
                        </tbody>
                    </table>
                </div>
            `;
        }).join('');

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <title>${title} - Personality Lenses</title>
                <style>
                    @page { size: A4 portrait; margin: 12mm 12mm 15mm 12mm; }
                    * { box-sizing: border-box; }
                    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 0; color: #1a1a1a; margin: 0; background: #fff; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #c5a85c; padding-bottom: 12px; margin-bottom: 20px; break-inside: avoid; page-break-inside: avoid; }
                    .header h1 { font-size: 20px; color: #c5a85c; margin: 0; text-transform: uppercase; font-weight: 800; }
                    .header span { font-size: 11px; color: #666; }
                    table { width: 100%; border-collapse: collapse; }
                    thead { display: table-header-group; }
                    tbody { display: table-row-group; }
                    tr { break-inside: avoid !important; page-break-inside: avoid !important; }
                    th, td { padding: 7px 10px; text-align: left; font-size: 11px; border: 1px solid #e2e8f0; }
                    tr:nth-child(even) { background-color: #fafafa; }
                    .seller-group-card { break-inside: avoid !important; page-break-inside: avoid !important; -webkit-column-break-inside: avoid !important; }
                    .summary-box { display: flex; justify-content: space-between; align-items: center; margin-top: 25px; padding: 14px 20px; background: #f0fdf4; border: 2px solid #86efac; border-radius: 8px; font-size: 12.5px; break-inside: avoid !important; page-break-inside: avoid !important; }
                    .footer { margin-top: 25px; font-size: 10px; color: #777; text-align: center; border-top: 1px solid #eee; padding-top: 12px; break-inside: avoid; page-break-inside: avoid; }
                    @media print {
                        body { padding: 0; }
                        .no-print { display: none; }
                        .header, .footer, .summary-box, .seller-group-card, tr { break-inside: avoid !important; page-break-inside: avoid !important; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <div>
                        <h1>${title}</h1>
                        <span>Personality Lenses - Relatório Detalhado de O.S. a Pagar por Vendedor</span>
                    </div>
                    <div>
                        <span>Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}</span>
                    </div>
                </div>
                ${groupsHtml}
                <div class="summary-box">
                    <div>
                        <span>Vendedores Listados: <b>${items.length}</b></span> &nbsp;&nbsp;|&nbsp;&nbsp;
                        <span>Total de O.S. a Pagar: <b>${totalGeralOS}</b></span> &nbsp;&nbsp;|&nbsp;&nbsp;
                        <span style="color: #b45309;">Pontuação Total: <b>${totalGeralPts} Pts</b></span>
                    </div>
                    <div style="font-size: 15px; color: #15803d; font-weight: 800;">
                        TOTAL GERAL ACUMULADO A PAGAR: R$ ${totalGeralCash.toFixed(2)}
                    </div>
                </div>
                <div class="footer">
                    Documento analítico de apuração financeira de ordens por vendedor. Gerado eletronicamente por Personality Lenses.
                </div>
                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(() => { window.close(); }, 500);
                    }
                </script>
            </body>
            </html>
        `;
        printWindow.document.write(html);
        printWindow.document.close();
    }

    function generateHistPagosConsolidadoPDF(items, title = 'Histórico de Pagamentos Realizados (Consolidado)') {
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            alert('Por favor, permita pop-ups para abrir a versão de impressão!');
            return;
        }

        const sellersList = (loadedMembersList || []).filter(m => m.tipo === 'vend');
        let totalGeralPts = 0;
        let totalGeralCash = 0;

        items.forEach(row => {
            totalGeralPts += row.total_pontos;
            totalGeralCash += (row.total_pontos * valorPontoConfig);
        });

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <title>${title} - Personality Lenses</title>
                <style>
                    @page { size: A4 portrait; margin: 12mm 12mm 15mm 12mm; }
                    * { box-sizing: border-box; }
                    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 0; color: #1a1a1a; margin: 0; background: #fff; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #c5a85c; padding-bottom: 12px; margin-bottom: 20px; break-inside: avoid; page-break-inside: avoid; }
                    .header h1 { font-size: 20px; color: #c5a85c; margin: 0; text-transform: uppercase; font-weight: 800; }
                    .header span { font-size: 11px; color: #666; }
                    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                    thead { display: table-header-group; }
                    tbody { display: table-row-group; }
                    tr { break-inside: avoid !important; page-break-inside: avoid !important; }
                    th, td { border: 1px solid #ddd; padding: 9px 12px; text-align: left; font-size: 11px; }
                    th { background-color: #f5f5f7; color: #333; font-weight: bold; text-transform: uppercase; }
                    tr:nth-child(even) { background-color: #fafafa; }
                    .pts-column { font-weight: bold; color: #c5a85c; }
                    .cash-column { font-weight: bold; color: #10b981; }
                    .summary-box { display: flex; justify-content: flex-end; gap: 20px; margin-top: 20px; padding: 12px 15px; background: #f9f9f9; border: 1px solid #eee; border-radius: 6px; font-size: 12px; font-weight: bold; break-inside: avoid !important; page-break-inside: avoid !important; }
                    .footer { margin-top: 25px; font-size: 10px; color: #777; text-align: center; border-top: 1px solid #eee; padding-top: 12px; break-inside: avoid; page-break-inside: avoid; }
                    @media print {
                        body { padding: 0; }
                        .no-print { display: none; }
                        .header, .footer, .summary-box, tr { break-inside: avoid !important; page-break-inside: avoid !important; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <div>
                        <h1>${title}</h1>
                        <span>Personality Lenses - Histórico de Pagamentos e Conciliações</span>
                    </div>
                    <div>
                        <span>Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}</span>
                    </div>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>Nome do Vendedor</th>
                            <th>CPF</th>
                            <th>Ótica / Clínica</th>
                            <th>WhatsApp</th>
                            <th>Pontos Pagos</th>
                            <th>Total Pago (R$)</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${items.map(row => {
                            const sellerInfo = getSellerInfo(row, sellersList);
                            const cash = row.total_pontos * valorPontoConfig;
                            const storeDisplay = row.loja || sellerInfo.loja_clinica || 'Não informada';
                            const cpfDisplay = sellerInfo.cpf_cnpj || row.cpf || 'n/d';
                            const waDisplay = sellerInfo.whatsapp || 'Não informado';
                            return `
                                <tr>
                                    <td><strong>${escapeHtml(row.vendedor_nome)}</strong></td>
                                    <td><code>${escapeHtml(cpfDisplay)}</code></td>
                                    <td>${escapeHtml(storeDisplay)}</td>
                                    <td>${escapeHtml(waDisplay)}</td>
                                    <td class="pts-column">${row.total_pontos} Pts</td>
                                    <td class="cash-column">R$ ${cash.toFixed(2)}</td>
                                    <td>Pago e Conciliado ✅</td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
                <div class="summary-box">
                    <span>Vendedores Listados: ${items.length}</span>
                    <span style="color: #c5a85c;">Total de Pontos Pagos: ${totalGeralPts} Pts</span>
                    <span style="color: #10b981;">Total Pago: R$ ${totalGeralCash.toFixed(2)}</span>
                </div>
                <div class="footer">
                    Documento interno de histórico de pagamentos de prêmios. Gerado eletronicamente por Personality Lenses.
                </div>
                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(() => { window.close(); }, 500);
                    }
                </script>
            </body>
            </html>
        `;
        printWindow.document.write(html);
        printWindow.document.close();
    }

    function configureRelatorioActions() {
        // Validar O.S. Individual (Card 1)
        const osValidateBtns = document.querySelectorAll('.btn-os-validate');
        if (osValidateBtns) {
            osValidateBtns.forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    const id = btn.getAttribute('data-id');
                    await updateSaleStatus(id, 'Validado');
                });
            });
        }

        // Pagar O.S. Individual (Card 2 / Subtabela de O.S.)
        const osPayBtns = document.querySelectorAll('.btn-os-pay');
        if (osPayBtns) {
            osPayBtns.forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    const id = btn.getAttribute('data-id');
                    await updateSaleStatus(id, 'Pago');
                });
            });
        }

        // Excluir O.S.
        const osDeleteBtns = document.querySelectorAll('.btn-os-delete');
        if (osDeleteBtns) {
            osDeleteBtns.forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    const id = btn.getAttribute('data-id');
                    if (confirm('Deseja realmente deletar este lançamento de venda do sistema?')) {
                        await deleteSaleRecord(id);
                    }
                });
            });
        }

        // Validar em Lote por Vendedor (Card 1)
        const bulkValidateBtns = document.querySelectorAll('.btn-bulk-validate');
        if (bulkValidateBtns) {
            bulkValidateBtns.forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    const vendedorId = btn.getAttribute('data-vendedor-id') || '';
                    const vendedorName = btn.getAttribute('data-name') || '';
                    if (confirm(`Validar todas as O.S. pendentes do vendedor "${vendedorName}" e encaminhar para a Apuração de Pagamentos?`)) {
                        await validateBulkSalesForSeller(vendedorId, vendedorName);
                    }
                });
            });
        }

        // Pagar em Lote por Vendedor (Card 2 - com suporte a seleção individual de O.S.)
        const bulkPayoutBtns = document.querySelectorAll('.btn-bulk-payout');
        if (bulkPayoutBtns) {
            bulkPayoutBtns.forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    e.stopPropagation();
                    const vendedorId = btn.getAttribute('data-vendedor-id') || '';
                    const vendedorName = btn.getAttribute('data-name') || '';
                    const vKey = btn.getAttribute('data-vendedor-key') || '';

                    // Com filtro de período ativo, o pagamento deve se limitar às O.S. exibidas/marcadas
                    const apuracaoPeriodActive = !!((filterApuracaoDateStart && filterApuracaoDateStart.value) || (filterApuracaoDateEnd && filterApuracaoDateEnd.value));

                    let specificSaleIds = null;
                    if (vKey) {
                        const subTable = document.querySelector(`.apuracao-subtable-row[data-vendedor-key="${vKey}"]`);
                        if (subTable) {
                            const checkedBoxes = subTable.querySelectorAll('.chk-apuracao-os:checked');
                            const allBoxes = subTable.querySelectorAll('.chk-apuracao-os');
                            if (apuracaoPeriodActive) {
                                const payableIds = Array.from(checkedBoxes)
                                    .map(chk => chk.getAttribute('data-id'))
                                    .filter(id => {
                                        const s = allSubmittedSales.find(x => String(x.id) === String(id));
                                        const st = s ? (s.status || '').trim().toLowerCase() : '';
                                        return st === 'validado' || st === 'a pagar';
                                    });
                                if (payableIds.length === 0) {
                                    alert('Nenhuma O.S. validada (a pagar) marcada no período filtrado para este vendedor.');
                                    return;
                                }
                                specificSaleIds = payableIds;
                            } else if (checkedBoxes.length > 0 && checkedBoxes.length < allBoxes.length) {
                                specificSaleIds = Array.from(checkedBoxes).map(chk => chk.getAttribute('data-id'));
                            }
                        }
                    }

                    if (specificSaleIds && specificSaleIds.length > 0) {
                        if (confirm(`Confirmar o pagamento das ${specificSaleIds.length} O.S. selecionadas para o vendedor "${vendedorName}"?`)) {
                            await payBulkSalesForSeller(vendedorId, vendedorName, specificSaleIds);
                        }
                    } else {
                        if (confirm(`Confirmar o pagamento geral de todas as O.S. validadas do vendedor "${vendedorName}"?`)) {
                            await payBulkSalesForSeller(vendedorId, vendedorName);
                        }
                    }
                });
            });
        }

        // Imprimir Demonstrativo Financeiro Individual por Vendedor (Card 2)
        const printSellerBtns = document.querySelectorAll('.btn-print-seller-pdf');
        if (printSellerBtns) {
            printSellerBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const vKey = btn.getAttribute('data-vendedor-key');
                    const group = (lastFilteredApuracaoRows || []).find(g => g.key === vKey) || (lastAllApuracaoRows || []).find(g => g.key === vKey);
                    if (group) {
                        generateSellerApuracaoPDF(group);
                    } else {
                        alert('Dados do vendedor não encontrados para emissão do extrato.');
                    }
                });
            });
        }
    }

    // -------------------------------------------------------------
    // 5.3 Modal de Edição de Pontuação de Produtos com Data de Corte (v4.19)
    // -------------------------------------------------------------
    function openEditProductPointsModal(saleId) {
        if (!allSubmittedSales) return;
        const sale = allSubmittedSales.find(s => String(s.id) === String(saleId));
        if (!sale) {
            alert('Venda não localizada.');
            return;
        }

        const modal = document.getElementById('modalEditProductPoints');
        if (!modal) return;

        const ptsInfo = getSalePoints(sale);
        const saleDate = (sale.data_venda || (sale.created_at ? sale.created_at.substring(0, 10) : ''));
        const todayStr = new Date().toISOString().substring(0, 10);
        // Data de corte padrão: a data da venda selecionada (ou data atual caso não haja data)
        const defaultCutOff = saleDate ? saleDate.substring(0, 10) : todayStr;

        // Pré-carrega catálogo se ainda estiver incompleto
        if ((!adminPremiosConfig || adminPremiosConfig.length <= 5) && typeof loadRewardsConfig === 'function') {
            loadRewardsConfig().catch(() => {});
        }

        document.getElementById('editPointsSaleId').value = sale.id;
        document.getElementById('editPointsLenteOrig').value = sale.lente_familia || '';
        document.getElementById('editPointsArOrig').value = sale.ar_familia || '';

        document.getElementById('editPointsOsRef').textContent = '#' + (sale.os || 'N/A');
        document.getElementById('editPointsSellerRef').textContent = sale.vendedor_nome || 'N/A';
        document.getElementById('editPointsDateRef').textContent = sale.data_venda ? new Date(sale.data_venda + 'T12:00:00').toLocaleDateString('pt-BR') : (sale.created_at ? new Date(sale.created_at).toLocaleDateString('pt-BR') : 'N/A');
        document.getElementById('editPointsStoreRef').textContent = sale.loja || 'N/A';

        // Lente
        const groupLente = document.getElementById('groupEditLentePoints');
        const labelLente = document.getElementById('labelEditLenteNome');
        const inputLente = document.getElementById('inputEditLentePoints');
        if (sale.lente_familia) {
            groupLente.style.display = 'block';
            labelLente.textContent = sale.lente_familia;
            inputLente.value = ptsInfo.ptsLente;
            inputLente.required = true;
        } else {
            groupLente.style.display = 'none';
            inputLente.required = false;
        }

        // Antirreflexo
        const groupAr = document.getElementById('groupEditArPoints');
        const labelAr = document.getElementById('labelEditArNome');
        const inputAr = document.getElementById('inputEditArPoints');
        const hasAr = sale.ar_familia && sale.ar_familia !== 'N/A' && sale.ar_familia !== 'Nenhum' && sale.ar_familia.trim() !== '';
        if (hasAr) {
            groupAr.style.display = 'block';
            labelAr.textContent = sale.ar_familia;
            inputAr.value = ptsInfo.ptsAr;
        } else {
            groupAr.style.display = 'none';
            inputAr.value = '0';
        }

        document.getElementById('inputEditCutOffDate').value = defaultCutOff;

        modal.style.display = 'flex';
    }

    function closeEditProductPointsModal() {
        const modal = document.getElementById('modalEditProductPoints');
        if (modal) modal.style.display = 'none';
        const form = document.getElementById('formEditProductPoints');
        if (form) form.reset();
    }

    async function updateProductCatalogPoints(lenteNome, newLentePts, arNome, newArPts) {
        if (!Array.isArray(adminPremiosConfig)) adminPremiosConfig = [];
        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        const configTable = localStorage.getItem('personality_sb_premios_config_table') || 'premios_config_personality';
        const cleanUrl = url ? url.replace(/\/$/, "").replace(/\/rest\/v1$/, "") : '';

        // Se catálogo local estiver vazio ou só com defaults e houver conexão com Supabase, busca catálogo completo
        if (adminPremiosConfig.length <= 5 && cleanUrl && key) {
            try {
                const getRes = await fetch(`${cleanUrl}/rest/v1/${configTable}?select=*`, {
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });
                if (getRes.ok) {
                    const fetchedConfig = await getRes.json();
                    if (Array.isArray(fetchedConfig) && fetchedConfig.length > 0) {
                        adminPremiosConfig = fetchedConfig;
                    }
                }
            } catch(e) {}
        }

        const updateItem = async (cat, nome, newPts) => {
            if (!nome || newPts === undefined || isNaN(newPts)) return;
            const normName = nome.trim().toLowerCase();
            let item = adminPremiosConfig.find(p => (p.nome || '').trim().toLowerCase() === normName);

            if (item) {
                item.pontos = Number(newPts);
                if (cleanUrl && key) {
                    try {
                        const isUuid = item.id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(item.id);
                        const patchUrl = isUuid
                            ? `${cleanUrl}/rest/v1/${configTable}?id=eq.${item.id}`
                            : `${cleanUrl}/rest/v1/${configTable}?nome=eq.${encodeURIComponent(item.nome || nome.trim())}`;
                        
                        const patchRes = await fetch(patchUrl, {
                            method: 'PATCH',
                            headers: {
                                'apikey': key,
                                'Authorization': `Bearer ${key}`,
                                'Content-Type': 'application/json',
                                'Prefer': 'return=representation'
                            },
                            body: JSON.stringify({ pontos: Number(newPts) })
                        });

                        const patchedData = await patchRes.json().catch(() => []);
                        // Se não encontrou por ID, tenta por nome exato
                        if (Array.isArray(patchedData) && patchedData.length === 0) {
                            await fetch(`${cleanUrl}/rest/v1/${configTable}?nome=eq.${encodeURIComponent(nome.trim())}`, {
                                method: 'PATCH',
                                headers: {
                                    'apikey': key,
                                    'Authorization': `Bearer ${key}`,
                                    'Content-Type': 'application/json',
                                    'Prefer': 'return=representation'
                                },
                                body: JSON.stringify({ pontos: Number(newPts) })
                            });
                        }
                    } catch (e) {
                        console.warn('Erro ao atualizar pontos no Supabase para ' + nome, e);
                    }
                }
            } else {
                // Item não existia no cache local. Tenta atualizar direto por nome no Supabase primeiro
                let foundInSb = false;
                if (cleanUrl && key) {
                    try {
                        const directPatchRes = await fetch(`${cleanUrl}/rest/v1/${configTable}?nome=eq.${encodeURIComponent(nome.trim())}`, {
                            method: 'PATCH',
                            headers: {
                                'apikey': key,
                                'Authorization': `Bearer ${key}`,
                                'Content-Type': 'application/json',
                                'Prefer': 'return=representation'
                            },
                            body: JSON.stringify({ pontos: Number(newPts) })
                        });
                        if (directPatchRes.ok) {
                            const patchedList = await directPatchRes.json().catch(() => []);
                            if (Array.isArray(patchedList) && patchedList.length > 0) {
                                foundInSb = true;
                                adminPremiosConfig.push(patchedList[0]);
                            }
                        }
                    } catch (e) {
                        console.warn('Erro ao verificar/atualizar por nome no Supabase:', e);
                    }
                }

                if (!foundInSb) {
                    const newItem = {
                        categoria: cat,
                        nome: nome.trim(),
                        pontos: Number(newPts),
                        valor: 0,
                        permitido: true
                    };
                    if (cleanUrl && key) {
                        try {
                            const postRes = await fetch(`${cleanUrl}/rest/v1/${configTable}`, {
                                method: 'POST',
                                headers: {
                                    'apikey': key,
                                    'Authorization': `Bearer ${key}`,
                                    'Content-Type': 'application/json',
                                    'Prefer': 'return=representation'
                                },
                                body: JSON.stringify(newItem)
                            });
                            if (postRes.ok) {
                                const createdData = await postRes.json().catch(() => []);
                                if (Array.isArray(createdData) && createdData[0]) {
                                    adminPremiosConfig.push(createdData[0]);
                                } else {
                                    newItem.id = 'local-' + Date.now();
                                    adminPremiosConfig.push(newItem);
                                }
                            } else {
                                newItem.id = 'local-' + Date.now();
                                adminPremiosConfig.push(newItem);
                            }
                        } catch (e) {
                            newItem.id = 'local-' + Date.now();
                            adminPremiosConfig.push(newItem);
                        }
                    } else {
                        newItem.id = 'local-' + Date.now();
                        adminPremiosConfig.push(newItem);
                    }
                }
            }
        };

        if (lenteNome) await updateItem('lente', lenteNome, newLentePts);
        if (arNome) await updateItem('antirreflexo', arNome, newArPts);

        localStorage.setItem('personality_premios_config', JSON.stringify(adminPremiosConfig));
        if (typeof renderUnifiedRewardsTable === 'function') {
            renderUnifiedRewardsTable();
        }
    }

    // Delegação de clique para todos os botões ✏️ de edição de pontuação
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.btn-edit-sale-points');
        if (btn) {
            e.preventDefault();
            e.stopPropagation();
            const sid = btn.getAttribute('data-id');
            if (sid) {
                openEditProductPointsModal(sid);
            }
        }
    });

    const btnCloseEditPoints = document.getElementById('btnCloseEditPointsModal');
    if (btnCloseEditPoints) btnCloseEditPoints.addEventListener('click', closeEditProductPointsModal);
    const btnCancelEditPoints = document.getElementById('btnCancelEditPoints');
    if (btnCancelEditPoints) btnCancelEditPoints.addEventListener('click', closeEditProductPointsModal);
    const modalEditPoints = document.getElementById('modalEditProductPoints');
    if (modalEditPoints) {
        modalEditPoints.addEventListener('click', (e) => {
            if (e.target === modalEditPoints) closeEditProductPointsModal();
        });
    }

    const formEditPoints = document.getElementById('formEditProductPoints');
    if (formEditPoints) {
        formEditPoints.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btnSave = document.getElementById('btnSaveEditPoints');
            const originalBtnText = btnSave ? btnSave.textContent : 'Salvar e Atualizar 💾';
            if (btnSave) {
                btnSave.disabled = true;
                btnSave.textContent = 'Atualizando... ⏳';
            }

            try {
                const saleId = document.getElementById('editPointsSaleId').value;
                const lenteNome = document.getElementById('editPointsLenteOrig').value.trim();
                const arNome = document.getElementById('editPointsArOrig').value.trim();
                const newLentePts = Number(document.getElementById('inputEditLentePoints').value) || 0;
                const newArPts = Number(document.getElementById('inputEditArPoints').value) || 0;
                const cutOffDate = document.getElementById('inputEditCutOffDate').value;

                if (!cutOffDate) {
                    alert('Por favor, informe a data de corte.');
                    return;
                }

                // 1. Atualiza regra de pontuação no Catálogo (adminPremiosConfig e Supabase premios_config_personality)
                await updateProductCatalogPoints(lenteNome, newLentePts, arNome, newArPts);

                // 2. Aplica reajuste em lote nas vendas existentes (allSubmittedSales)
                const updates = {
                    lenteNome: lenteNome,
                    newLentePts: newLentePts,
                    arNome: arNome,
                    newArPts: newArPts
                };

                const helper = (typeof PointsHelper !== 'undefined') ? PointsHelper : {
                    shouldUpdateSalePoints: (s, cat, name, dt, refId) => {
                        if (!s || !name) return false;
                        if (refId && String(s.id) === String(refId)) return true;
                        const sDt = (s.data_venda || (s.created_at ? s.created_at.substring(0, 10) : ''));
                        if (!sDt || sDt < dt) return false;
                        const target = name.trim().toLowerCase();
                        if (cat === 'lente') return (s.lente_familia || '').trim().toLowerCase() === target;
                        if (cat === 'antirreflexo') return (s.ar_familia || '').trim().toLowerCase() === target;
                        return false;
                    },
                    applyPointsUpdateToSales: (list, up, dt, refId) => {
                        let aff = 0;
                        const res = list.map(s => {
                            let chg = false;
                            const ns = { ...s };
                            const isRef = refId && String(ns.id) === String(refId);
                            if (up.lenteNome && up.newLentePts !== undefined && (isRef || helper.shouldUpdateSalePoints(ns, 'lente', up.lenteNome, dt, refId))) {
                                ns.pontos_lente = Number(up.newLentePts) || 0;
                                chg = true;
                            }
                            if (up.arNome && up.newArPts !== undefined && (isRef || helper.shouldUpdateSalePoints(ns, 'antirreflexo', up.arNome, dt, refId))) {
                                ns.pontos_ar = Number(up.newArPts) || 0;
                                chg = true;
                            }
                            if (chg) aff++;
                            return ns;
                        });
                        return { updatedSales: res, affectedCount: aff };
                    }
                };

                // Identifica vendas afetadas para atualizar no Supabase
                const salesToPatch = [];
                allSubmittedSales.forEach(s => {
                    const isRef = saleId && String(s.id) === String(saleId);
                    const updateLente = Boolean(lenteNome && (isRef || helper.shouldUpdateSalePoints(s, 'lente', lenteNome, cutOffDate, saleId)));
                    const updateAr = Boolean(arNome && (isRef || helper.shouldUpdateSalePoints(s, 'antirreflexo', arNome, cutOffDate, saleId)));
                    if (updateLente || updateAr) {
                        salesToPatch.push({
                            id: s.id,
                            pontos_lente: updateLente ? newLentePts : Number(s.pontos_lente || 0),
                            pontos_ar: updateAr ? newArPts : Number(s.pontos_ar || 0)
                        });
                    }
                });

                // 3. Persiste no Supabase em lote (premios_lancados_personality)
                const url = getSupabaseUrl();
                const key = getSupabaseKey();
                const premiosTable = localStorage.getItem('personality_sb_premios_table') || 'premios_lancados_personality';

                if (url && key && salesToPatch.length > 0) {
                    const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                    
                    const patchPromises = salesToPatch.map(async item => {
                        const patchBody = {};
                        if (lenteNome) patchBody.pontos_lente = item.pontos_lente;
                        if (arNome) patchBody.pontos_ar = item.pontos_ar;
                        const res = await fetch(`${cleanUrl}/rest/v1/${premiosTable}?id=eq.${item.id}`, {
                            method: 'PATCH',
                            headers: {
                                'apikey': key,
                                'Authorization': `Bearer ${key}`,
                                'Content-Type': 'application/json',
                                'Prefer': 'return=representation'
                            },
                            body: JSON.stringify(patchBody)
                        });
                        if (!res.ok) {
                            const errBody = await res.text().catch(() => '');
                            console.error(`[PATCH-SALE-FAIL] ID ${item.id}:`, res.status, errBody);
                            throw new Error(`Falha ao salvar venda ${item.id} no Supabase (${res.status})`);
                        }
                        return res;
                    });
                    await Promise.all(patchPromises);
                }

                // 4. Atualiza allSubmittedSales na memória e nos storages locais
                const result = helper.applyPointsUpdateToSales(allSubmittedSales, updates, cutOffDate, saleId);
                allSubmittedSales = result.updatedSales;
                try {
                    localStorage.setItem('personality_local_premios', JSON.stringify(allSubmittedSales));
                    localStorage.setItem('personality_local_sales', JSON.stringify(allSubmittedSales));
                } catch(e) {}

                // 5. Re-renderiza todos os painéis dependentes
                renderPremiosManager();
                renderDashboardPremios();

                closeEditProductPointsModal();

                const cutOffFormatted = cutOffDate.split('-').reverse().join('/');
                alert(`✅ Pontuação atualizada com sucesso!\n\n• Regra salva no catálogo de prêmios.\n• ${salesToPatch.length} venda(s) reajustada(s) a partir de ${cutOffFormatted}.\n• Vendas anteriores a ${cutOffFormatted} permaneceram com a pontuação histórica intacta.`);

            } catch (err) {
                console.error('[ERRO-EDIT-POINTS]:', err);
                alert(`Erro ao salvar nova pontuação: ${err.message}`);
            } finally {
                if (btnSave) {
                    btnSave.disabled = false;
                    btnSave.textContent = originalBtnText;
                }
            }
        });
    }

    async function updateSaleStatus(saleId, newStatus) {
        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        const table = localStorage.getItem('personality_sb_premios_table') || 'premios_lancados_personality';

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const response = await fetch(`${cleanUrl}/rest/v1/${table}?id=eq.${saleId}`, {
                    method: 'PATCH',
                    headers: {
                        'apikey': key,
                        'Authorization': `Bearer ${key}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ status: newStatus })
                });
                if (!response.ok) {
                    const txt = await response.text();
                    throw new Error(txt);
                }
            } catch (err) {
                console.error(err);
                updateLocalSaleStatus(saleId, newStatus);
            }
        } else {
            updateLocalSaleStatus(saleId, newStatus);
        }

        loadPremiosManager();
    }

    function updateLocalSaleStatus(saleId, newStatus) {
        const local = JSON.parse(localStorage.getItem('personality_local_premios')) || [];
        const found = local.find(s => s.id === saleId);
        if (found) {
            found.status = newStatus;
            localStorage.setItem('personality_local_premios', JSON.stringify(local));
        }
    }

    async function deleteSaleRecord(saleId) {
        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        const table = localStorage.getItem('personality_sb_premios_table') || 'premios_lancados_personality';

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const response = await fetch(`${cleanUrl}/rest/v1/${table}?id=eq.${saleId}`, {
                    method: 'DELETE',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });
                if (!response.ok) {
                    throw new Error('Erro ao deletar.');
                }
                deleteLocalSale(saleId);
            } catch (err) {
                console.error(err);
                deleteLocalSale(saleId);
            }
        } else {
            deleteLocalSale(saleId);
        }

        loadPremiosManager();
    }

    function deleteLocalSale(saleId) {
        const local = JSON.parse(localStorage.getItem('personality_local_premios')) || [];
        const filtered = local.filter(s => s.id !== saleId);
        localStorage.setItem('personality_local_premios', JSON.stringify(filtered));
    }

    async function validateBulkSalesForSeller(vendedorId, vendedorName) {
        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        const table = localStorage.getItem('personality_sb_premios_table') || 'premios_lancados_personality';

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const filterQuery = vendedorId ? `vendedor_id=eq.${encodeURIComponent(vendedorId)}` : `vendedor_nome=eq.${encodeURIComponent(vendedorName)}`;
                const response = await fetch(`${cleanUrl}/rest/v1/${table}?${filterQuery}&status=eq.Pendente`, {
                    method: 'PATCH',
                    headers: {
                        'apikey': key,
                        'Authorization': `Bearer ${key}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ status: 'Validado' })
                });
                if (!response.ok) {
                    await fetch(`${cleanUrl}/rest/v1/${table}?${filterQuery}&status=in.(Pendente,pendente)`, {
                        method: 'PATCH',
                        headers: {
                            'apikey': key,
                            'Authorization': `Bearer ${key}`,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({ status: 'Validado' })
                    });
                }
                alert('Validação em lote concluída com sucesso! As O.S. foram encaminhadas para a Apuração de Pagamentos.');
            } catch (err) {
                console.error(err);
                validateLocalBulkSales(vendedorId, vendedorName);
                alert('Validação concluída localmente.');
            }
        } else {
            validateLocalBulkSales(vendedorId, vendedorName);
            alert('Validação concluída localmente.');
        }

        await loadPremiosManager();
    }

    function validateLocalBulkSales(vendedorId, vendedorName) {
        const local = JSON.parse(localStorage.getItem('personality_local_premios')) || [];
        local.forEach(s => {
            const matchId = vendedorId && String(s.vendedor_id) === String(vendedorId);
            const matchName = vendedorName && s.vendedor_nome && s.vendedor_nome.trim().toLowerCase() === vendedorName.trim().toLowerCase();
            const st = (s.status || '').trim().toLowerCase();
            if ((matchId || matchName) && st === 'pendente') {
                s.status = 'Validado';
            }
        });
        localStorage.setItem('personality_local_premios', JSON.stringify(local));
    }

    async function payBulkSalesForSeller(vendedorId, vendedorName, specificSaleIds = null) {
        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        const table = localStorage.getItem('personality_sb_premios_table') || 'premios_lancados_personality';

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                let patchUrl = '';
                if (specificSaleIds && Array.isArray(specificSaleIds) && specificSaleIds.length > 0) {
                    patchUrl = `${cleanUrl}/rest/v1/${table}?id=in.(${specificSaleIds.join(',')})`;
                } else {
                    const filterQuery = vendedorId ? `vendedor_id=eq.${encodeURIComponent(vendedorId)}` : `vendedor_nome=eq.${encodeURIComponent(vendedorName)}`;
                    patchUrl = `${cleanUrl}/rest/v1/${table}?${filterQuery}&status=in.(Validado,validado,"A Pagar")`;
                }

                const response = await fetch(patchUrl, {
                    method: 'PATCH',
                    headers: {
                        'apikey': key,
                        'Authorization': `Bearer ${key}`,
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ status: 'Pago' })
                });
                if (!response.ok && (!specificSaleIds || specificSaleIds.length === 0)) {
                    const filterQuery = vendedorId ? `vendedor_id=eq.${encodeURIComponent(vendedorId)}` : `vendedor_nome=eq.${encodeURIComponent(vendedorName)}`;
                    await fetch(`${cleanUrl}/rest/v1/${table}?${filterQuery}&status=eq.Validado`, {
                        method: 'PATCH',
                        headers: {
                            'apikey': key,
                            'Authorization': `Bearer ${key}`,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({ status: 'Pago' })
                    });
                }
                alert('Pagamento de prêmios concluído com sucesso!');
            } catch (err) {
                console.error(err);
                payLocalBulkSales(vendedorId, vendedorName, specificSaleIds);
                alert('Pagamento concluído localmente.');
            }
        } else {
            payLocalBulkSales(vendedorId, vendedorName, specificSaleIds);
            alert('Pagamento concluído localmente.');
        }

        await loadPremiosManager();
    }

    function payLocalBulkSales(vendedorId, vendedorName, specificSaleIds = null) {
        const local = JSON.parse(localStorage.getItem('personality_local_premios')) || [];
        local.forEach(s => {
            if (specificSaleIds && Array.isArray(specificSaleIds) && specificSaleIds.length > 0) {
                if (specificSaleIds.includes(String(s.id))) {
                    s.status = 'Pago';
                }
            } else {
                const matchId = vendedorId && String(s.vendedor_id) === String(vendedorId);
                const matchName = vendedorName && s.vendedor_nome && s.vendedor_nome.trim().toLowerCase() === vendedorName.trim().toLowerCase();
                const st = (s.status || '').trim().toLowerCase();
                if ((matchId || matchName) && (st === 'validado' || st === 'a pagar')) {
                    s.status = 'Pago';
                }
            }
        });
        localStorage.setItem('personality_local_premios', JSON.stringify(local));
    }

    // Exportar CSV de Lançamentos de Prêmios (v3.82)
    if (btnExportPremios) {
        btnExportPremios.addEventListener('click', () => {
            if (allSubmittedSales.length === 0) {
                alert('Não há dados de lançamentos para exportar.');
                return;
            }

            let csvContent = "\uFEFF"; 
            csvContent += "Vendedor;Loja;OS;Cliente;Lente;Antirreflexo;Pontos_Total;Premio_Total_R$;Valor_Produtos_R$;Status;Data_Cadastro\n";
            
            allSubmittedSales.forEach(s => {
                const totPts = getSalePoints(s).totalPts;
                const totVal = Number(s.valor_lente || 0) + Number(s.valor_ar || 0);
                const cashReward = totPts * valorPontoConfig;
                
                let formattedDate = '';
                if (s.created_at) {
                    try {
                        formattedDate = new Date(s.created_at).toLocaleString('pt-BR');
                    } catch(e) {}
                }

                const line = [
                    `"${s.vendedor_nome.replace(/"/g, '""')}"`,
                    `"${s.loja.replace(/"/g, '""')}"`,
                    `"${s.os}"`,
                    `"${s.cliente_nome.replace(/"/g, '""')}"`,
                    `"${s.lente_familia}"`,
                    `"${s.ar_familia}"`,
                    `"${totPts}"`,
                    `"${cashReward.toFixed(2)}"`,
                    `"${totVal.toFixed(2)}"`,
                    `"${s.status}"`,
                    `"${formattedDate}"`
                ].join(';');
                csvContent += line + "\n";
            });

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const downloadUrl = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.setAttribute("href", downloadUrl);
            link.setAttribute("download", `personality_relatorio_premios_${new Date().toISOString().slice(0,10)}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        });
    }

    // -------------------------------------------------------------
    // 6. Gerenciamento de Equipe Técnica (Suporte & Garantia)
    // -------------------------------------------------------------
    const addTechnicianForm = document.getElementById('addTechnicianForm');
    const techNameInput = document.getElementById('techName');
    const techEmailInput = document.getElementById('techEmail');
    const techWhatsappInput = document.getElementById('techWhatsapp');
    const techSpecialtyInput = document.getElementById('techSpecialty');
    const techStoreSelect = document.getElementById('techStore');
    const btnSubmitTech = document.getElementById('btnSubmitTech');
    const btnCancelEditTech = document.getElementById('btnCancelEditTech');
    const techTableBody = document.getElementById('techTableBody');
    let editingTechId = null;

    const defaultTechs = [
        { id: "1", nome: "Carlos Andrade", email: "carlos.tecnico@personality.com.br", whatsapp: "(11) 97777-6666", especialidade: "Optometrista & Tomada de Medidas HD", loja_atendida: "Todas as Lojas" },
        { id: "2", nome: "Eng. Ricardo Santos", email: "ricardo.laboratorio@personality.com.br", whatsapp: "(11) 98888-5555", especialidade: "Garantia AR & Tratamentos de Superfície", loja_atendida: "Todas as Lojas" }
    ];

    if (btnCancelEditTech) {
        btnCancelEditTech.addEventListener('click', () => {
            addTechnicianForm.reset();
            btnSubmitTech.textContent = 'Cadastrar Técnico Responsável';
            btnCancelEditTech.style.display = 'none';
            editingTechId = null;
        });
    }

    async function loadTechniciansManager() {
        if (!techStoreSelect) return;
        techStoreSelect.innerHTML = '<option value="Todas as Lojas">Carregando lojas...</option>';
        const stores = await getStoresList();
        
        techStoreSelect.innerHTML = '<option value="Todas as Lojas">Todas as Lojas (Técnico Geral da Rede)</option>';
        stores.forEach(store => {
            const opt = document.createElement('option');
            opt.value = store.nome;
            opt.textContent = store.nome;
            techStoreSelect.appendChild(opt);
        });

        loadTechsList();
    }

    async function getTechsList() {
        const url = getSupabaseUrl();
        const key = getSupabaseKey();

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const endpoint = `${cleanUrl}/rest/v1/tecnicos_personality?select=*&order=nome.asc`;

                const response = await fetch(endpoint, {
                    method: 'GET',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });

                if (response.ok) {
                    const data = await response.json();
                    if (data && data.length > 0) return data;
                }
            } catch (error) {
                console.error('Erro ao buscar técnicos no Supabase:', error);
            }
        }
        return getLocalTechs();
    }

    function getLocalTechs() {
        const local = localStorage.getItem('personality_local_techs');
        if (!local) {
            localStorage.setItem('personality_local_techs', JSON.stringify(defaultTechs));
            return defaultTechs;
        }
        return JSON.parse(local);
    }

    async function loadTechsList() {
        if (!techTableBody) return;
        techTableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">Buscando equipe técnica...</td></tr>`;
        const techs = await getTechsList();
        renderTechsTable(techs);
    }

    function renderTechsTable(techs) {
        if (!techTableBody) return;
        techTableBody.innerHTML = '';
        if (!techs || techs.length === 0) {
            techTableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 20px 0;">Nenhum técnico cadastrado.</td></tr>`;
            return;
        }

        techs.forEach(tech => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${escapeHtml(tech.nome)}</strong></td>
                <td>${escapeHtml(tech.email)}</td>
                <td>${escapeHtml(tech.whatsapp)}</td>
                <td><span class="store-badge">${escapeHtml(tech.especialidade || 'Geral')}</span></td>
                <td>${escapeHtml(tech.loja_atendida || 'Todas as Lojas')}</td>
                <td>
                    <button class="btn btn-sm btn-gold btn-edit-tech" data-id="${tech.id}" data-nome="${escapeHtml(tech.nome)}" data-email="${escapeHtml(tech.email)}" data-whatsapp="${escapeHtml(tech.whatsapp)}" data-especialidade="${escapeHtml(tech.especialidade)}" data-loja="${escapeHtml(tech.loja_atendida)}">✏️ Editar</button>
                    <button class="btn btn-sm btn-danger btn-delete-tech" data-id="${tech.id}">🗑️ Excluir</button>
                </td>
            `;
            techTableBody.appendChild(tr);
        });

        document.querySelectorAll('.btn-edit-tech').forEach(btn => {
            btn.addEventListener('click', () => {
                editingTechId = btn.getAttribute('data-id');
                techNameInput.value = btn.getAttribute('data-nome');
                techEmailInput.value = btn.getAttribute('data-email');
                techWhatsappInput.value = btn.getAttribute('data-whatsapp');
                techSpecialtyInput.value = btn.getAttribute('data-especialidade');
                techStoreSelect.value = btn.getAttribute('data-loja') || 'Todas as Lojas';

                btnSubmitTech.textContent = 'Salvar Alterações do Técnico';
                btnCancelEditTech.style.display = 'inline-block';
                window.scrollTo({ top: addTechnicianForm.offsetTop - 100, behavior: 'smooth' });
            });
        });

        document.querySelectorAll('.btn-delete-tech').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-id');
                if (confirm('Deseja excluir este técnico?')) {
                    await deleteTech(id);
                }
            });
        });
    }

    async function deleteTech(id) {
        const url = getSupabaseUrl();
        const key = getSupabaseKey();

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const endpoint = `${cleanUrl}/rest/v1/tecnicos_personality?id=eq.${id}`;

                const response = await fetch(endpoint, {
                    method: 'DELETE',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });

                if (!response.ok) throw new Error('Falha ao excluir técnico no Supabase.');
                if (editingTechId === id) btnCancelEditTech.click();
                loadTechsList();
            } catch (error) {
                alert(`Erro: ${error.message}`);
            }
        } else {
            let techs = getLocalTechs();
            techs = techs.filter(t => t.id !== id);
            localStorage.setItem('personality_local_techs', JSON.stringify(techs));
            if (editingTechId === id) btnCancelEditTech.click();
            loadTechsList();
        }
    }

    if (addTechnicianForm) {
        addTechnicianForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const nome = techNameInput.value.trim();
            const email = techEmailInput.value.trim();
            const whatsapp = techWhatsappInput.value.trim();
            const especialidade = techSpecialtyInput.value.trim();
            const loja_atendida = techStoreSelect.value;

            if (nome.length < 3 || !email.includes('@') || whatsapp.replace(/\D/g, '').length < 10) {
                alert('Por favor, preencha todos os campos do técnico corretamente.');
                return;
            }

            const url = getSupabaseUrl();
            const key = getSupabaseKey();

            if (editingTechId) {
                if (url && key) {
                    try {
                        const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                        const endpoint = `${cleanUrl}/rest/v1/tecnicos_personality?id=eq.${encodeURIComponent(editingTechId)}`;

                        const response = await fetch(endpoint, {
                            method: 'PATCH',
                            headers: {
                                'apikey': key,
                                'Authorization': `Bearer ${key}`,
                                'Content-Type': 'application/json',
                                'Prefer': 'return=minimal'
                            },
                            body: JSON.stringify({ nome, email, whatsapp, especialidade, loja_atendida })
                        });

                        if (!response.ok) throw new Error('Falha ao atualizar técnico no Supabase.');
                    } catch (error) {
                        alert(`Erro ao editar técnico: ${error.message}`);
                        return;
                    }
                } else {
                    let techs = getLocalTechs();
                    const idx = techs.findIndex(t => t.id === editingTechId);
                    if (idx !== -1) {
                        techs[idx] = { ...techs[idx], nome, email, whatsapp, especialidade, loja_atendida };
                        localStorage.setItem('personality_local_techs', JSON.stringify(techs));
                    }
                }
            } else {
                if (url && key) {
                    try {
                        const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                        const endpoint = `${cleanUrl}/rest/v1/tecnicos_personality`;

                        const response = await fetch(endpoint, {
                            method: 'POST',
                            headers: {
                                'apikey': key,
                                'Authorization': `Bearer ${key}`,
                                'Content-Type': 'application/json',
                                'Prefer': 'return=minimal'
                            },
                            body: JSON.stringify({ nome, email, whatsapp, especialidade, loja_atendida })
                        });

                        if (!response.ok) throw new Error('Falha ao cadastrar técnico no Supabase.');
                    } catch (error) {
                        alert(`Erro ao cadastrar técnico: ${error.message}`);
                        return;
                    }
                } else {
                    let techs = getLocalTechs();
                    const newTech = { id: Date.now().toString(), nome, email, whatsapp, especialidade, loja_atendida };
                    techs.push(newTech);
                    localStorage.setItem('personality_local_techs', JSON.stringify(techs));
                }
            }

            addTechnicianForm.reset();
            if (btnCancelEditTech) btnCancelEditTech.click();
            alert('Técnico salvo com sucesso!');
            loadTechsList();
        });
    }

    // -------------------------------------------------------------
    // 7. Chamados de Assistência Técnica & Garantia
    // -------------------------------------------------------------
    const ticketsCount = document.getElementById('ticketsCount');
    const btnExportTickets = document.getElementById('btnExportTickets');
    const ticketsTableBody = document.getElementById('ticketsTableBody');

    async function getTicketsList() {
        const url = getSupabaseUrl();
        const key = getSupabaseKey();

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const endpoint = `${cleanUrl}/rest/v1/chamados_assistencia?select=*&order=created_at.desc`;

                const response = await fetch(endpoint, {
                    method: 'GET',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });

                if (response.ok) {
                    const data = await response.json();
                    if (data) return data;
                }
            } catch (error) {
                console.error('Erro ao buscar chamados no Supabase:', error);
            }
        }
        return JSON.parse(localStorage.getItem('personality_local_tickets')) || [];
    }

    async function loadTickets() {
        if (!ticketsTableBody) return;
        ticketsTableBody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--text-muted);">Buscando chamados de assistência...</td></tr>`;
        const tickets = await getTicketsList();
        renderTicketsTable(tickets);
    }

    function renderTicketsTable(tickets) {
        if (!ticketsTableBody) return;
        ticketsTableBody.innerHTML = '';
        if (ticketsCount) ticketsCount.textContent = tickets.length;

        if (!tickets || tickets.length === 0) {
            ticketsTableBody.innerHTML = `<tr><td colspan="8" style="text-align: center; color: var(--text-muted); padding: 20px 0;">Nenhum chamado de assistência registrado até o momento.</td></tr>`;
            return;
        }

        tickets.forEach(t => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong style="color: var(--gold-light);">${escapeHtml(t.protocolo || 'N/A')}</strong></td>
                <td><strong>${escapeHtml(t.cliente_nome)}</strong><br><small style="color: var(--text-muted);">${escapeHtml(t.cliente_whatsapp)} | ${escapeHtml(t.cliente_email)}</small></td>
                <td><strong>${escapeHtml(t.loja_nome)}</strong><br><small style="color: var(--text-muted);">Comprado em: ${escapeHtml(t.data_compra || 'N/I')}</small></td>
                <td><strong>O.S.: ${escapeHtml(t.os_numero || 'N/I')}</strong><br><small style="color: var(--text-muted);">Dr(a): ${escapeHtml(t.medico_crm || 'N/I')}</small></td>
                <td><strong>${escapeHtml(t.linha_produto)}</strong><br><small style="color: var(--gold-light);">${escapeHtml(t.tratamento || 'Tratamento Padrão')}</small><br><small style="color: var(--text-muted);">${escapeHtml(t.motivo)}</small></td>
                <td>📅 ${escapeHtml(t.data_atendimento)}<br>⏰ ${escapeHtml(t.horario_atendimento)}</td>
                <td>👤 <strong>${escapeHtml(t.tecnico_nome)}</strong><br><small style="color: var(--text-muted);">${escapeHtml(t.tecnico_whatsapp)}</small></td>
                <td><span class="store-badge" style="background: rgba(16, 185, 129, 0.15); color: #10b981; border: 1px solid rgba(10, 185, 129, 0.3);">${escapeHtml(t.status || 'Agendado')}</span></td>
            `;
            ticketsTableBody.appendChild(tr);
        });
    }

    if (btnExportTickets) {
        btnExportTickets.addEventListener('click', async () => {
            const tickets = await getTicketsList();
            if (!tickets || tickets.length === 0) {
                alert('Não há dados de chamados para exportar.');
                return;
            }

            let csvContent = "\uFEFF";
            csvContent += "Protocolo;Cliente_Nome;Cliente_Email;Cliente_Whatsapp;Data_Compra;OS_Numero;Medico_CRM;Loja_Compra;Linha_Produto;Tratamento;Motivo;Data_Atendimento;Horario;Tecnico_Responsavel;Tecnico_Email;Tecnico_Whatsapp;Status;Data_Abertura\n";

            tickets.forEach(t => {
                const line = [
                    `"${t.protocolo || ''}"`,
                    `"${(t.cliente_nome || '').replace(/"/g, '""')}"`,
                    `"${(t.cliente_email || '').replace(/"/g, '""')}"`,
                    `"${t.cliente_whatsapp || ''}"`,
                    `"${t.data_compra || ''}"`,
                    `"${(t.os_numero || '').replace(/"/g, '""')}"`,
                    `"${(t.medico_crm || '').replace(/"/g, '""')}"`,
                    `"${(t.loja_nome || '').replace(/"/g, '""')}"`,
                    `"${(t.linha_produto || '').replace(/"/g, '""')}"`,
                    `"${(t.tratamento || '').replace(/"/g, '""')}"`,
                    `"${(t.motivo || '').replace(/"/g, '""')}"`,
                    `"${t.data_atendimento || ''}"`,
                    `"${t.horario_atendimento || ''}"`,
                    `"${(t.tecnico_nome || '').replace(/"/g, '""')}"`,
                    `"${(t.tecnico_email || '').replace(/"/g, '""')}"`,
                    `"${t.tecnico_whatsapp || ''}"`,
                    `"${t.status || 'Agendado'}"`,
                    `"${t.created_at || ''}"`
                ].join(';');
                csvContent += line + "\n";
            });

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const downloadUrl = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.setAttribute("href", downloadUrl);
            link.setAttribute("download", `chamados_assistencia_personality_${new Date().toISOString().slice(0,10)}.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        });
    }

    // -------------------------------------------------------------
    // 8. Gerenciamento de Motivos de Assistência Técnica
    // -------------------------------------------------------------
    const addReasonForm = document.getElementById('addReasonForm');
    const newReasonInput = document.getElementById('newReasonInput');
    const btnResetReasons = document.getElementById('btnResetReasons');
    const reasonsTableBody = document.getElementById('reasonsTableBody');

    const defaultReasonsList = [
        "Adaptação Visual & Ajuste de Foco",
        "Tomada de Parâmetros / DNP / Altura",
        "Garantia de Antirreflexo / Tratamento Superficial",
        "Ajuste de Armação & Montagem",
        "Análise Técnica de Laboratório",
        "Outros Assuntos de Suporte"
    ];

    async function getMotivosList() {
        const url = getSupabaseUrl();
        const key = getSupabaseKey();

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const endpoint = `${cleanUrl}/rest/v1/motivos_assistencia?select=*&order=created_at.asc`;

                const response = await fetch(endpoint, {
                    method: 'GET',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });

                if (response.ok) {
                    const data = await response.json();
                    if (data && data.length > 0) return data.map(d => d.motivo);
                }
            } catch (error) {
                console.error('Erro ao buscar motivos no Supabase:', error);
            }
        }
        return getLocalMotivos();
    }

    function getLocalMotivos() {
        const local = localStorage.getItem('personality_local_motivos');
        if (!local) {
            localStorage.setItem('personality_local_motivos', JSON.stringify(defaultReasonsList));
            return defaultReasonsList;
        }
        return JSON.parse(local);
    }

    async function loadMotivosManager() {
        if (!reasonsTableBody) return;
        reasonsTableBody.innerHTML = `<tr><td colspan="3" style="text-align: center; color: var(--text-muted);">Buscando motivos...</td></tr>`;
        const list = await getMotivosList();
        renderReasonsTable(list);
    }

    function renderReasonsTable(list) {
        if (!reasonsTableBody) return;
        reasonsTableBody.innerHTML = '';

        if (!list || list.length === 0) {
            reasonsTableBody.innerHTML = `<tr><td colspan="3" style="text-align: center; color: var(--text-muted); padding: 16px 0;">Nenhum motivo cadastrado.</td></tr>`;
            return;
        }

        list.forEach((item, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${index + 1}</strong></td>
                <td><strong>${escapeHtml(item)}</strong></td>
                <td>
                    <div style="display: flex; gap: 8px;">
                        <button class="btn btn-sm btn-outline-gold btn-edit-reason" data-reason="${escapeHtml(item)}">✏️ Editar</button>
                        <button class="btn btn-sm btn-danger btn-delete-reason" data-reason="${escapeHtml(item)}">🗑️ Excluir</button>
                    </div>
                </td>
            `;
            reasonsTableBody.appendChild(tr);
        });

        document.querySelectorAll('.btn-edit-reason').forEach(btn => {
            btn.addEventListener('click', async () => {
                const oldReasonText = btn.getAttribute('data-reason');
                const newReasonText = prompt(`Editar descrição do motivo de atendimento:\n\nMotivo atual:\n"${oldReasonText}"`, oldReasonText);
                
                if (newReasonText !== null) {
                    const trimmedNew = newReasonText.trim();
                    if (trimmedNew.length < 3) {
                        alert('O motivo deve conter pelo menos 3 caracteres.');
                        return;
                    }
                    if (trimmedNew !== oldReasonText) {
                        await editMotivo(oldReasonText, trimmedNew);
                    }
                }
            });
        });

        document.querySelectorAll('.btn-delete-reason').forEach(btn => {
            btn.addEventListener('click', async () => {
                const reasonToDelete = btn.getAttribute('data-reason');
                if (confirm(`Excluir o motivo "${reasonToDelete}"?`)) {
                    await deleteMotivo(reasonToDelete);
                }
            });
        });
    }

    async function editMotivo(oldReasonText, newReasonText) {
        const url = getSupabaseUrl();
        const key = getSupabaseKey();

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const endpoint = `${cleanUrl}/rest/v1/motivos_assistencia?motivo=eq.${encodeURIComponent(oldReasonText)}`;

                const response = await fetch(endpoint, {
                    method: 'PATCH',
                    headers: {
                        'apikey': key,
                        'Authorization': `Bearer ${key}`,
                        'Content-Type': 'application/json',
                        'Prefer': 'return=minimal'
                    },
                    body: JSON.stringify({ motivo: newReasonText })
                });

                if (!response.ok) {
                    const errText = await response.text();
                    console.warn('Erro ao atualizar motivo no Supabase:', errText);
                }
            } catch (err) {
                console.error('Erro no PATCH do motivo:', err);
            }
        }

        let list = getLocalMotivos();
        list = list.map(r => (r === oldReasonText ? newReasonText : r));
        localStorage.setItem('personality_local_motivos', JSON.stringify(list));

        alert('Motivo atualizado com sucesso!');
        loadMotivosManager();
    }

    async function deleteMotivo(reasonText) {
        const url = getSupabaseUrl();
        const key = getSupabaseKey();

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const endpoint = `${cleanUrl}/rest/v1/motivos_assistencia?motivo=eq.${encodeURIComponent(reasonText)}`;

                await fetch(endpoint, {
                    method: 'DELETE',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });
            } catch (err) {
                console.error(err);
            }
        }

        let list = getLocalMotivos();
        list = list.filter(r => r !== reasonText);
        localStorage.setItem('personality_local_motivos', JSON.stringify(list));
        loadMotivosManager();
    }

    if (addReasonForm) {
        addReasonForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const newReason = newReasonInput.value.trim();
            if (newReason.length < 3) {
                alert('Informe um motivo válido com pelo menos 3 caracteres.');
                return;
            }

            const url = getSupabaseUrl();
            const key = getSupabaseKey();

            if (url && key) {
                try {
                    const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                    const endpoint = `${cleanUrl}/rest/v1/motivos_assistencia`;

                    await fetch(endpoint, {
                        method: 'POST',
                        headers: {
                            'apikey': key,
                            'Authorization': `Bearer ${key}`,
                            'Content-Type': 'application/json',
                            'Prefer': 'return=minimal'
                        },
                        body: JSON.stringify({ motivo: newReason })
                    });
                } catch (err) {
                    console.error(err);
                }
            }

            let list = getLocalMotivos();
            if (!list.includes(newReason)) {
                list.push(newReason);
                localStorage.setItem('personality_local_motivos', JSON.stringify(list));
            }

            newReasonInput.value = '';
            alert('Motivo adicionado com sucesso!');
            loadMotivosManager();
        });
    }

    if (btnResetReasons) {
        btnResetReasons.addEventListener('click', async () => {
            if (confirm('Deseja restaurar os motivos padrões de atendimento?')) {
                localStorage.setItem('personality_local_motivos', JSON.stringify(defaultReasonsList));
                alert('Motivos padrões restaurados com sucesso!');
                loadMotivosManager();
            }
        });
    }

    // -------------------------------------------------------------
    // Gerenciamento da Central de Downloads (Materiais)
    // -------------------------------------------------------------
    const downloadMaterialForm = document.getElementById('downloadMaterialForm');
    const downloadFormTitle = document.getElementById('downloadFormTitle');
    const downloadEditId = document.getElementById('downloadEditId');
    const downloadTitulo = document.getElementById('downloadTitulo');
    const downloadCategoria = document.getElementById('downloadCategoria');
    const downloadFormato = document.getElementById('downloadFormato');
    const downloadUrl = document.getElementById('downloadUrl');
    const downloadDescricao = document.getElementById('downloadDescricao');
    const btnCancelDownload = document.getElementById('btnCancelDownload');
    const downloadMaterialsTableBody = document.getElementById('downloadMaterialsTableBody');

    const defaultDownloadsAdmin = [
        {
            id: 'dl-shine-mirror',
            titulo: 'Apresentação & Ficha Técnica Shine Mirror',
            categoria: 'Lançamento Exclusivo',
            descricao: 'Especificações completas da inovadora lente fotossensível inteligente que se transforma em espelhada ao escurecer no sol.',
            formato: 'PDF • Apresentação Oficial',
            url_download: 'downloads/SHINE%20MIRROR.pdf'
        }
    ];

    async function loadAdminDownloadsManager() {
        if (!downloadMaterialsTableBody) return;
        downloadMaterialsTableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color: var(--text-muted);">Buscando materiais...</td></tr>`;

        const url = getSupabaseUrl();
        const key = getSupabaseKey();

        let downloads = [];

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const endpoint = `${cleanUrl}/rest/v1/materiais_download?select=*&order=created_at.desc`;

                const response = await fetch(endpoint, {
                    method: 'GET',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });

                if (response.ok) {
                    downloads = await response.json();
                } else {
                    throw new Error('Falha ao carregar do Supabase');
                }
            } catch (err) {
                console.error(err);
                downloads = getLocalAdminDownloads();
            }
        } else {
            downloads = getLocalAdminDownloads();
        }

        if (!downloads || downloads.length === 0) {
            downloads = defaultDownloadsAdmin;
            localStorage.setItem('personality_local_downloads', JSON.stringify(downloads));
        }

        renderAdminDownloadsTable(downloads);
    }

    function getLocalAdminDownloads() {
        const local = localStorage.getItem('personality_local_downloads');
        return local ? JSON.parse(local) : defaultDownloadsAdmin;
    }

    function renderAdminDownloadsTable(items) {
        if (!downloadMaterialsTableBody) return;
        downloadMaterialsTableBody.innerHTML = '';

        if (items.length === 0) {
            downloadMaterialsTableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color: var(--text-muted);">Nenhum material cadastrado.</td></tr>`;
            return;
        }

        items.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    <strong style="color:#fff;">${item.titulo}</strong><br>
                    <span style="font-size: 11px; color: var(--gold-light);">${item.categoria}</span>
                </td>
                <td style="font-size: 12.5px; color: var(--text-muted);">${item.descricao}</td>
                <td style="font-size: 12px; color: var(--gold-light);">${item.formato}</td>
                <td style="font-size: 11px; word-break: break-all;">
                    <a href="${item.url_download}" target="_blank" style="color: var(--gold-light); text-decoration: underline;">${item.url_download && item.url_download !== '#' ? 'Acessar Link' : 'Sem Link'}</a>
                </td>
                <td>
                    <div style="display: flex; gap: 6px;">
                        <button class="btn btn-sm btn-gold btn-edit-dl" data-id="${item.id}">✏️ Editar</button>
                        <button class="btn btn-sm btn-danger btn-del-dl" data-id="${item.id}">🗑️ Excluir</button>
                    </div>
                </td>
            `;

            tr.querySelector('.btn-edit-dl').onclick = () => editAdminDownloadItem(item);
            tr.querySelector('.btn-del-dl').onclick = () => deleteAdminDownloadItem(item.id);

            downloadMaterialsTableBody.appendChild(tr);
        });
    }

    function editAdminDownloadItem(item) {
        if (!downloadMaterialForm) return;
        downloadEditId.value = item.id;
        downloadTitulo.value = item.titulo;
        downloadCategoria.value = item.categoria;
        downloadFormato.value = item.formato;
        downloadUrl.value = item.url_download === '#' ? '' : item.url_download;
        downloadDescricao.value = item.descricao;

        downloadFormTitle.textContent = '✏️ Editar Material de Download';
        btnCancelDownload.style.display = 'inline-block';
        window.scrollTo({ top: downloadMaterialForm.offsetTop - 100, behavior: 'smooth' });
    }

    function resetAdminDownloadForm() {
        if (!downloadMaterialForm) return;
        downloadEditId.value = '';
        downloadMaterialForm.reset();
        downloadFormTitle.textContent = '➕ Cadastrar Novo Material para Download';
        btnCancelDownload.style.display = 'none';
    }

    if (btnCancelDownload) {
        btnCancelDownload.onclick = resetAdminDownloadForm;
    }

    if (downloadMaterialForm) {
        downloadMaterialForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const isEdit = !!downloadEditId.value;
            const payload = {
                id: isEdit ? downloadEditId.value : `dl-${Date.now()}`,
                titulo: downloadTitulo.value.trim(),
                categoria: downloadCategoria.value,
                formato: downloadFormato.value.trim(),
                url_download: downloadUrl.value.trim() || '#',
                descricao: downloadDescricao.value.trim()
            };

            const url = getSupabaseUrl();
            const key = getSupabaseKey();

            if (url && key) {
                try {
                    const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                    const endpoint = isEdit 
                        ? `${cleanUrl}/rest/v1/materiais_download?id=eq.${payload.id}`
                        : `${cleanUrl}/rest/v1/materiais_download`;

                    const method = isEdit ? 'PATCH' : 'POST';

                    await fetch(endpoint, {
                        method: method,
                        headers: {
                            'apikey': key,
                            'Authorization': `Bearer ${key}`,
                            'Content-Type': 'application/json',
                            'Prefer': 'return=minimal'
                        },
                        body: JSON.stringify(isEdit ? {
                            titulo: payload.titulo,
                            categoria: payload.categoria,
                            formato: payload.formato,
                            url_download: payload.url_download,
                            descricao: payload.descricao
                        } : payload)
                    });
                } catch (err) {
                    console.error(err);
                }
            }

            let localList = getLocalAdminDownloads();
            if (isEdit) {
                const idx = localList.findIndex(i => String(i.id) === String(payload.id));
                if (idx !== -1) localList[idx] = payload;
            } else {
                localList.unshift(payload);
            }

            localStorage.setItem('personality_local_downloads', JSON.stringify(localList));
            resetAdminDownloadForm();
            alert(isEdit ? 'Material atualizado com sucesso!' : 'Material cadastrado com sucesso!');
            loadAdminDownloadsManager();
        });
    }

    async function deleteAdminDownloadItem(id) {
        if (!confirm('Tem certeza que deseja excluir este material de download?')) return;

        const url = getSupabaseUrl();
        const key = getSupabaseKey();

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const endpoint = `${cleanUrl}/rest/v1/materiais_download?id=eq.${id}`;

                await fetch(endpoint, {
                    method: 'DELETE',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });
            } catch (err) {
                console.error(err);
            }
        }

        let localList = getLocalAdminDownloads();
        localList = localList.filter(i => String(i.id) !== String(id));
        localStorage.setItem('personality_local_downloads', JSON.stringify(localList));
        loadAdminDownloadsManager();
    }

    // -------------------------------------------------------------
    // 12. Pré-lançamento de O.S. Autorizadas (Laboratório)
    // -------------------------------------------------------------
    const authOsForm = document.getElementById('authOsForm');
    const authOsNumber = document.getElementById('authOsNumber');
    const authOsSellerCpf = document.getElementById('authOsSellerCpf');
    const authOsClientName = document.getElementById('authOsClientName');
    
    // Dropdowns principais de seleção de produto
    const authOsLens = document.getElementById('authOsLens');
    const authOsAr = document.getElementById('authOsAr');
    
    // Dropdowns auxiliares de filtragem inline (v3.83)
    const authFilterFamily = document.getElementById('authFilterFamily');
    const authFilterType = document.getElementById('authFilterType');
    const authFilterTech = document.getElementById('authFilterTech');
    const authFilterIR = document.getElementById('authFilterIR');
    
    const authOsTableBody = document.getElementById('authOsTableBody');

    // Filtros e paginação da listagem de O.S. (v3.86/v3.91)
    const filterAuthOsNumber = document.getElementById('filterAuthOsNumber');
    const filterAuthOsStore = document.getElementById('filterAuthOsStore');
    const filterAuthOsSeller = document.getElementById('filterAuthOsSeller');
    const btnPrintSelectedOs = document.getElementById('btnPrintSelectedOs');
    const btnPrintAllOs = document.getElementById('btnPrintAllOs');
    const btnClearAuthOsFilters = document.getElementById('btnClearAuthOsFilters');
    const selectAllAuthOs = document.getElementById('selectAllAuthOs');
    
    const authOsPaginationInfo = document.getElementById('authOsPaginationInfo');
    const btnPrevPageAuthOs = document.getElementById('btnPrevPageAuthOs');
    const btnNextPageAuthOs = document.getElementById('btnNextPageAuthOs');
    
    // Elementos de ordenação da tabela de O.S. (v4.02)
    const thSortAuthOsSeller = document.getElementById('thSortAuthOsSeller');
    const thSortAuthOsPoints = document.getElementById('thSortAuthOsPoints');
    const thSortAuthOsStatus = document.getElementById('thSortAuthOsStatus');

    let currentAuthOsPage = 1;
    const limitAuthOsPerPage = 25;
    const selectedAuthOsNumbers = new Set();
    let globalAuthorizedList = [];
    let globalApprovedVendedores = [];
    let lastFilteredAuthOsList = [];
    let authOsSortField = null; // 'seller' | 'points' | 'status'
    let authOsSortDir = 'asc'; // 'asc' | 'desc'

    function getAuthOsTotalPoints(item) {
        if (!item) return 0;
        const lProd = adminPremiosConfig.find(p => p.nome === item.lente_familia) || { pontos: 0 };
        const arProd = adminPremiosConfig.find(p => p.nome === item.ar_familia) || { pontos: 0 };
        return (Number(lProd.pontos) || 0) + (Number(arProd.pontos) || 0);
    }

    function handleAuthOsSort(field, defaultDir = 'asc') {
        if (authOsSortField === field) {
            authOsSortDir = authOsSortDir === 'asc' ? 'desc' : 'asc';
        } else {
            authOsSortField = field;
            authOsSortDir = defaultDir;
        }
        currentAuthOsPage = 1;
        renderAuthOsTableWithFiltersAndPagination();
    }

    if (thSortAuthOsSeller) {
        thSortAuthOsSeller.addEventListener('click', () => handleAuthOsSort('seller', 'asc'));
    }
    if (thSortAuthOsPoints) {
        thSortAuthOsPoints.addEventListener('click', () => handleAuthOsSort('points', 'desc'));
    }
    if (thSortAuthOsStatus) {
        thSortAuthOsStatus.addEventListener('click', () => handleAuthOsSort('status', 'asc'));
    }

    function updateAuthOsSortIcons() {
        const arrowSeller = document.getElementById('arrowSortAuthOsSeller');
        const arrowPoints = document.getElementById('arrowSortAuthOsPoints');
        const arrowStatus = document.getElementById('arrowSortAuthOsStatus');

        if (arrowSeller) {
            if (authOsSortField === 'seller') {
                arrowSeller.textContent = authOsSortDir === 'asc' ? '▲' : '▼';
                arrowSeller.style.opacity = '1';
                arrowSeller.style.color = 'var(--gold-light)';
            } else {
                arrowSeller.textContent = '⇅';
                arrowSeller.style.opacity = '0.4';
                arrowSeller.style.color = '';
            }
        }

        if (arrowPoints) {
            if (authOsSortField === 'points') {
                arrowPoints.textContent = authOsSortDir === 'desc' ? '▼' : '▲';
                arrowPoints.style.opacity = '1';
                arrowPoints.style.color = 'var(--gold-light)';
            } else {
                arrowPoints.textContent = '⇅';
                arrowPoints.style.opacity = '0.4';
                arrowPoints.style.color = '';
            }
        }

        if (arrowStatus) {
            if (authOsSortField === 'status') {
                arrowStatus.textContent = authOsSortDir === 'asc' ? '▲' : '▼';
                arrowStatus.style.opacity = '1';
                arrowStatus.style.color = 'var(--gold-light)';
            } else {
                arrowStatus.textContent = '⇅';
                arrowStatus.style.opacity = '0.4';
                arrowStatus.style.color = '';
            }
        }
    }

    function updateSelectAllAuthOsCheckbox() {
        if (!selectAllAuthOs || !lastFilteredAuthOsList) return;
        const startIndex = (currentAuthOsPage - 1) * limitAuthOsPerPage;
        const paginatedItems = lastFilteredAuthOsList.slice(startIndex, startIndex + limitAuthOsPerPage);
        if (paginatedItems.length === 0) {
            selectAllAuthOs.checked = false;
            selectAllAuthOs.indeterminate = false;
            return;
        }
        const checkedCount = paginatedItems.filter(item => selectedAuthOsNumbers.has(item.os)).length;
        selectAllAuthOs.checked = checkedCount === paginatedItems.length;
        selectAllAuthOs.indeterminate = checkedCount > 0 && checkedCount < paginatedItems.length;
    }

    if (selectAllAuthOs) {
        selectAllAuthOs.addEventListener('change', () => {
            if (!lastFilteredAuthOsList) return;
            const startIndex = (currentAuthOsPage - 1) * limitAuthOsPerPage;
            const paginatedItems = lastFilteredAuthOsList.slice(startIndex, startIndex + limitAuthOsPerPage);
            if (selectAllAuthOs.checked) {
                paginatedItems.forEach(item => selectedAuthOsNumbers.add(item.os));
            } else {
                paginatedItems.forEach(item => selectedAuthOsNumbers.delete(item.os));
            }
            if (authOsTableBody) {
                const checkboxes = authOsTableBody.querySelectorAll('.chk-auth-os');
                checkboxes.forEach(chk => {
                    chk.checked = selectAllAuthOs.checked;
                });
            }
        });
    }

    // Inicializar Eventos de Filtros e Paginação de O.S.
    if (filterAuthOsNumber) {
        filterAuthOsNumber.addEventListener('input', () => {
            currentAuthOsPage = 1;
            renderAuthOsTableWithFiltersAndPagination();
        });
    }
    if (filterAuthOsStore) {
        filterAuthOsStore.addEventListener('input', () => {
            currentAuthOsPage = 1;
            renderAuthOsTableWithFiltersAndPagination();
        });
    }
    if (filterAuthOsSeller) {
        filterAuthOsSeller.addEventListener('input', () => {
            currentAuthOsPage = 1;
            renderAuthOsTableWithFiltersAndPagination();
        });
    }
    if (btnClearAuthOsFilters) {
        btnClearAuthOsFilters.addEventListener('click', () => {
            if (filterAuthOsNumber) filterAuthOsNumber.value = '';
            if (filterAuthOsStore) filterAuthOsStore.value = '';
            if (filterAuthOsSeller) filterAuthOsSeller.value = '';
            selectedAuthOsNumbers.clear();
            authOsSortField = null;
            authOsSortDir = 'asc';
            currentAuthOsPage = 1;
            renderAuthOsTableWithFiltersAndPagination();
        });
    }
    if (btnPrevPageAuthOs) {
        btnPrevPageAuthOs.addEventListener('click', () => {
            if (currentAuthOsPage > 1) {
                currentAuthOsPage--;
                renderAuthOsTableWithFiltersAndPagination();
            }
        });
    }
    if (btnNextPageAuthOs) {
        btnNextPageAuthOs.addEventListener('click', () => {
            const osQuery = filterAuthOsNumber ? filterAuthOsNumber.value.trim().toLowerCase() : '';
            const storeQuery = filterAuthOsStore ? filterAuthOsStore.value.trim().toLowerCase() : '';
            const sellerQuery = filterAuthOsSeller ? filterAuthOsSeller.value.trim().toLowerCase() : '';
            
            const filteredCount = globalAuthorizedList.filter(item => {
                const vend = globalApprovedVendedores.find(v => v.cpf === item.cpf_vendedor) || { nome: 'Desconhecido', loja: item.loja || 'N/A' };
                const sellerName = vend.nome.toLowerCase();
                const storeName = (item.loja || vend.loja || '').toLowerCase();
                const osNumber = item.os.toLowerCase();
                return osNumber.includes(osQuery) && storeName.includes(storeQuery) && sellerName.includes(sellerQuery);
            }).length;
            
            const totalPages = Math.max(1, Math.ceil(filteredCount / limitAuthOsPerPage));
            if (currentAuthOsPage < totalPages) {
                currentAuthOsPage++;
                renderAuthOsTableWithFiltersAndPagination();
            }
        });
    }
    if (btnPrintSelectedOs) {
        btnPrintSelectedOs.addEventListener('click', () => {
            if (!globalAuthorizedList || globalAuthorizedList.length === 0) {
                alert('Nenhuma O.S. cadastrada para gerar PDF!');
                return;
            }
            let itemsToPrint = globalAuthorizedList.filter(item => selectedAuthOsNumbers.has(item.os));
            if (itemsToPrint.length === 0) {
                itemsToPrint = lastFilteredAuthOsList && lastFilteredAuthOsList.length > 0 ? lastFilteredAuthOsList : globalAuthorizedList;
            }
            generateAuthOsPDF(itemsToPrint, 'Relatório de O.S. Filtradas (Seleção)');
        });
    }
    if (btnPrintAllOs) {
        btnPrintAllOs.addEventListener('click', () => {
            if (globalAuthorizedList.length === 0) {
                alert('Nenhuma O.S. cadastrada para gerar PDF!');
                return;
            }
            generateAuthOsPDF(globalAuthorizedList, 'Relatório Completo de O.S. Liberadas');
        });
    }

    let rewardsConfig = [];

    async function loadPremiosAutorizarSection() {
        if (!authOsTableBody) return;
        authOsTableBody.innerHTML = `<tr><td colspan="9" style="text-align: center; color: var(--text-muted);">Buscando O.S. liberadas...</td></tr>`;

        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        
        const vendTable = localStorage.getItem('personality_sb_vendedores_table') || 'vendedores_personality';
        const configTable = localStorage.getItem('personality_sb_premios_config_table') || 'premios_config_personality';
        const osAuthTable = localStorage.getItem('personality_sb_os_autorizadas_table') || 'os_autorizadas_personality';

        let approvedVendedores = [];
        rewardsConfig = [];
        let authorizedList = [];

        // 1. Carrega Vendedores Aprovados para o Select
        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const res = await fetch(`${cleanUrl}/rest/v1/${vendTable}?select=*`, {
                    method: 'GET',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    approvedVendedores = data.filter(v => v.aprovado === true || v.aprovado === 'true');
                }
            } catch (err) {
                console.error(err);
            }
        }
        if (approvedVendedores.length === 0) {
            const local = JSON.parse(localStorage.getItem('personality_local_vendedores')) || [];
            approvedVendedores = local.filter(v => v.aprovado === true || v.aprovado === 'true');
        }

        // Popula Select de Vendedores
        if (authOsSellerCpf) {
            authOsSellerCpf.innerHTML = '<option value="">Selecione o vendedor...</option>';
            approvedVendedores.forEach(v => {
                const opt = document.createElement('option');
                opt.value = v.cpf;
                opt.textContent = `${v.nome} (CPF: ${v.cpf}) - ${v.loja}`;
                authOsSellerCpf.appendChild(opt);
            });
        }

        // 2. Carrega Famílias de Lentes e Antirreflexo para os Selects
        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const res = await fetch(`${cleanUrl}/rest/v1/${configTable}?select=*`, {
                    method: 'GET',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });
                if (res.ok) {
                    rewardsConfig = await res.json();
                    rewardsConfig.forEach(p => {
                        const localItem = adminPremiosConfig.find(lp => lp.nome === p.nome || lp.id === p.id);
                        if (localItem && localItem.permitido === false) {
                            p.permitido = false;
                        }
                    });
                }
            } catch (err) {
                console.error(err);
            }
        }
        if (rewardsConfig.length === 0) {
            rewardsConfig = adminPremiosConfig;
        }

        // Inicializa filtros de liberação inline
        initAuthFiltersAndProducts();

        // 3. Carrega O.S. Autorizadas cadastradas
        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                const res = await fetch(`${cleanUrl}/rest/v1/${osAuthTable}?select=*&order=created_at.desc`, {
                    method: 'GET',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });
                if (res.ok) {
                    authorizedList = await res.json();
                }
            } catch (err) {
                console.error(err);
            }
        }
        if (authorizedList.length === 0) {
            authorizedList = JSON.parse(localStorage.getItem('personality_local_os_autorizadas')) || [];
        }

        globalAuthorizedList = authorizedList;
        globalApprovedVendedores = approvedVendedores;

        // Renderiza Tabela de O.S. Autorizadas
        currentAuthOsPage = 1;
        renderAuthOsTableWithFiltersAndPagination();
    }

    let editingAuthOsNumber = null;

    function renderAuthOsTable(items, sellersList) {
        if (!authOsTableBody) return;
        authOsTableBody.innerHTML = '';

        if (items.length === 0) {
            authOsTableBody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 20px 0;">Nenhuma O.S. autorizada no momento.</td></tr>`;
            return;
        }

        items.forEach(item => {
            // Acha o nome do vendedor correspondente ao CPF
            const vend = sellersList.find(v => v.cpf === item.cpf_vendedor) || { nome: 'Desconhecido', loja: item.loja || 'N/A' };

            // Calcula a pontuação total da Lente + AR
            const totalPts = getAuthOsTotalPoints(item);

            const isChecked = selectedAuthOsNumbers.has(item.os);

            // Linha Principal
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="text-align: center;">
                    <button type="button" class="btn-toggle-os-details" style="background: none; border: none; color: var(--gold-light); font-size: 15px; cursor: pointer; padding: 3px;" title="Ver detalhes">+</button>
                </td>
                <td style="text-align: center;">
                    <label style="display: inline-flex; align-items: center; gap: 6px; cursor: pointer; margin: 0; font-size: 12px;">
                        <input type="checkbox" class="chk-auth-os" data-os="${escapeHtml(item.os)}" ${isChecked ? 'checked' : ''} style="cursor: pointer;" />
                        <code style="font-weight: 700; color: var(--gold-light); font-size: 12px;">${escapeHtml(item.os)}</code>
                    </label>
                </td>
                <td style="text-align: left;"><strong>${escapeHtml(vend.nome)}</strong></td>
                <td style="text-align: center;"><strong style="color: var(--gold-light); font-size: 12px;">${totalPts} Ptos</strong></td>
                <td style="font-size: 11px;">
                    <div><span class="badge" style="background: rgba(197, 168, 92, 0.15); color: var(--gold-light); font-size: 9.5px; padding: 1px 4px; border-radius: 3px; font-weight: 600;">Lente</span> ${escapeHtml(item.lente_familia)}</div>
                    <div style="margin-top: 3px;"><span class="badge" style="background: rgba(147, 197, 253, 0.15); color: #93c5fd; font-size: 9.5px; padding: 1px 4px; border-radius: 3px; font-weight: 600;">AR</span> ${escapeHtml(item.ar_familia)}</div>
                </td>
                <td style="text-align: center;">
                    ${item.utilizada ? '<span class="badge badge-success" style="background:#10b981; color:#fff; padding: 3px 6px; border-radius: 4px; font-size:10.5px; font-weight: 600;">Resgatada ✅</span>' : '<span class="badge badge-warning" style="background:#f59e0b; color:#000; padding: 3px 6px; border-radius: 4px; font-size:10.5px; font-weight: 600;">Pendente ⏳</span>'}
                </td>
                <td style="text-align: center; white-space: nowrap;">
                    <div style="display: inline-flex; gap: 4px; align-items: center; justify-content: center;">
                        <button type="button" class="btn btn-xs btn-outline-gold btn-edit-auth-os" title="Editar O.S." style="padding: 4px 7px; font-size: 13px; line-height: 1; border-radius: 4px;">✏️</button>
                        <button type="button" class="btn btn-xs btn-danger btn-delete-auth-os" title="Excluir O.S." style="padding: 4px 7px; font-size: 13px; line-height: 1; border-color: rgba(255,85,85,0.3); color:#fca5a5; background:none; border-radius: 4px;">🗑️</button>
                    </div>
                </td>
            `;

            // Linha de Detalhes Adicionais (+)
            const trDetails = document.createElement('tr');
            trDetails.style.display = 'none';
            trDetails.innerHTML = `
                <td></td>
                <td colspan="6" style="background: rgba(0,0,0,0.25); padding: 12px 15px; border-radius: 6px;">
                    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; font-size: 11px;">
                        <div><strong style="color: var(--gold-light);">CPF Vendedor:</strong><br>${escapeHtml(item.cpf_vendedor)}</div>
                        <div><strong style="color: var(--gold-light);">Loja / Clínica:</strong><br>${escapeHtml(item.loja || vend.loja)}</div>
                        <div><strong style="color: var(--gold-light);">Paciente / Cliente:</strong><br>${escapeHtml(item.cliente_nome)}</div>
                        <div><strong style="color: var(--gold-light);">Data de Liberação:</strong><br>${item.created_at ? new Date(item.created_at).toLocaleString('pt-BR') : 'N/A'}</div>
                    </div>
                </td>
            `;

            // Vincular toggle de detalhes
            const btnToggle = tr.querySelector('.btn-toggle-os-details');
            if (btnToggle) {
                btnToggle.addEventListener('click', () => {
                    const isHidden = trDetails.style.display === 'none';
                    trDetails.style.display = isHidden ? 'table-row' : 'none';
                    btnToggle.textContent = isHidden ? '➖' : '➕';
                });
            }

            // Vincular Checkbox Individual
            const chk = tr.querySelector('.chk-auth-os');
            if (chk) {
                chk.addEventListener('change', () => {
                    if (chk.checked) {
                        selectedAuthOsNumbers.add(item.os);
                    } else {
                        selectedAuthOsNumbers.delete(item.os);
                    }
                    updateSelectAllAuthOsCheckbox();
                });
            }

            // Vincular Excluir
            const btnDel = tr.querySelector('.btn-delete-auth-os');
            if (btnDel) {
                btnDel.addEventListener('click', () => {
                    deleteAuthOs(item.os);
                });
            }

            // Vincular Editar
            const btnEdit = tr.querySelector('.btn-edit-auth-os');
            if (btnEdit) {
                btnEdit.addEventListener('click', () => {
                    startEditingAuthOs(item);
                });
            }

            authOsTableBody.appendChild(tr);
            authOsTableBody.appendChild(trDetails);
        });
    }

    function renderAuthOsTableWithFiltersAndPagination() {
        if (!authOsTableBody) return;
        
        // 1. Aplica filtros
        const osQuery = filterAuthOsNumber ? filterAuthOsNumber.value.trim().toLowerCase() : '';
        const storeQuery = filterAuthOsStore ? filterAuthOsStore.value.trim().toLowerCase() : '';
        const sellerQuery = filterAuthOsSeller ? filterAuthOsSeller.value.trim().toLowerCase() : '';
        
        const filtered = globalAuthorizedList.filter(item => {
            const vend = globalApprovedVendedores.find(v => v.cpf === item.cpf_vendedor) || { nome: 'Desconhecido', loja: item.loja || 'N/A' };
            const sellerName = vend.nome.toLowerCase();
            const storeName = (item.loja || vend.loja || '').toLowerCase();
            const osNumber = item.os.toLowerCase();
            
            const matchOs = osNumber.includes(osQuery);
            const matchStore = storeName.includes(storeQuery);
            const matchSeller = sellerName.includes(sellerQuery);
            
            return matchOs && matchStore && matchSeller;
        });

        // 2. Ordenação da lista de O.S. (v4.02)
        if (authOsSortField) {
            filtered.sort((a, b) => {
                if (authOsSortField === 'seller') {
                    const vendA = globalApprovedVendedores.find(v => v.cpf === a.cpf_vendedor) || { nome: '' };
                    const vendB = globalApprovedVendedores.find(v => v.cpf === b.cpf_vendedor) || { nome: '' };
                    const nameA = (vendA.nome || '').trim().toLowerCase();
                    const nameB = (vendB.nome || '').trim().toLowerCase();
                    const cmp = nameA.localeCompare(nameB, 'pt-BR');
                    return authOsSortDir === 'asc' ? cmp : -cmp;
                } else if (authOsSortField === 'points') {
                    const ptsA = getAuthOsTotalPoints(a);
                    const ptsB = getAuthOsTotalPoints(b);
                    return authOsSortDir === 'asc' ? (ptsA - ptsB) : (ptsB - ptsA);
                } else if (authOsSortField === 'status') {
                    // Pendente (false -> 0) primeiro no asc; Resgatada (true -> 1) depois
                    const stA = a.utilizada ? 1 : 0;
                    const stB = b.utilizada ? 1 : 0;
                    return authOsSortDir === 'asc' ? (stA - stB) : (stB - stA);
                }
                return 0;
            });
        }

        lastFilteredAuthOsList = filtered;
        updateAuthOsSortIcons();
        
        // 3. Calcula paginação (máximo 25 linhas)
        const totalItems = filtered.length;
        const totalPages = Math.max(1, Math.ceil(totalItems / limitAuthOsPerPage));
        
        if (currentAuthOsPage > totalPages) {
            currentAuthOsPage = totalPages;
        }
        
        const startIndex = (currentAuthOsPage - 1) * limitAuthOsPerPage;
        const endIndex = startIndex + limitAuthOsPerPage;
        const paginatedItems = filtered.slice(startIndex, endIndex);
        
        // 4. Atualiza info de paginação no HTML
        if (authOsPaginationInfo) {
            authOsPaginationInfo.textContent = `Página ${currentAuthOsPage} de ${totalPages} (Mostrando ${totalItems === 0 ? 0 : startIndex + 1} a ${Math.min(endIndex, totalItems)} de ${totalItems} O.S.)`;
        }
        
        if (btnPrevPageAuthOs) btnPrevPageAuthOs.disabled = currentAuthOsPage === 1;
        if (btnNextPageAuthOs) btnNextPageAuthOs.disabled = currentAuthOsPage === totalPages;
        
        // 5. Renderiza os itens paginados
        renderAuthOsTable(paginatedItems, globalApprovedVendedores);
        updateSelectAllAuthOsCheckbox();
    }

    function generateAuthOsPDF(items, title = 'Relatório de O.S. Liberadas') {
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            alert('Por favor, permita pop-ups para abrir a versão de impressão!');
            return;
        }

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <title>${title} - Personality Lenses</title>
                <style>
                    @page { size: A4 portrait; margin: 12mm 12mm 15mm 12mm; }
                    * { box-sizing: border-box; }
                    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 0; color: #1a1a1a; margin: 0; background: #fff; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #c5a85c; padding-bottom: 12px; margin-bottom: 20px; break-inside: avoid; page-break-inside: avoid; }
                    .header h1 { font-size: 20px; color: #c5a85c; margin: 0; text-transform: uppercase; font-weight: 800; }
                    .header span { font-size: 11px; color: #666; }
                    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                    thead { display: table-header-group; }
                    tbody { display: table-row-group; }
                    tr { break-inside: avoid !important; page-break-inside: avoid !important; }
                    th, td { border: 1px solid #ddd; padding: 8px 10px; text-align: left; font-size: 11px; }
                    th { background-color: #f5f5f7; color: #333; font-weight: bold; text-transform: uppercase; }
                    tr:nth-child(even) { background-color: #fafafa; }
                    .pts-column { font-weight: bold; color: #c5a85c; }
                    .footer { margin-top: 25px; font-size: 10px; color: #777; text-align: center; border-top: 1px solid #eee; padding-top: 12px; break-inside: avoid; page-break-inside: avoid; }
                    @media print {
                        body { padding: 0; }
                        .no-print { display: none; }
                        .header, .footer, tr { break-inside: avoid !important; page-break-inside: avoid !important; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <div>
                        <h1>${title}</h1>
                        <span>Personality Lenses - Controle de Comissões e Liberações</span>
                    </div>
                    <div>
                        <span>Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}</span>
                    </div>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>Data</th>
                            <th>O.S. / Pedido</th>
                            <th>Vendedor</th>
                            <th>Loja / Clínica</th>
                            <th>Paciente / Cliente</th>
                            <th>Composição (Lente + AR)</th>
                            <th>Pontos</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${items.map(item => {
                            const vend = globalApprovedVendedores.find(v => v.cpf === item.cpf_vendedor) || { nome: 'Desconhecido', loja: item.loja || 'N/A' };
                            const lProd = adminPremiosConfig.find(p => p.nome === item.lente_familia) || { pontos: 0 };
                            const arProd = adminPremiosConfig.find(p => p.nome === item.ar_familia) || { pontos: 0 };
                            const totalPts = (Number(lProd.pontos) || 0) + (Number(arProd.pontos) || 0);
                            const formattedDate = item.created_at ? new Date(item.created_at).toLocaleDateString('pt-BR') : 'N/A';
                            return `
                                <tr>
                                    <td>${escapeHtml(formattedDate)}</td>
                                    <td><strong>${escapeHtml(item.os)}</strong></td>
                                    <td>${escapeHtml(vend.nome)} (CPF: ${escapeHtml(item.cpf_vendedor)})</td>
                                    <td>${escapeHtml(item.loja || vend.loja)}</td>
                                    <td>${escapeHtml(item.cliente_nome)}</td>
                                    <td>Lente: ${escapeHtml(item.lente_familia)}<br>AR: ${escapeHtml(item.ar_familia)}</td>
                                    <td class="pts-column">${totalPts} Pts</td>
                                    <td>${item.utilizada ? 'Resgatada ✅' : 'Pendente ⏳'}</td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
                <div class="footer">
                    Documento de prestação de contas de comissão da campanha de prêmios. Gerado eletronicamente por Personality Lenses.
                </div>
                <script>
                    window.onload = function() {
                        window.print();
                        setTimeout(() => { window.close(); }, 500);
                    }
                </script>
            </body>
            </html>
        `;
        printWindow.document.write(html);
        printWindow.document.close();
    }

    function startEditingAuthOs(item) {
        editingAuthOsNumber = item.os;
        
        if (authOsNumber) {
            authOsNumber.value = item.os;
            authOsNumber.readOnly = true;
            authOsNumber.style.opacity = '0.6';
        }
        if (authOsSellerCpf) {
            authOsSellerCpf.value = item.cpf_vendedor;
        }
        if (authOsClientName) {
            authOsClientName.value = item.cliente_nome;
        }

        // Recupera os filtros associados à Lente
        const lProd = adminPremiosConfig.find(p => p.nome === item.lente_familia);
        if (lProd) {
            if (authFilterFamily) authFilterFamily.value = lProd.familia || '';
            if (authFilterType) authFilterType.value = lProd.tipo || '';
            if (authFilterIR) authFilterIR.value = lProd.ir || '';
        }
        
        // Atualiza os selects com base no filtro
        filterAuthProducts();
        
        // Seleciona a lente e tratamento nos selects dinâmicos
        if (authOsLens) authOsLens.value = item.lente_familia;
        if (authOsAr) authOsAr.value = item.ar_familia;
        
        updateAuthOsSummary();

        // Altera o texto do botão de submissão
        const submitBtn = authOsForm ? authOsForm.querySelector('button[type="submit"]') : null;
        if (submitBtn) {
            submitBtn.innerHTML = 'Salvar O.S. 💾';
            submitBtn.style.background = '#10b981';
            submitBtn.style.color = '#fff';
            submitBtn.className = 'btn btn-success btn-sm';
        }

        if (authOsForm) {
            authOsForm.scrollIntoView({ behavior: 'smooth' });
        }
    }

    async function deleteAuthOs(osNumber) {
        if (!confirm(`Deseja realmente cancelar a liberação da O.S. "${osNumber}"?`)) return;

        const url = getSupabaseUrl();
        const key = getSupabaseKey();
        const osAuthTable = localStorage.getItem('personality_sb_os_autorizadas_table') || 'os_autorizadas_personality';

        if (url && key) {
            try {
                const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                await fetch(`${cleanUrl}/rest/v1/${osAuthTable}?os=eq.${encodeURIComponent(osNumber)}`, {
                    method: 'DELETE',
                    headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                });
            } catch (err) {
                console.error(err);
            }
        }

        let local = JSON.parse(localStorage.getItem('personality_local_os_autorizadas')) || [];
        local = local.filter(item => item.os !== osNumber);
        localStorage.setItem('personality_local_os_autorizadas', JSON.stringify(local));

        alert('Liberação cancelada!');
        loadPremiosAutorizarSection();
    }

    // Submit do formulário de liberação de O.S. (suporta Edição)
    if (authOsForm) {
        authOsForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const osVal = authOsNumber.value.trim();
            const cpfVal = authOsSellerCpf.value;
            const clientVal = authOsClientName.value.trim();
            const lensVal = authOsLens.value;
            const arVal = authOsAr.value;

            if (!osVal || !cpfVal || !clientVal || !lensVal || !arVal) {
                alert('Preencha todos os campos!');
                return;
            }

            // Busca a loja do vendedor correspondente ao CPF
            let storeVal = 'Desconhecida';
            const url = getSupabaseUrl();
            const key = getSupabaseKey();
            const vendTable = localStorage.getItem('personality_sb_vendedores_table') || 'vendedores_personality';
            const osAuthTable = localStorage.getItem('personality_sb_os_autorizadas_table') || 'os_autorizadas_personality';

            let approvedVendedores = [];
            if (url && key) {
                try {
                    const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                    const res = await fetch(`${cleanUrl}/rest/v1/${vendTable}?cpf=eq.${encodeURIComponent(cpfVal)}`, {
                        method: 'GET',
                        headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                    });
                    if (res.ok) {
                        approvedVendedores = await res.json();
                    }
                } catch (err) {
                    console.error(err);
                }
            }
            if (approvedVendedores.length === 0) {
                const local = JSON.parse(localStorage.getItem('personality_local_vendedores')) || [];
                approvedVendedores = local.filter(v => v.cpf === cpfVal);
            }
            if (approvedVendedores.length > 0) {
                storeVal = approvedVendedores[0].loja;
            }

            const isEditMode = editingAuthOsNumber !== null;

            if (isEditMode) {
                // Modo EDIÇÃO
                if (url && key) {
                    try {
                        const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                        const res = await fetch(`${cleanUrl}/rest/v1/${osAuthTable}?os=eq.${encodeURIComponent(editingAuthOsNumber)}`, {
                            method: 'PATCH',
                            headers: {
                                'apikey': key,
                                'Authorization': `Bearer ${key}`,
                                'Content-Type': 'application/json',
                                'Prefer': 'return=minimal'
                            },
                            body: JSON.stringify({
                                cpf_vendedor: cpfVal,
                                loja: storeVal,
                                cliente_nome: clientVal,
                                lente_familia: lensVal,
                                ar_familia: arVal
                            })
                        });
                        if (!res.ok) {
                            throw new Error('Falha ao atualizar no Supabase.');
                        }
                    } catch (err) {
                        console.error(err);
                        updateAuthOsLocally(editingAuthOsNumber, {
                            cpf_vendedor: cpfVal,
                            loja: storeVal,
                            cliente_nome: clientVal,
                            lente_familia: lensVal,
                            ar_familia: arVal
                        });
                    }
                } else {
                    updateAuthOsLocally(editingAuthOsNumber, {
                        cpf_vendedor: cpfVal,
                        loja: storeVal,
                        cliente_nome: clientVal,
                        lente_familia: lensVal,
                        ar_familia: arVal
                    });
                }
                
                alert(`O.S. ${editingAuthOsNumber} atualizada com sucesso!`);
            } else {
                // Modo CRIAÇÃO
                const newAuth = {
                    os: osVal,
                    cpf_vendedor: cpfVal,
                    loja: storeVal,
                    cliente_nome: clientVal,
                    lente_familia: lensVal,
                    ar_familia: arVal,
                    utilizada: false,
                    created_at: new Date().toISOString()
                };

                if (url && key) {
                    try {
                        const cleanUrl = url.replace(/\/$/, "").replace(/\/rest\/v1$/, "");
                        const checkRes = await fetch(`${cleanUrl}/rest/v1/${osAuthTable}?os=eq.${encodeURIComponent(osVal)}`, {
                            method: 'GET',
                            headers: { 'apikey': key, 'Authorization': `Bearer ${key}` }
                        });
                        if (checkRes.ok) {
                            const existing = await checkRes.json();
                            if (existing && existing.length > 0) {
                                alert('Erro: Esta O.S. já foi liberada no sistema anteriormente!');
                                return;
                            }
                        }

                        const res = await fetch(`${cleanUrl}/rest/v1/${osAuthTable}`, {
                            method: 'POST',
                            headers: {
                                'apikey': key,
                                'Authorization': `Bearer ${key}`,
                                'Content-Type': 'application/json',
                                'Prefer': 'return=minimal'
                            },
                            body: JSON.stringify(newAuth)
                        });
                        if (!res.ok) {
                            throw new Error('Falha ao registrar no Supabase.');
                        }
                    } catch (err) {
                        console.error(err);
                        saveAuthOsLocally(newAuth);
                    }
                } else {
                    const local = JSON.parse(localStorage.getItem('personality_local_os_autorizadas')) || [];
                    if (local.find(item => item.os === osVal)) {
                        alert('Erro: Esta O.S. já foi liberada no sistema anteriormente!');
                        return;
                    }
                    saveAuthOsLocally(newAuth);
                }
                
                alert(`O.S. ${osVal} liberada com sucesso para o vendedor!`);
            }

            // Reseta estado de edição
            editingAuthOsNumber = null;
            if (authOsNumber) {
                authOsNumber.readOnly = false;
                authOsNumber.style.opacity = '1';
            }
            const submitBtn = authOsForm.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.innerHTML = 'Liberar O.S. 🚀';
                submitBtn.style.background = '';
                submitBtn.style.color = '';
                submitBtn.className = 'btn btn-gold btn-sm';
            }

            authOsForm.reset();
            loadPremiosAutorizarSection();
        });
    }

    function updateAuthOsLocally(osNum, data) {
        let local = JSON.parse(localStorage.getItem('personality_local_os_autorizadas')) || [];
        local = local.map(item => item.os === osNum ? { ...item, ...data } : item);
        localStorage.setItem('personality_local_os_autorizadas', JSON.stringify(local));
    }

    function saveAuthOsLocally(data) {
        const local = JSON.parse(localStorage.getItem('personality_local_os_autorizadas')) || [];
        const localData = {
            id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15),
            ...data
        };
        local.push(localData);
        localStorage.setItem('personality_local_os_autorizadas', JSON.stringify(local));
    }

    // Lógica de Filtragem e Soma da Liberação de O.S. (v3.83)
    function initAuthFiltersAndProducts() {
        const sourceList = (rewardsConfig.length > 0 ? rewardsConfig : adminPremiosConfig).filter(p => p.permitido !== false);
        
        // Filtra apenas as lentes para popular os filtros da lente
        const lensItems = sourceList.filter(p => p.categoria === 'lente');

        // Extrai famílias, tipos, tecnologias e IR únicos apenas das Lentes
        const families = [...new Set(lensItems.map(p => p.familia || ''))].filter(Boolean).sort();
        const types = [...new Set(lensItems.map(p => p.tipo || ''))].filter(Boolean).sort();
        const techs = [...new Set(lensItems.map(p => p.tecnologia || ''))].filter(Boolean).sort();
        const irs = [...new Set(lensItems.map(p => p.ir || ''))].filter(Boolean).sort();

        if (authFilterFamily) {
            const currentVal = authFilterFamily.value;
            authFilterFamily.innerHTML = '<option value="">Todas</option>';
            families.forEach(f => {
                const opt = document.createElement('option');
                opt.value = f;
                opt.textContent = f;
                authFilterFamily.appendChild(opt);
            });
            if (families.includes(currentVal)) authFilterFamily.value = currentVal;
        }

        if (authFilterType) {
            const currentVal = authFilterType.value;
            authFilterType.innerHTML = '<option value="">Todos (Exceto Tratamento)</option>';
            types.forEach(t => {
                const opt = document.createElement('option');
                opt.value = t;
                opt.textContent = t;
                authFilterType.appendChild(opt);
            });
            if (types.includes(currentVal)) authFilterType.value = currentVal;
        }

        if (authFilterTech) {
            const currentVal = authFilterTech.value;
            authFilterTech.innerHTML = '<option value="">Todas</option>';
            techs.forEach(t => {
                const opt = document.createElement('option');
                opt.value = t;
                opt.textContent = t;
                authFilterTech.appendChild(opt);
            });
            if (techs.includes(currentVal)) authFilterTech.value = currentVal;
        }

        if (authFilterIR) {
            const currentVal = authFilterIR.value;
            authFilterIR.innerHTML = '<option value="">Todos</option>';
            irs.forEach(ir => {
                const opt = document.createElement('option');
                opt.value = ir;
                opt.textContent = ir;
                authFilterIR.appendChild(opt);
            });
            if (irs.includes(currentVal)) authFilterIR.value = currentVal;
        }

        filterAuthProducts();
    }

    function filterAuthProducts() {
        const sourceList = (rewardsConfig.length > 0 ? rewardsConfig : adminPremiosConfig).filter(p => p.permitido !== false);

        const fam = authFilterFamily ? authFilterFamily.value : '';
        const typ = authFilterType ? authFilterType.value : '';
        const tec = authFilterTech ? authFilterTech.value : '';
        const ir = authFilterIR ? authFilterIR.value : '';

        // Filtra apenas lentes com base nos filtros da lente
        const filteredLenses = sourceList.filter(p => {
            if (p.categoria !== 'lente') return false;
            if (fam && p.familia !== fam) return false;
            if (typ && p.tipo !== typ) return false;
            if (tec && p.tecnologia !== tec) return false;
            if (ir && p.ir !== ir) return false;
            return true;
        });

        // Popula Lentes
        if (authOsLens) {
            const currentLensVal = authOsLens.value;
            authOsLens.innerHTML = '<option value="">Selecione a lente...</option>';
            filteredLenses.forEach(p => {
                const opt = document.createElement('option');
                opt.value = p.nome;
                opt.textContent = `${p.nome} (${p.pontos} Pts)`;
                opt.setAttribute('data-pts', p.pontos);
                authOsLens.appendChild(opt);
            });
            // Restaura valor se ainda existir nos filtrados, caso contrário seleciona vazio
            const foundLens = [...authOsLens.options].some(o => o.value === currentLensVal);
            if (foundLens && currentLensVal) {
                authOsLens.value = currentLensVal;
            } else {
                authOsLens.value = '';
            }
        }

        // Popula Tratamentos (Sempre mostra todos os tratamentos cadastrados)
        if (authOsAr) {
            const currentArVal = authOsAr.value;
            authOsAr.innerHTML = '<option value="">Selecione o antirreflexo...</option>';
            sourceList.filter(p => p.categoria === 'antirreflexo').forEach(p => {
                const opt = document.createElement('option');
                opt.value = p.nome;
                opt.textContent = `${p.nome} (${p.pontos} Pts)`;
                opt.setAttribute('data-pts', p.pontos);
                authOsAr.appendChild(opt);
            });
            // Restaura valor se ainda existir nos filtrados, caso contrário seleciona vazio
            const foundAr = [...authOsAr.options].some(o => o.value === currentArVal);
            if (foundAr && currentArVal) {
                authOsAr.value = currentArVal;
            } else {
                authOsAr.value = '';
            }
        }

        updateAuthOsSummary();
    }

    function updateAuthOsSummary() {
        const summaryText = document.getElementById('authOsSummaryText');
        if (!summaryText) return;
        
        let lensPts = 0;
        let arPts = 0;
        
        if (authOsLens && authOsLens.selectedIndex > 0) {
            const selectedOpt = authOsLens.options[authOsLens.selectedIndex];
            lensPts = parseInt(selectedOpt.getAttribute('data-pts')) || 0;
        }
        
        if (authOsAr && authOsAr.selectedIndex > 0) {
            const selectedOpt = authOsAr.options[authOsAr.selectedIndex];
            arPts = parseInt(selectedOpt.getAttribute('data-pts')) || 0;
        }
        
        const totalPts = lensPts + arPts;
        const totalCash = totalPts * valorPontoConfig;
        
        if (totalPts === 0) {
            summaryText.innerHTML = `Nenhum produto selecionado`;
            return;
        }
        
        let details = [];
        if (lensPts > 0) details.push(`Lente (${lensPts} Pts)`);
        if (arPts > 0) details.push(`Antirreflexo (${arPts} Pts)`);
        
        summaryText.innerHTML = `${details.join(' + ')} = <span style="color:#10b981; font-weight:800;">${totalPts} Pts (R$ ${totalCash.toFixed(2)})</span>`;
    }

    // Vincula listeners para alteração nos filtros inline
    if (authFilterFamily) authFilterFamily.addEventListener('change', filterAuthProducts);
    if (authFilterType) authFilterType.addEventListener('change', filterAuthProducts);
    if (authFilterTech) authFilterTech.addEventListener('change', filterAuthProducts);
    if (authFilterIR) authFilterIR.addEventListener('change', filterAuthProducts);

    // Vincula listeners para alteração nos dropdowns de produtos para o somador automático
    if (authOsLens) authOsLens.addEventListener('change', updateAuthOsSummary);
    if (authOsAr) authOsAr.addEventListener('change', updateAuthOsSummary);

    // Ajusta o reset do form para resetar também os filtros inline, a soma e o estado de edição
    if (authOsForm) {
        authOsForm.addEventListener('reset', () => {
            editingAuthOsNumber = null;
            if (authOsNumber) {
                authOsNumber.readOnly = false;
                authOsNumber.style.opacity = '1';
            }
            const submitBtn = authOsForm.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.innerHTML = 'Liberar O.S. 🚀';
                submitBtn.style.background = '';
                submitBtn.style.color = '';
                submitBtn.className = 'btn btn-gold btn-sm';
            }
            setTimeout(() => {
                if (authFilterFamily) authFilterFamily.value = '';
                if (authFilterType) authFilterType.value = '';
                if (authFilterTech) authFilterTech.value = '';
                if (authFilterIR) authFilterIR.value = '';
                filterAuthProducts();
            }, 0);
        });
    }
});
