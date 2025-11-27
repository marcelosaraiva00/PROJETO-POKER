// Aplicação principal

const pokerEngine = new PokerEngine();
let openingRanges = new OpeningRanges('moderado');

// Mapeamento de posições de poker
const POSITION_ORDER = ['BTN', 'SB', 'BB', 'UTG', 'UTG+1', 'UTG+2', 'MP', 'MP+1', 'HJ', 'CO'];

// Mapeia posição de poker para número de assento baseado no número de jogadores
function getSeatNumberFromPosition(position, numPlayers) {
    if (!position || numPlayers < 2) return null;
    
    // O Button sempre está no assento 1
    // Ordem: BTN (1), SB (2), BB (3), UTG (4), UTG+1 (5), etc.
    const positionIndex = POSITION_ORDER.indexOf(position);
    if (positionIndex === -1) return null;
    
    // Se for Button, retorna 1
    if (position === 'BTN') return 1;
    
    // Calcula o número do assento: BTN=1, SB=2, BB=3, UTG=4, etc.
    let seatNum = 1 + positionIndex;
    
    // Se a posição não existe para esse número de jogadores, retorna null
    if (seatNum > numPlayers) {
        return null;
    }
    
    return seatNum;
}

// Obtém o nome da posição baseado no número do assento e número de jogadores
function getPositionNameFromSeat(seatNum, numPlayers) {
    if (seatNum < 1 || seatNum > numPlayers) return '';
    
    // BTN está sempre no assento 1
    if (seatNum === 1) return 'BTN';
    
    // Calcula o offset do Button (SB=1, BB=2, UTG=3, etc.)
    const offset = seatNum - 1;
    
    // Retorna o nome da posição se existir na lista
    if (offset < POSITION_ORDER.length) {
        return POSITION_ORDER[offset];
    }
    
    // Se houver mais jogadores que posições nomeadas, usa numeração genérica
    return `Pos ${seatNum}`;
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    initializeTable();
    initializeCardSelects();
    updatePositionOptions();
    setupEventListeners();
    // Atualiza mão atual e range após um pequeno delay para garantir que tudo foi carregado
    setTimeout(() => {
        updateCurrentHand();
        updateOpeningRange();
    }, 100);
});

// Inicializa a mesa de poker
function initializeTable() {
    const table = document.getElementById('pokerTable');
    table.innerHTML = '';

    // Posições dos assentos em uma mesa circular
    // Ordem no sentido HORÁRIO (vendo de cima): BTN (topo) -> SB (direita superior) -> BB (direita) -> UTG (direita inferior) -> ...
    // No poker: BTN -> SB (horário) -> BB (horário) -> UTG (horário) -> UTG+1 (horário) -> ...
    const seatPositions = [
        { top: '8%', left: '50%', transform: 'translateX(-50%)' },      // 1 - Topo (Button)
        { top: '22%', left: '90%', transform: 'translateX(-50%)' },   // 2 - Direita superior (Small Blind) - sentido horário
        { top: '50%', left: '98%', transform: 'translateX(-50%)' },    // 3 - Direita (Big Blind) - sentido horário
        { top: '78%', left: '90%', transform: 'translateX(-50%)' },   // 4 - Direita inferior (UTG) - sentido horário
        { top: '92%', left: '75%', transform: 'translateX(-50%)' },    // 5 - Baixo direita (UTG+1) - sentido horário
        { top: '92%', left: '25%', transform: 'translateX(-50%)' },    // 6 - Baixo esquerda (UTG+2/MP) - sentido horário
        { top: '78%', left: '10%', transform: 'translateX(-50%)' },    // 7 - Esquerda inferior (MP+1/HJ) - sentido horário
        { top: '50%', left: '2%', transform: 'translateX(-50%)' },     // 8 - Esquerda (CO) - sentido horário
        { top: '22%', left: '10%', transform: 'translateX(-50%)' }     // 9 - Esquerda superior (extra) - sentido horário
    ];

    for (let i = 1; i <= 9; i++) {
        const seat = document.createElement('div');
        seat.className = 'seat';
        seat.id = `seat-${i}`;
        seat.dataset.seatNumber = i;
        seat.textContent = i;
        seat.style.top = seatPositions[i - 1].top;
        seat.style.left = seatPositions[i - 1].left;
        seat.style.transform = seatPositions[i - 1].transform;
        seat.addEventListener('click', () => {
            const numPlayers = parseInt(document.getElementById('numPlayers').value) || 2;
            const positionName = getPositionNameFromSeat(i, numPlayers);
            if (positionName) {
                selectPosition(positionName);
            }
        });
        table.appendChild(seat);
    }
    
    updateTableLabels();
}

// Atualiza os labels dos assentos na mesa
function updateTableLabels() {
    const numPlayers = parseInt(document.getElementById('numPlayers').value) || 2;
    
    document.querySelectorAll('.seat').forEach(seat => {
        const seatNum = parseInt(seat.dataset.seatNumber);
        if (seatNum <= numPlayers) {
            const positionName = getPositionNameFromSeat(seatNum, numPlayers);
            seat.textContent = positionName || seatNum;
            seat.title = `Assento ${seatNum} - ${positionName || 'Posição ' + seatNum}`;
        } else {
            seat.textContent = seatNum;
            seat.title = '';
        }
    });
}

// Seleciona uma posição de poker
function selectPosition(positionName) {
    const numPlayers = parseInt(document.getElementById('numPlayers').value) || 2;
    const seatNum = getSeatNumberFromPosition(positionName, numPlayers);
    
    if (!seatNum) return;
    
    // Remove seleção anterior
    document.querySelectorAll('.seat').forEach(seat => {
        seat.classList.remove('player');
    });

    // Marca novo assento
    const seat = document.getElementById(`seat-${seatNum}`);
    if (seat) {
        seat.classList.add('player');
    }
    
    document.getElementById('playerPosition').value = positionName;

    // Marca outros assentos como ocupados baseado no número de jogadores
    updateSeats();
}

// Atualiza visualização dos assentos
function updateSeats() {
    const numPlayers = parseInt(document.getElementById('numPlayers').value) || 2;
    const playerPosition = document.getElementById('playerPosition').value;
    const playerSeatNum = getSeatNumberFromPosition(playerPosition, numPlayers);

    updateTableLabels();

    document.querySelectorAll('.seat').forEach(seat => {
        const seatNum = parseInt(seat.dataset.seatNumber);
        seat.classList.remove('occupied', 'player');

        if (seatNum === playerSeatNum && playerSeatNum) {
            seat.classList.add('player');
        } else if (seatNum <= numPlayers) {
            seat.classList.add('occupied');
        }
    });
}

// Inicializa os selects de cartas comunitárias
function initializeCardSelects() {
    const cardSelects = document.querySelectorAll('.card-select');
    
    cardSelects.forEach(select => {
        // Limpa opções existentes
        select.innerHTML = '<option value="">Nenhuma</option>';
        
        // Adiciona todas as cartas possíveis
        pokerEngine.suits.forEach(suit => {
            pokerEngine.ranks.forEach(rank => {
                const option = document.createElement('option');
                option.value = `${rank}${suit}`;
                option.textContent = `${rank}${suit}`;
                select.appendChild(option);
            });
        });
        
        // Adiciona listener para atualizar mão atual
        select.addEventListener('change', updateCurrentHand);
    });
}

// Atualiza as opções do select de posições baseado no número de jogadores
function updatePositionOptions() {
    const numPlayers = parseInt(document.getElementById('numPlayers').value) || 2;
    const gameMode = document.getElementById('gameMode')?.value || 'moderado';
    const positionSelect = document.getElementById('playerPosition');
    const currentValue = positionSelect.value;
    
    // Atualiza ranges com o modo atual
    openingRanges.updateRanges(gameMode);
    
    // Limpa opções existentes (exceto a primeira)
    positionSelect.innerHTML = '<option value="">Selecione sua posição</option>';
    
    // Adiciona apenas posições válidas para o número de jogadores
    POSITION_ORDER.forEach(position => {
        const seatNum = getSeatNumberFromPosition(position, numPlayers);
        if (seatNum) {
            const option = document.createElement('option');
            option.value = position;
            
            // Obtém porcentagem do range
            const rangeInfo = openingRanges.getRangeInfo(position);
            const percentage = rangeInfo ? rangeInfo.percentage : 0;
            
            // Nomes amigáveis
            const positionNames = {
                'BTN': '🎯 Button (Dealer)',
                'SB': 'Small Blind (SB)',
                'BB': 'Big Blind (BB)',
                'UTG': 'Under the Gun (UTG)',
                'UTG+1': 'UTG+1',
                'UTG+2': 'UTG+2',
                'MP': 'Middle Position (MP)',
                'MP+1': 'MP+1',
                'HJ': 'Hijack (HJ)',
                'CO': 'Cutoff (CO)'
            };
            
            const positionName = positionNames[position] || position;
            option.textContent = `${positionName} (${percentage}%)`;
            positionSelect.appendChild(option);
        }
    });
    
    // Restaura seleção anterior se ainda for válida
    if (currentValue && getSeatNumberFromPosition(currentValue, numPlayers)) {
        positionSelect.value = currentValue;
    } else {
        positionSelect.value = '';
    }
}

// Configura event listeners
function setupEventListeners() {
    // Atualiza assentos quando número de jogadores muda
    document.getElementById('numPlayers').addEventListener('change', () => {
        updatePositionOptions();
        updateSeats();
        // Limpa seleção se a posição não for válida para o novo número de jogadores
        const currentPos = document.getElementById('playerPosition').value;
        if (currentPos) {
            selectPosition(currentPos);
        }
    });
    
    document.getElementById('playerPosition').addEventListener('change', (e) => {
        const positionName = e.target.value;
        if (positionName) {
            selectPosition(positionName);
        }
    });

    // Atualiza display das cartas do jogador
    ['card1', 'card2'].forEach(cardId => {
        document.getElementById(`${cardId}Suit`).addEventListener('change', () => {
            updateCardDisplay(cardId);
            updateCurrentHand();
            updateOpeningRange();
        });
        document.getElementById(`${cardId}Rank`).addEventListener('change', () => {
            updateCardDisplay(cardId);
            updateCurrentHand();
            updateOpeningRange();
        });
    });

    // Atualiza range quando posição muda
    document.getElementById('playerPosition').addEventListener('change', updateOpeningRange);

    // Atualiza ranges quando modo de jogo muda
    document.getElementById('gameMode').addEventListener('change', () => {
        updatePositionOptions();
        updateOpeningRange();
        updateSeats();
    });

    // Botão de calcular
    document.getElementById('calculateBtn').addEventListener('click', calculateProbabilities);
}

// Atualiza display de uma carta
function updateCardDisplay(cardId) {
    const suit = document.getElementById(`${cardId}Suit`).value;
    const rank = document.getElementById(`${cardId}Rank`).value;
    const display = document.getElementById(`${cardId}Display`);

    if (suit && rank) {
        display.textContent = `${rank}${suit}`;
        display.style.color = (suit === '♥' || suit === '♦') ? '#ff4444' : '#000';
    } else {
        display.textContent = '?';
        display.style.color = '#fff';
    }
}

// Atualiza informação de range de abertura
function updateOpeningRange() {
    const playerCards = getPlayerCards();
    const playerPosition = document.getElementById('playerPosition').value;
    const gameMode = document.getElementById('gameMode')?.value || 'moderado';
    const openingRangePanel = document.getElementById('openingRangePanel');
    const rangeStatus = document.getElementById('rangeStatus');
    const rangeDetails = document.getElementById('rangeDetails');

    // Atualiza ranges com o modo atual
    openingRanges.updateRanges(gameMode);

    // Precisa de 2 cartas do jogador e uma posição selecionada
    if (playerCards.length < 2 || !playerPosition) {
        openingRangePanel.style.display = 'none';
        return;
    }

    openingRangePanel.style.display = 'block';

    // Verifica se a mão está no range
    const rangeCheck = openingRanges.isInRange(playerCards[0], playerCards[1], playerPosition);
    const rangeInfo = openingRanges.getRangeInfo(playerPosition);

    // Atualiza status
    if (rangeCheck.inRange) {
        rangeStatus.innerHTML = `
            <div class="range-status-good">
                <span class="status-icon">✅</span>
                <span class="status-text">ABRIR - Esta mão está no range de abertura</span>
            </div>
        `;
        rangeStatus.className = 'range-status range-status-good';
    } else {
        rangeStatus.innerHTML = `
            <div class="range-status-bad">
                <span class="status-icon">❌</span>
                <span class="status-text">NÃO ABRIR - Esta mão não está no range de abertura</span>
            </div>
        `;
        rangeStatus.className = 'range-status range-status-bad';
    }

    // Atualiza detalhes
    if (rangeInfo) {
        const modeNames = {
            'conservador': 'Conservador',
            'moderado': 'Moderado (GTO)',
            'agressivo': 'Agressivo'
        };
        
        rangeDetails.innerHTML = `
            <div class="range-info-item">
                <span class="range-label">Posição:</span>
                <span class="range-value">${playerPosition}</span>
            </div>
            <div class="range-info-item">
                <span class="range-label">Modo de Jogo:</span>
                <span class="range-value">${modeNames[gameMode] || gameMode}</span>
            </div>
            <div class="range-info-item">
                <span class="range-label">Range de Abertura:</span>
                <span class="range-value">${rangeInfo.percentage}% das mãos</span>
            </div>
            <div class="range-info-item">
                <span class="range-label">Motivo:</span>
                <span class="range-value">${rangeCheck.reason}</span>
            </div>
        `;
    } else {
        rangeDetails.innerHTML = '<span style="opacity: 0.7;">Informações não disponíveis</span>';
    }

    // Gera tabela visual de range
    generateRangeTable(playerPosition, playerCards);
}

// Gera tabela visual de range de abertura
function generateRangeTable(position, playerCards) {
    const container = document.getElementById('rangeTableContainer');
    if (!container) return;

    if (!position || position === 'BB') {
        container.innerHTML = '<p style="text-align: center; opacity: 0.7;">BB não abre, apenas defende</p>';
        return;
    }

    const ranks = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];
    
    // Cria tabela
    const table = document.createElement('table');
    table.className = 'range-table';
    
    // Cabeçalho
    const headerRow = document.createElement('tr');
    headerRow.appendChild(document.createElement('th')); // Célula vazia no canto
    
    ranks.forEach(rank => {
        const th = document.createElement('th');
        th.textContent = rank;
        headerRow.appendChild(th);
    });
    table.appendChild(headerRow);
    
    // Normaliza a mão do jogador
    const playerRank1 = normalizeRankForTable(playerCards[0]?.rank);
    const playerRank2 = normalizeRankForTable(playerCards[1]?.rank);
    const playerIsPair = playerRank1 === playerRank2;
    const playerIsSuited = !playerIsPair && playerCards[0]?.suit === playerCards[1]?.suit;
    
    // Ordena ranks do jogador (maior primeiro)
    const playerRank1Index = ranks.indexOf(playerRank1);
    const playerRank2Index = ranks.indexOf(playerRank2);
    const playerHighRank = playerRank1Index < playerRank2Index ? playerRank1 : playerRank2;
    const playerLowRank = playerRank1Index < playerRank2Index ? playerRank2 : playerRank1;
    
    // Gera linhas da tabela
    ranks.forEach((rowRank, rowIndex) => {
        const row = document.createElement('tr');
        
        // Primeira coluna (rank da linha)
        const rowHeader = document.createElement('th');
        rowHeader.textContent = rowRank;
        row.appendChild(rowHeader);
        
        // Colunas (ranks)
        ranks.forEach((colRank, colIndex) => {
            const cell = document.createElement('td');
            
            if (rowIndex === colIndex) {
                // Diagonal - Par
                const handHighRank = rowRank;
                const handLowRank = rowRank;
                const testCard1 = { rank: handHighRank, suit: '♠' };
                const testCard2 = { rank: handLowRank, suit: '♥' };
                const inRange = openingRanges.isInRange(testCard1, testCard2, position);
                const isCurrentHand = playerIsPair && handHighRank === playerHighRank && rowRank === playerHighRank;
                
                cell.textContent = handHighRank + handLowRank;
                
                if (isCurrentHand) {
                    cell.className = 'range-cell range-current';
                    cell.title = `${handHighRank}${handLowRank} - SUA MÃO`;
                } else if (inRange.inRange) {
                    cell.className = 'range-cell range-in';
                    cell.title = `${handHighRank}${handLowRank} - No Range`;
                } else {
                    cell.className = 'range-cell range-out';
                    cell.title = `${handHighRank}${handLowRank} - Fora do Range`;
                }
            } else if (rowIndex < colIndex) {
                // Acima da diagonal - Suited
                const handHighRank = rowRank;
                const handLowRank = colRank;
                const testCard1 = { rank: handHighRank, suit: '♠' };
                const testCard2 = { rank: handLowRank, suit: '♠' };
                const inRange = openingRanges.isInRange(testCard1, testCard2, position);
                const isCurrentHand = playerIsSuited && !playerIsPair && 
                    handHighRank === playerHighRank && handLowRank === playerLowRank &&
                    rowRank === playerHighRank && colRank === playerLowRank;
                
                cell.textContent = handHighRank + handLowRank + 's';
                
                if (isCurrentHand) {
                    cell.className = 'range-cell range-current';
                    cell.title = `${handHighRank}${handLowRank}s - SUA MÃO`;
                } else if (inRange.inRange) {
                    cell.className = 'range-cell range-in';
                    cell.title = `${handHighRank}${handLowRank}s - No Range`;
                } else {
                    cell.className = 'range-cell range-out';
                    cell.title = `${handHighRank}${handLowRank}s - Fora do Range`;
                }
            } else {
                // Abaixo da diagonal - Offsuit
                const handHighRank = colRank;
                const handLowRank = rowRank;
                const testCard1 = { rank: handHighRank, suit: '♠' };
                const testCard2 = { rank: handLowRank, suit: '♥' };
                const inRange = openingRanges.isInRange(testCard1, testCard2, position);
                const isCurrentHand = !playerIsSuited && !playerIsPair && 
                    handHighRank === playerHighRank && handLowRank === playerLowRank &&
                    colRank === playerHighRank && rowRank === playerLowRank;
                
                cell.textContent = handHighRank + handLowRank + 'o';
                
                if (isCurrentHand) {
                    cell.className = 'range-cell range-current';
                    cell.title = `${handHighRank}${handLowRank}o - SUA MÃO`;
                } else if (inRange.inRange) {
                    cell.className = 'range-cell range-in';
                    cell.title = `${handHighRank}${handLowRank}o - No Range`;
                } else {
                    cell.className = 'range-cell range-out';
                    cell.title = `${handHighRank}${handLowRank}o - Fora do Range`;
                }
            }
            
            row.appendChild(cell);
        });
        
        table.appendChild(row);
    });
    
    container.innerHTML = '';
    container.appendChild(table);
}

// Normaliza rank para a tabela (10 -> T)
function normalizeRankForTable(rank) {
    if (rank === '10' || rank === 'T') return 'T';
    return rank;
}

// Avalia e exibe a mão atual do jogador
function updateCurrentHand() {
    const playerCards = getPlayerCards();
    const communityCards = getCommunityCards();
    const currentHandPanel = document.getElementById('currentHandPanel');
    const currentHandType = document.getElementById('currentHandType');
    const currentHandCards = document.getElementById('currentHandCards');

    // Precisa de pelo menos 2 cartas do jogador e 3 comunitárias (flop) para avaliar
    if (playerCards.length < 2 || communityCards.length < 3) {
        currentHandPanel.style.display = 'none';
        return;
    }

    // Avalia a mão atual
    const allCards = [...playerCards, ...communityCards];
    const handEvaluation = pokerEngine.evaluateHand(allCards);

    if (handEvaluation) {
        currentHandPanel.style.display = 'block';
        currentHandType.textContent = handEvaluation.name;
        
        // Exibe as cartas que formam a melhor mão
        if (handEvaluation.cards && handEvaluation.cards.length === 5) {
            currentHandCards.innerHTML = '';
            
            // Separa cartas do jogador das comunitárias
            const playerCardsInHand = [];
            const communityCardsInHand = [];
            
            handEvaluation.cards.forEach(card => {
                // Verifica se a carta pertence ao jogador
                const isPlayerCard = playerCards.some(pc => 
                    pc.rank === card.rank && pc.suit === card.suit
                );
                
                if (isPlayerCard) {
                    playerCardsInHand.push(card);
                } else {
                    communityCardsInHand.push(card);
                }
            });
            
            // Ordena as cartas
            const sortCards = (cards) => {
                return [...cards].sort((a, b) => {
                    const valA = pokerEngine.cardToValue(a);
                    const valB = pokerEngine.cardToValue(b);
                    return valB - valA; // Ordem decrescente
                });
            };
            
            // Container principal
            const mainContainer = document.createElement('div');
            mainContainer.className = 'hand-cards-main-container';
            
            // Cartas do jogador (acima)
            if (playerCardsInHand.length > 0) {
                const playerLabel = document.createElement('div');
                playerLabel.className = 'hand-cards-label';
                playerLabel.textContent = 'Suas Cartas:';
                mainContainer.appendChild(playerLabel);
                
                const playerContainer = document.createElement('div');
                playerContainer.className = 'hand-cards-display';
                
                sortCards(playerCardsInHand).forEach(card => {
                    const cardElement = createCardElement(card);
                    playerContainer.appendChild(cardElement);
                });
                
                mainContainer.appendChild(playerContainer);
            }
            
            // Cartas comunitárias (abaixo)
            if (communityCardsInHand.length > 0) {
                const communityLabel = document.createElement('div');
                communityLabel.className = 'hand-cards-label';
                communityLabel.textContent = 'Cartas Comunitárias:';
                communityLabel.style.marginTop = '15px';
                mainContainer.appendChild(communityLabel);
                
                const communityContainer = document.createElement('div');
                communityContainer.className = 'hand-cards-display';
                
                sortCards(communityCardsInHand).forEach(card => {
                    const cardElement = createCardElement(card);
                    communityContainer.appendChild(cardElement);
                });
                
                mainContainer.appendChild(communityContainer);
            }
            
            currentHandCards.appendChild(mainContainer);
        } else {
            currentHandCards.innerHTML = '<span style="opacity: 0.7;">Avaliando cartas...</span>';
        }
    } else {
        currentHandPanel.style.display = 'none';
    }
}

// Função auxiliar para criar elemento de carta
function createCardElement(card) {
    const cardElement = document.createElement('span');
    cardElement.className = 'hand-card';
    cardElement.textContent = `${card.rank}${card.suit}`;
    const isRed = (card.suit === '♥' || card.suit === '♦');
    if (isRed) {
        cardElement.classList.add('red-card');
    } else {
        cardElement.classList.add('black-card');
    }
    return cardElement;
}

// Obtém cartas do jogador
function getPlayerCards() {
    const cards = [];
    
    for (let i = 1; i <= 2; i++) {
        const suit = document.getElementById(`card${i}Suit`).value;
        const rank = document.getElementById(`card${i}Rank`).value;
        
        if (suit && rank) {
            cards.push({ rank, suit });
        }
    }
    
    return cards;
}

// Obtém cartas comunitárias
function getCommunityCards() {
    const cards = [];
    const cardSelects = document.querySelectorAll('.card-select');
    
    cardSelects.forEach(select => {
        const value = select.value;
        if (value) {
            // Extrai rank e suit do formato "RankSuit"
            const match = value.match(/^([2-9]|10|J|Q|K|A)([♠♥♦♣])$/);
            if (match) {
                cards.push({ rank: match[1], suit: match[2] });
            }
        }
    });
    
    return cards;
}

// Verifica se há cartas duplicadas
function hasDuplicateCards(cards) {
    for (let i = 0; i < cards.length; i++) {
        for (let j = i + 1; j < cards.length; j++) {
            if (cards[i].rank === cards[j].rank && cards[i].suit === cards[j].suit) {
                return true;
            }
        }
    }
    return false;
}

// Calcula probabilidades
function calculateProbabilities() {
    const playerCards = getPlayerCards();
    const communityCards = getCommunityCards();
    const numPlayers = parseInt(document.getElementById('numPlayers').value) || 2;
    const playerPosition = document.getElementById('playerPosition').value;

    // Validações
    if (playerCards.length < 2) {
        alert('Por favor, selecione suas duas cartas!');
        return;
    }

    if (!playerPosition) {
        alert('Por favor, selecione sua posição na mesa!');
        return;
    }

    if (numPlayers < 2) {
        alert('Deve haver pelo menos 2 jogadores na mesa!');
        return;
    }

    // Verifica cartas duplicadas
    const allCards = [...playerCards, ...communityCards];
    if (hasDuplicateCards(allCards)) {
        alert('Erro: Você selecionou a mesma carta mais de uma vez. Por favor, verifique suas cartas!');
        return;
    }

    // Mostra painel de resultados
    const resultsPanel = document.getElementById('resultsPanel');
    resultsPanel.style.display = 'block';
    resultsPanel.scrollIntoView({ behavior: 'smooth' });

    // Desabilita botão durante cálculo
    const calculateBtn = document.getElementById('calculateBtn');
    calculateBtn.disabled = true;
    calculateBtn.textContent = 'Calculando...';

    // Mostra loading
    document.getElementById('winProb').textContent = 'Calculando...';
    document.getElementById('tieProb').textContent = 'Calculando...';
    document.getElementById('bestHand').textContent = 'Calculando...';

    // Calcula probabilidades (usa setTimeout para não travar a UI)
    setTimeout(() => {
        const numOpponents = numPlayers - 1;
        const results = pokerEngine.calculateProbabilities(
            playerCards,
            communityCards,
            numOpponents,
            10000 // Número de simulações
        );

        // Atualiza resultados
        document.getElementById('winProb').textContent = `${results.winProb.toFixed(2)}%`;
        document.getElementById('tieProb').textContent = `${results.tieProb.toFixed(2)}%`;
        document.getElementById('bestHand').textContent = results.bestHand;

        // Atualiza barra de progresso
        const progressBar = document.getElementById('winProgressBar');
        progressBar.style.width = `${results.winProb}%`;
        progressBar.textContent = `${results.winProb.toFixed(1)}%`;

        // Reabilita botão
        calculateBtn.disabled = false;
        calculateBtn.textContent = 'Calcular Probabilidades';
    }, 100);
}

