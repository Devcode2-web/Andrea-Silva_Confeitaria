// Este evento garante que o script só será executado depois que toda a página HTML for carregada.
document.addEventListener('DOMContentLoaded', () => {
    // =================================================================================
    // SELEÇÃO DE ELEMENTOS DO HTML
    // Aqui, o JavaScript "captura" os elementos do HTML para poder manipulá-los.
    // =================================================================================
    const productsContainer = document.getElementById('products-container'); // Só existe na index.html
    const galleryContainer = document.getElementById('gallery-container'); // Só existe na index.html
    const profilePic = document.getElementById('profile-pic'); // Existe em todas as páginas
    const searchInput = document.getElementById('searchInput'); // Campo de busca
    const noResultsMessage = document.getElementById('no-results'); // Mensagem de "nenhum resultado"
    const cartCountElement = document.getElementById('cart-count');
    const mainCartBtn = document.getElementById('cart-btn');

    // Elementos do Modal
    const productModal = document.getElementById('product-modal');
    const modalContent = document.getElementById('modal-content');
    const closeModalBtn = document.getElementById('close-modal-btn');

    // Elementos do Modal do Carrinho
    const cartModal = document.getElementById('cart-modal');
    const closeCartBtn = document.getElementById('close-cart-btn');
    
    // Elementos do Modal de Personalização
    const personalizationModal = document.getElementById('personalization-modal');
    const closePersonalizationBtn = document.getElementById('close-personalization-btn');
    const confirmPersonalizationBtn = document.getElementById('confirm-personalization-btn');

    // Elementos do Modal da História
    const storyModal = document.getElementById('story-modal');
    const openStoryBtn = document.getElementById('open-story-btn');
    const closeStoryBtn = document.getElementById('close-story-btn');

    // Elementos do Modal da Galeria de Imagens
    const galleryImageModal = document.getElementById('gallery-image-modal');
    const galleryModalImage = document.getElementById('gallery-modal-image');
    const closeGalleryImageBtn = document.getElementById('close-gallery-image-btn');


    // =================================================================================
    // VARIÁVEIS GLOBAIS
    // Variáveis que armazenam os dados principais enquanto o site está aberto.
    // =================================================================================
    let allProducts = []; // Guarda todos os produtos
    let currentCategory = 'Kits Festa'; // Guarda a categoria atualmente selecionada
    let cart = []; // Guarda os itens do carrinho
    let dataOptions = {}; // Guarda as opções de doces/salgados
    let currentKitToPersonalize = null; // Guarda o kit sendo personalizado
    let cakeBuilderData = {}; // Guarda os dados do bolo personalizado
    
    // =================================================================================
    // FUNÇÃO PRINCIPAL DE CARREGAMENTO
    // Esta função é responsável por buscar os dados do arquivo `Dados.json` e iniciar a página.
    // =================================================================================
    async function loadData() {
        try {
            // Busca o arquivo Dados.json
            const response = await fetch('dados.json');
            if (!response.ok) throw new Error('Erro ao carregar data.json');
            const data = await response.json();
            allProducts = data.produtos; // Armazena todos os produtos na variável
            dataOptions.docinhos = data.opcoes_docinhos;
            dataOptions.salgados = data.opcoes_salgados;
            dataOptions.galeria_fotos = data.galeria_fotos; // Armazena os dados da galeria
            cakeBuilderData = data.bolo_personalizado;

            // Carrega a foto de perfil no cabeçalho
            if (profilePic && data.perfil) {
                profilePic.src = data.perfil.imagem_url;
                profilePic.alt = data.perfil.alt_text;
            }
            
            // Renderiza os componentes da página principal
            if (productsContainer) {
                // Exibe a categoria "Kits Festa" por padrão ao carregar a página
                const kitsButton = document.getElementById('tab-kits');
                window.filterProducts('Kits Festa', kitsButton);
            }

        } catch (error) {
            console.error('Falha ao carregar dados:', error);
            if (productsContainer) {
                productsContainer.innerHTML = '<p class="text-red-500 text-center">Erro ao carregar produtos.</p>';
            }
        }
    }

    // =================================================================================
    // RENDERIZAÇÃO DOS PRODUTOS (MONTAGEM DOS CARDS)
    // Esta função cria o HTML de cada card de produto e o insere na página.
    // Para alterar o layout do card, edite o HTML dentro do `card.innerHTML`.
    // =================================================================================
    function renderProducts(produtos) {
        if (!produtos) return;
        productsContainer.innerHTML = ''; // Limpa o container antes de adicionar novos produtos

        // Mostra ou esconde a mensagem de "nenhum resultado"
        if (produtos.length === 0) {
            noResultsMessage.classList.remove('hidden');
            productsContainer.classList.add('hidden');
        } else {
            noResultsMessage.classList.add('hidden');
            productsContainer.classList.remove('hidden');
        }

        // Para cada produto na lista, um novo card é criado
        produtos.forEach(produto => {
            const card = document.createElement('div');
            card.className = 'bg-white rounded-xl shadow-lg p-5 card-hover flex flex-col justify-between border border-gray-100';

            let personalizationHtml = '';
            // =================================================================================
            // RENDERIZAÇÃO DOS PRODUTOS "KITS FESTA"
            // O código abaixo adiciona as opções de personalização (massa, recheio, tamanho)
            // APENAS para os produtos da categoria "Kits Festa".
            // =================================================================================
            if (produto.categoria === 'Kits Festa') {
                const massasOptions = cakeBuilderData.massas.map(m => `<option value="${m}">${m}</option>`).join('');
                const recheiosOptions = cakeBuilderData.recheios.map(r => `<option value="${r}">${r}</option>`).join('');

                // Adiciona seletor de tamanho APENAS para o bolo individual
                let tamanhoOptionsHtml = '';
                if (produto.id === 'bolo-individual') {
                    const tamanhosOptions = cakeBuilderData.tamanhos.map(t => `<option value="${t.tamanho}" data-price="${t.preco}">${t.tamanho}</option>`).join('');
                    tamanhoOptionsHtml = `
                        <div>
                            <label class="font-semibold text-gray-600">Tamanho do Bolo:</label>
                            <select class="w-full mt-1 p-1 border border-gray-200 rounded-md text-xs kit-tamanho">
                                ${tamanhosOptions}
                            </select>
                        </div>
                    `;
                }
                personalizationHtml = `
                    <div class="mt-4 space-y-2 text-sm">
                        <div>
                            <label class="font-semibold text-gray-600">Massa do Bolo:</label>
                            <select class="w-full mt-1 p-1 border border-gray-200 rounded-md text-xs kit-massa">
                                ${massasOptions}
                            </select>
                        </div>
                        <div>
                            <label class="font-semibold text-gray-600">Recheio do Bolo:</label>
                            <select class="w-full mt-1 p-1 border border-gray-200 rounded-md text-xs kit-recheio">
                                ${recheiosOptions}
                            </select>
                        </div>
                        ${tamanhoOptionsHtml}
                    </div>
                `;
            }

            // Adiciona a nota sobre o topo do bolo, se o kit incluir um.
            // <!-- Todos os kits incluem topo simples de bolo. O cliente deve enviar a foto do modelo desejado pelo WhatsApp -->
            let topoInfoHtml = '';
            if (produto.detalhes && produto.detalhes.topo > 0) {
                topoInfoHtml = `<p class="text-xs text-gray-500 mt-2 text-center">📌 Inclui topo simples. Envie a foto do modelo pelo WhatsApp.</p>`;
            }
            
            // ===== HTML DO CARD DO PRODUTO =====
            // O código abaixo monta a estrutura visual de cada produto.
            // Você pode alterar a ordem dos elementos, textos e classes do Tailwind CSS aqui.
            // As variáveis como `${produto.nome}` são preenchidas com os dados do Dados.json.
            card.innerHTML = `
                <div class="text-center">
                    <img src="${produto.imagem_url}" alt="${produto.nome}" class="w-full h-32 object-cover rounded-lg mb-4">
                    <h3 class="text-xl font-bold text-gray-800 mb-2">${produto.nome}</h3>
                    <p class="text-gray-600 mb-3 text-sm">${produto.descricao}</p>
                </div>
                <div data-product-id="${produto.id}" data-product-name="${produto.nome}" class="mt-auto">
                    ${personalizationHtml}
                    ${topoInfoHtml}
                    <p class="text-2xl font-bold text-pink-600 mb-4 text-center price-display">R$ ${produto.preco.toFixed(2).replace('.', ',')}</p>
                    <button class="w-full bg-pink-500 text-white py-2 rounded-lg font-semibold hover:bg-pink-600 transition-colors btn-add-to-cart">Adicionar ao carrinho</button>
                </div>
            `;
            productsContainer.appendChild(card);
        });
        addEventListeners();
    }

    // =================================================================================
    // RENDERIZAÇÃO DA GALERIA
    // Cria as imagens na aba "Galeria".
    // =================================================================================
    function renderGallery(fotos) {
        if (!fotos) return;
        galleryContainer.innerHTML = ''; // Limpa a galeria antes de renderizar
        fotos.forEach(foto => {
            // ===== VERIFICAÇÃO DE SEGURANÇA =====
            // O código abaixo garante que apenas itens com um caminho de imagem (URL) válido sejam renderizados.
            // Isso evita que itens vazios ou comentários quebrem o layout da galeria.
            if (foto && foto.url && foto.url.trim() !== "") {
                // Cria um container (div) para a bolha da galeria
                const bubbleContainer = document.createElement('div');
                bubbleContainer.className = "gallery-bubble"; // Aplica o estilo de "bolha" definido no style.css

                // Adiciona o evento de clique para abrir a imagem no modal
                bubbleContainer.addEventListener('click', () => {
                    galleryModalImage.src = foto.url; // Define a imagem a ser exibida
                    galleryImageModal.classList.remove('hidden'); // Mostra o modal
                    setTimeout(() => galleryImageModal.classList.add('opacity-100'), 10); // Efeito de fade-in
                });

                // Cria o elemento da imagem
                const imgElement = document.createElement('img');
                imgElement.src = foto.url;
                imgElement.alt = "Foto da Galeria"; // Texto alternativo para a imagem

                // Adiciona um tratamento de erro para cada imagem
                // Se a imagem não carregar, a "bolha" inteira é removida para não deixar um espaço vazio.
                imgElement.onerror = () => {
                    bubbleContainer.remove();
                };
                
                bubbleContainer.appendChild(imgElement); // Coloca a imagem dentro da bolha
                galleryContainer.appendChild(bubbleContainer); // Adiciona a bolha completa à galeria
            }
        });
    }

    // =================================================================================
    // FILTRO DE PRODUTOS (ABAS DE CATEGORIA)
    // Esta função é chamada quando o usuário clica nas abas (Kits Festa, Natal, etc.).
    // Ela não pode ser removida.
    // =================================================================================
    window.filterProducts = function(categoria, clickedButton) {
        // Limpa o campo de busca ao trocar de categoria para reverter para a visão de categoria
        if (searchInput.value) {
            searchInput.value = '';
        }
        currentCategory = categoria; // Atualiza a categoria atual
        const productsTitle = document.querySelector('h2[aria-label="Nossos Produtos"]');
        const galleryTitle = document.querySelector('h2[aria-label="Galeria de Fotos"]');

        // =================================================================================
        // RENDERIZAÇÃO DA SEÇÃO "GALERIA"
        // O código abaixo trata a exibição da galeria de fotos quando a aba correspondente é clicada.
        // =================================================================================
        // Esconde a seção de produtos e mostra a galeria se a categoria for "Galeria"
        if (categoria === 'Galeria') {
            if (productsContainer) productsContainer.style.display = 'none';
            if (productsTitle) productsTitle.style.display = 'none';
            if (galleryContainer) galleryContainer.style.display = 'flex'; // 'flex' para manter o layout
            if (galleryTitle) galleryTitle.style.display = 'block';
            // Renderiza a galeria apenas quando a aba é clicada
            if (searchInput) searchInput.parentElement.classList.add('hidden'); // Esconde a busca
            renderGallery(dataOptions.galeria_fotos);
        // =================================================================================
        // RENDERIZAÇÃO DAS SEÇÕES DE PRODUTOS (KITS, NATAL, JUNINO)
        // O código abaixo trata a exibição dos produtos. A função `applyFilters`
        // é chamada para mostrar apenas os produtos da categoria selecionada.
        // =================================================================================
        } else {
            if (productsContainer) productsContainer.style.display = 'grid'; // 'grid' para manter o layout
            if (productsTitle) productsTitle.style.display = 'block';
            if (galleryContainer) galleryContainer.style.display = 'none';
            if (galleryTitle) galleryTitle.style.display = 'none';
            if (searchInput) searchInput.parentElement.classList.remove('hidden'); // Mostra a busca
            applyFilters(); // Aplica os filtros (categoria e busca)
        }

        // Atualiza o estilo dos botões de aba (tabs)
        updateActiveTab(clickedButton);
    }

    // Função para atualizar o estilo da aba ativa
    function updateActiveTab(activeButton) {
        // Remove a classe ativa de todos os botões
        const tabButtons = document.querySelectorAll('.tab-btn');
        tabButtons.forEach(button => {
            button.classList.remove('text-pink-500', 'border-pink-500');
            button.classList.add('text-gray-600', 'border-transparent');
        });
        
        // Adiciona a classe ativa apenas ao botão clicado
        if (activeButton) {
            activeButton.classList.add('text-pink-500', 'border-pink-500');
        }
    }

    // =================================================================================
    // LÓGICA DA BUSCA
    // Esta função é chamada sempre que o usuário digita no campo de busca.
    // Ela combina o filtro de categoria com o termo pesquisado.
    // =================================================================================
    function applyFilters() {
        const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
        let productsToShow = [];

        if (searchTerm) {
            // Se houver um termo de busca, filtra TODOS os produtos e desativa a aba ativa
            productsToShow = allProducts.filter(produto => 
                produto.nome.toLowerCase().includes(searchTerm) // A busca é feita no "nome" do produto.
            );
            updateActiveTab(null); // Remove o destaque de qualquer aba
        } else {
            // Se a busca estiver vazia, filtra pela categoria atual
            productsToShow = allProducts.filter(produto => produto.categoria === currentCategory);
        }

        renderProducts(productsToShow);
    }

    // =================================================================================
    // ADICIONA EVENTOS AOS BOTÕES
    // Esta função garante que os botões "Adicionar ao carrinho" de cada produto funcionem.
    // É chamada sempre que os produtos são renderizados.
    // =================================================================================
    function addEventListeners() {
        const addToCartButtons = document.querySelectorAll('.btn-add-to-cart');
        addToCartButtons.forEach(button => {
            button.addEventListener('click', (event) => {
                const productInfo = event.currentTarget.parentElement;
                const productId = productInfo.getAttribute('data-product-id');
                const product = allProducts.find(p => p.id === productId);
                // Se for um Kit Festa, abre o modal de personalização
                if (product && product.categoria === 'Kits Festa') {
                    openPersonalizationModal(product);
                } else {
                    // Senão, adiciona direto ao carrinho
                    addToCart(product);
                }
            });
        });
    }

    // =================================================================================
    // LÓGICA DO CARRINHO (ADICIONAR ITEM)
    // Função chamada para adicionar um produto ao carrinho.
    // É aqui que a personalização do bolo é capturada antes de adicionar.
    // =================================================================================
    function addToCart(productToAdd) {
        if (productToAdd) {
            let finalProduct = { ...productToAdd, cartId: Date.now() }; // ID único para cada item no carrinho
            
            // Se for o bolo individual, ajusta o preço e o tamanho
            if (finalProduct.id === 'bolo-individual') {
                const cardElement = document.querySelector(`div[data-product-id="${finalProduct.id}"]`).closest('.card-hover');
                const tamanhoSelect = cardElement.querySelector('.kit-tamanho');
                finalProduct.detalhes.bolo = tamanhoSelect.value;
                finalProduct.preco = parseFloat(tamanhoSelect.options[tamanhoSelect.selectedIndex].dataset.price);
            }

            // Se for um kit com personalização de doces/salgados
            if (finalProduct.descricao_personalizada) {
                 // A lógica que já existia para doces/salgados continua aqui
            }
            
            cart.push(finalProduct);
            updateCartCount();
            // ===== ALERTA DE PRODUTO ADICIONADO =====
            alert(`"${productToAdd.nome}" foi adicionado ao carrinho!`); // Você pode alterar ou remover este alerta.
        }
    }

    // Adiciona listener para atualizar o preço do bolo individual
    document.addEventListener('change', (event) => {
        if (event.target.classList.contains('kit-tamanho')) {
            const price = parseFloat(event.target.options[event.target.selectedIndex].dataset.price);
            const card = event.target.closest('.card-hover');
            card.querySelector('.price-display').textContent = `R$ ${price.toFixed(2).replace('.', ',')}`;
        }
    });

    // Atualiza o número que aparece no ícone do carrinho
    function updateCartCount() {
        cartCountElement.textContent = cart.length;
    }

    // =================================================================================
    // RENDERIZAÇÃO DO CARRINHO (MODAL)
    // Monta a lista de itens dentro do modal do carrinho.
    // Para alterar como um item aparece no carrinho, edite o HTML em `itemElement.innerHTML`.
    // =================================================================================
    function renderCart() {
        const cartItemsContainer = document.getElementById('cart-items-container');
        const cartTotalElement = document.getElementById('cart-total');
        cartItemsContainer.innerHTML = ''; // Limpa o container

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="text-gray-500 text-center">Seu carrinho está vazio.</p>';
        } else {
            cart.forEach((item) => {
                const itemElement = document.createElement('div');
                itemElement.className = 'flex justify-between items-center mb-2 p-2 border-b';
                itemElement.innerHTML = `
                    <div>
                        {/* ===== TEXTOS DOS ITENS NO CARRINHO ===== */}
                        <p class="font-semibold">${item.nome} ${item.detalhes && item.detalhes.bolo ? `(${item.detalhes.bolo})` : ''}</p>
                        ${item.personalizacao_bolo ? `
                            <p class="text-xs text-gray-500">Massa: ${item.personalizacao_bolo.massa}, Recheio: ${item.personalizacao_bolo.recheio}</p>
                        ` : ''}
                        ${item.descricao_personalizada ? `
                            <p class="text-xs text-gray-500">${item.descricao_personalizada}</p>
                        ` : ''}
                    </div>
                    <p class="font-semibold">R$ ${item.preco.toFixed(2).replace('.', ',')}</p>
                `;
                cartItemsContainer.appendChild(itemElement);
            });
        }
        const total = cart.reduce((sum, item) => sum + item.preco, 0);
        cartTotalElement.textContent = `Total: R$ ${total.toFixed(2).replace('.', ',')}`;
    }

    // Event listeners para o modal do carrinho
    if (mainCartBtn) {
        mainCartBtn.addEventListener('click', () => {
            renderCart();
            cartModal.classList.remove('hidden');
            cartModal.classList.add('flex');
        });
    }
    if (closeCartBtn) {
        closeCartBtn.addEventListener('click', () => {
            cartModal.classList.add('hidden');
            cartModal.classList.remove('flex');
        });
    }

    // =================================================================================
    // LÓGICA DE PERSONALIZAÇÃO DE KITS (DOCES E SALGADOS)
    // Funções que controlam o modal de personalização dos kits.
    // =================================================================================
    function openPersonalizationModal(kit) {
        currentKitToPersonalize = kit;
        document.getElementById('personalization-title').textContent = `Personalize seu ${kit.nome}`;

        // Prepara a seção de docinhos
        if (kit.detalhes.docinhos > 0) {
            setupOptionSection('docinhos', kit.detalhes.docinhos, dataOptions.docinhos);
            document.getElementById('docinhos-section').classList.remove('hidden');
        } else {
            document.getElementById('docinhos-section').classList.add('hidden');
        }

        // Prepara a seção de salgados
        if (kit.detalhes.salgados > 0) {
            setupOptionSection('salgados', kit.detalhes.salgados, dataOptions.salgados);
            document.getElementById('salgados-section').classList.remove('hidden');
        } else {
            document.getElementById('salgados-section').classList.add('hidden');
        }

        personalizationModal.classList.remove('hidden');
        personalizationModal.classList.add('flex');
    }

    function setupOptionSection(type, max, options) {
        const listContainer = document.getElementById(`${type}-list`);
        const countElement = document.getElementById(`${type}-count`);
        const maxElement = document.getElementById(`${type}-max`);
        
        listContainer.innerHTML = '';
        countElement.textContent = '0';
        maxElement.textContent = max;

        options.forEach(option => {
            const item = document.createElement('div');
            item.className = 'flex justify-between items-center';
            item.innerHTML = `
                <span>${option}</span>
                <div class="flex items-center gap-2">
                    <button data-type="${type}" data-action="minus" class="px-2 py-0.5 bg-gray-200 rounded hover:bg-gray-300">-</button>
                    <span class="font-bold w-6 text-center" data-count>0</span>
                    <button data-type="${type}" data-action="plus" class="px-2 py-0.5 bg-gray-200 rounded hover:bg-gray-300">+</button>
                </div>
            `;
            listContainer.appendChild(item);
        });

        // Adiciona event listeners para os botões +/-
        listContainer.querySelectorAll('button').forEach(btn => {
            btn.addEventListener('click', () => handleCounterClick(btn));
        });
    }

    function handleCounterClick(button) {
        const type = button.dataset.type;
        const action = button.dataset.action;
        const counterSpan = button.parentElement.querySelector('span[data-count]');
        let currentCount = parseInt(counterSpan.textContent);

        const max = parseInt(document.getElementById(`${type}-max`).textContent);
        const totalCountElement = document.getElementById(`${type}-count`);
        let totalCount = parseInt(totalCountElement.textContent);

        if (action === 'plus' && totalCount < max) {
            currentCount++;
            totalCount++;
        } else if (action === 'minus' && currentCount > 0) {
            currentCount--;
            totalCount--;
        }

        counterSpan.textContent = currentCount;
        totalCountElement.textContent = totalCount;

        // Verifica o limite
        const warningElement = document.getElementById(`${type}-warning`);
        const plusButtons = document.querySelectorAll(`#${type}-list button[data-action="plus"]`);
        if (totalCount >= max) {
            warningElement.classList.remove('hidden');
            plusButtons.forEach(b => b.disabled = true);
        } else {
            warningElement.classList.add('hidden');
            plusButtons.forEach(b => b.disabled = false);
        }
    }

    if (closePersonalizationBtn) {
        closePersonalizationBtn.addEventListener('click', () => {
            personalizationModal.classList.add('hidden');
            personalizationModal.classList.remove('flex');
        });
    }

    if (confirmPersonalizationBtn) {
        confirmPersonalizationBtn.addEventListener('click', () => {
            const personalizedKit = { ...currentKitToPersonalize };
            let customDescription = [];

            // Coleta as seleções
            // Se for um kit com bolo, captura a personalização do bolo a partir do card original
            if (personalizedKit.detalhes.bolo) {
                const cardElement = document.querySelector(`div[data-product-id="${personalizedKit.id}"]`).closest('.card-hover');
                if (cardElement) {
                    const massa = cardElement.querySelector('.kit-massa').value;
                    const recheio = cardElement.querySelector('.kit-recheio').value;
                    personalizedKit.personalizacao_bolo = { massa, recheio };
                }
            }

            ['docinhos', 'salgados'].forEach(type => {
                if (currentKitToPersonalize.detalhes[type] > 0) {
                    const selections = [];
                    document.querySelectorAll(`#${type}-list > div`).forEach(item => {
                        const name = item.querySelector('span').textContent;
                        const count = parseInt(item.querySelector('span[data-count]').textContent);
                        if (count > 0) selections.push(`${count} ${name}`);
                    });
                    if (selections.length > 0) customDescription.push(`${type.charAt(0).toUpperCase() + type.slice(1)}: ${selections.join(', ')}`);
                }
            });

            personalizedKit.descricao_personalizada = customDescription.join(' | ');
            addToCart(personalizedKit);

            personalizationModal.classList.add('hidden');
            personalizationModal.classList.remove('flex');
        });
    }

    // =================================================================================
    // FINALIZAR PEDIDO (MENSAGEM WHATSAPP)
    // Esta função é chamada quando o cliente clica em "Finalizar Pedido no WhatsApp".
    // Ela monta a mensagem que será enviada.
    // =================================================================================
    const checkoutBtn = document.getElementById('checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                alert("Seu carrinho está vazio!");
                return;
            }

            const nome = document.getElementById('checkout-name').value;
            const telefone = document.getElementById('checkout-phone').value;
            const data = document.getElementById('checkout-date').value;
            const horario = document.getElementById('checkout-time').value;

            if (!nome || !telefone || !data || !horario) {
                alert('Por favor, preencha todos os dados de entrega.');
                return;
            }

            // ===== MONTAGEM DA MENSAGEM DO WHATSAPP =====
            // Altere os textos aqui para personalizar a mensagem que o cliente enviará.
            let message = "Olá, gostaria de finalizar meu pedido 🎂\n\n*Itens escolhidos:*\n";
            cart.forEach(item => {
                message += `– ${item.nome}`;
                if (item.detalhes && item.detalhes.bolo) message += ` – ${item.detalhes.bolo}`;
                if (item.personalizacao_bolo) message += ` – massa ${item.personalizacao_bolo.massa} – recheio ${item.personalizacao_bolo.recheio}`;
                if (item.descricao_personalizada) message += `\n  (${item.descricao_personalizada})`;
                message += '\n';
            });

            message += `\n*Dados de entrega:*\n`;
            message += `Nome: ${nome}\n`;
            message += `Telefone: ${telefone}\n`;
            message += `Data: ${data}\n`;
            message += `Horário: ${horario}\n\n`;
            message += `Aguardar confirmação. Obrigada 💖`;

            // ===== NÚMERO DE TELEFONE PARA O WHATSAPP =====
            // Altere o número abaixo para o seu WhatsApp de recebimento de pedidos.
            // Mantenha o formato com código do país (55 para Brasil).
            const seuNumero = "5581985608816";
            const encodedMessage = encodeURIComponent(message);
            window.open(`https://wa.me/${seuNumero}?text=${encodedMessage}`, '_blank');
        });
    }

    // =================================================================================
    // LÓGICA DO MODAL "CONHEÇA MINHA HISTÓRIA"
    // =================================================================================
    if (openStoryBtn) {
        openStoryBtn.addEventListener('click', () => {
            storyModal.classList.remove('hidden');
            setTimeout(() => storyModal.classList.add('opacity-100'), 10); // Adiciona delay para a transição funcionar
        });
    }

    if (closeStoryBtn) {
        closeStoryBtn.addEventListener('click', () => {
            storyModal.classList.remove('opacity-100');
            setTimeout(() => storyModal.classList.add('hidden'), 300); // Espera a transição terminar para esconder
        });
    }

    // =================================================================================
    // LÓGICA DO MODAL DA GALERIA (LIGHTBOX)
    // =================================================================================
    if (closeGalleryImageBtn) {
        closeGalleryImageBtn.addEventListener('click', closeGalleryModal);
    }
    if (galleryImageModal) {
        // Fecha o modal se o usuário clicar no fundo escuro
        galleryImageModal.addEventListener('click', (e) => {
            if (e.target === galleryImageModal) closeGalleryModal();
        });
    }
    function closeGalleryModal() {
        galleryImageModal.classList.remove('opacity-100');
        setTimeout(() => galleryImageModal.classList.add('hidden'), 300); // Espera a transição terminar
    }

    // =================================================================================
    // INICIALIZAÇÃO DO SCRIPT
    // Este bloco de código inicia tudo. Ele verifica se estamos na página principal
    // e chama a função `loadData()` para carregar os produtos e configurar os eventos.
    // Adicione novas lógicas de inicialização aqui.
    // =================================================================================
    if (productsContainer) {
        loadData();

        // Adiciona o "escutador" de eventos para o campo de busca
        if (searchInput) {
            searchInput.addEventListener('input', applyFilters);
        }
    }
});