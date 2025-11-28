// Aplicação principal

const pokerEngine = new PokerEngine();
let openingRanges = new OpeningRanges('moderado');

// Mapeamento de posições de poker
// Ordem visual na mesa (sentido horário a partir do Button): BTN -> SB -> BB -> UTG -> UTG+1 -> UTG+2 -> MP -> MP+1 -> HJ -> CO
// O CO sempre vem antes do Button (é sempre o último assento antes de voltar ao Button)
const POSITION_ORDER = ['BTN', 'SB', 'BB', 'UTG', 'UTG+1', 'UTG+2', 'MP', 'MP+1', 'HJ', 'CO'];

// Mapeia posição de poker para número de assento baseado no número de jogadores
// Ordem visual na mesa (sentido horário): BTN(1) -> SB(2) -> BB(3) -> UTG -> ... -> CO (sempre o último assento antes do Button)
// O CO sempre existe e sempre vem antes do Button (último assento)
function getSeatNumberFromPosition(position, numPlayers) {
    if (!position || numPlayers < 2) return null;
    
    // BTN sempre está no assento 1
    if (position === 'BTN') return 1;
    
    // Para 2 jogadores: apenas SB e BB (sem Button, sem CO)
    if (numPlayers === 2) {
        if (position === 'SB') return 1;
        if (position === 'BB') return 2;
        return null;
    }
    
    // BB sempre está no assento 3 quando há 3+ jogadores
    if (position === 'BB') return 3;
    
    // SB sempre está no assento 2 quando há 3+ jogadores
    if (position === 'SB') return 2;
    
    // CO sempre está no último assento (antes do Button) quando há 4+ jogadores
    if (position === 'CO') {
        if (numPlayers >= 4) return numPlayers;
        return null; // CO só existe com 4+ jogadores
    }
    
    // Ajusta posições baseado no número de jogadores
    // Com 3 jogadores: BTN(1), SB(2), BB(3)
    // Com 4 jogadores: BTN(1), SB(2), BB(3), CO(4)
    // Com 5 jogadores: BTN(1), SB(2), BB(3), UTG(4), CO(5)
    // Com 6 jogadores: BTN(1), SB(2), BB(3), UTG(4), UTG+1(5), CO(6)
    // Com 7 jogadores: BTN(1), SB(2), BB(3), UTG(4), UTG+1(5), UTG+2(6), CO(7)
    // Com 8 jogadores: BTN(1), SB(2), BB(3), UTG(4), UTG+1(5), UTG+2(6), MP(7), CO(8)
    // Com 9 jogadores: BTN(1), SB(2), BB(3), UTG(4), UTG+1(5), UTG+2(6), MP(7), HJ(8), CO(9)
    
    if (numPlayers === 3) {
        // BTN, SB, BB
        return null; // Apenas BTN, SB e BB já foram tratados acima
    } else if (numPlayers === 4) {
        // BTN, SB, BB, CO
        return null; // Todas as posições já foram tratadas acima
    } else if (numPlayers === 5) {
        // BTN, SB, BB, UTG, CO
        if (position === 'UTG') return 4;
        return null;
    } else if (numPlayers === 6) {
        // BTN, SB, BB, UTG, UTG+1, CO
        const map6 = { 'UTG': 4, 'UTG+1': 5 };
        return map6[position] || null;
    } else if (numPlayers === 7) {
        // BTN, SB, BB, UTG, UTG+1, UTG+2, CO
        const map7 = { 'UTG': 4, 'UTG+1': 5, 'UTG+2': 6 };
        return map7[position] || null;
    } else if (numPlayers === 8) {
        // BTN, SB, BB, UTG, UTG+1, UTG+2, MP, CO
        const map8 = { 'UTG': 4, 'UTG+1': 5, 'UTG+2': 6, 'MP': 7 };
        return map8[position] || null;
    } else if (numPlayers === 9) {
        // BTN, SB, BB, UTG, UTG+1, UTG+2, MP, HJ, CO
        const map9 = { 'UTG': 4, 'UTG+1': 5, 'UTG+2': 6, 'MP': 7, 'HJ': 8 };
        return map9[position] || null;
    }
    
    return null;
}

// Obtém o nome da posição baseado no número do assento e número de jogadores
// CO sempre está no último assento (antes do Button)
function getPositionNameFromSeat(seatNum, numPlayers) {
    if (seatNum < 1 || seatNum > numPlayers) return '';
    
    // BTN está sempre no assento 1
    if (seatNum === 1) return 'BTN';
    
    // Para 2 jogadores: apenas SB e BB (sem Button, sem CO)
    if (numPlayers === 2) {
        if (seatNum === 1) return 'SB';
        if (seatNum === 2) return 'BB';
        return '';
    }
    
    // CO sempre está no último assento (antes do Button) quando há 4+ jogadores
    if (seatNum === numPlayers && numPlayers >= 4) return 'CO';
    
    // Mapeamento baseado no número de jogadores
    if (numPlayers === 9) {
        const map9 = { 2: 'SB', 3: 'BB', 4: 'UTG', 5: 'UTG+1', 6: 'UTG+2', 7: 'MP', 8: 'HJ', 9: 'CO' };
        return map9[seatNum] || '';
    } else if (numPlayers === 8) {
        const map8 = { 2: 'SB', 3: 'BB', 4: 'UTG', 5: 'UTG+1', 6: 'UTG+2', 7: 'MP', 8: 'CO' };
        return map8[seatNum] || '';
    } else if (numPlayers === 7) {
        const map7 = { 2: 'SB', 3: 'BB', 4: 'UTG', 5: 'UTG+1', 6: 'UTG+2', 7: 'CO' };
        return map7[seatNum] || '';
    } else if (numPlayers === 6) {
        const map6 = { 2: 'SB', 3: 'BB', 4: 'UTG', 5: 'UTG+1', 6: 'CO' };
        return map6[seatNum] || '';
    } else if (numPlayers === 5) {
        const map5 = { 2: 'SB', 3: 'BB', 4: 'UTG', 5: 'CO' };
        return map5[seatNum] || '';
    } else if (numPlayers === 4) {
        const map4 = { 2: 'SB', 3: 'BB', 4: 'CO' };
        return map4[seatNum] || '';
    } else if (numPlayers === 3) {
        const map3 = { 2: 'SB', 3: 'BB' };
        // Com 3 jogadores: BTN, SB, BB (CO não aparece, apenas com 4+)
        return map3[seatNum] || '';
    }
    
    return '';
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    initializeTable();
    initializeCardSelects();
    initializeHeadToHeadSelects();
    updatePositionOptions();
    setupEventListeners();
    setupHeadToHeadListeners();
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
    // Ordem no sentido HORÁRIO (vendo de cima): BTN (topo) -> SB (direita superior) -> BB (direita) -> UTG (direita inferior) -> ... -> CO (esquerda superior, antes do BTN)
    // No poker: BTN -> SB (horário) -> BB (horário) -> UTG (horário) -> UTG+1 (horário) -> ... -> CO (horário, antes do BTN)
    const seatPositions = [
        { top: '8%', left: '50%', transform: 'translateX(-50%)' },      // 1 - Topo (Button)
        { top: '22%', left: '90%', transform: 'translateX(-50%)' },   // 2 - Direita superior (Small Blind) - sentido horário
        { top: '50%', left: '98%', transform: 'translateX(-50%)' },    // 3 - Direita (Big Blind) - sentido horário
        { top: '78%', left: '90%', transform: 'translateX(-50%)' },   // 4 - Direita inferior (UTG) - sentido horário
        { top: '92%', left: '75%', transform: 'translateX(-50%)' },    // 5 - Baixo direita (UTG+1) - sentido horário
        { top: '92%', left: '25%', transform: 'translateX(-50%)' },    // 6 - Baixo esquerda (UTG+2/MP) - sentido horário
        { top: '78%', left: '10%', transform: 'translateX(-50%)' },    // 7 - Esquerda inferior (MP+1/HJ) - sentido horário
        { top: '50%', left: '2%', transform: 'translateX(-50%)' },     // 8 - Esquerda (posição extra para 8 jogadores)
        { top: '22%', left: '10%', transform: 'translateX(-50%)' }     // 9 - Esquerda superior (CO - Cutoff, antes do Button) - sentido horário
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
        const suitSelect = document.getElementById(`${cardId}Suit`);
        const rankSelect = document.getElementById(`${cardId}Rank`);
        
        suitSelect.addEventListener('change', () => {
            // Quando muda o suit, atualiza opções de rank
            updateCardOptions();
            updateCardDisplay(cardId);
            updateCurrentHand();
            updateOpeningRange();
        });
        
        rankSelect.addEventListener('change', () => {
            updateCardOptions();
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
    
    // Atualiza opções quando cartas comunitárias mudam
    document.querySelectorAll('.card-select').forEach(select => {
        select.addEventListener('change', () => {
            updateCommunityCardOptions();
            updateCurrentHand();
        });
    });

    // Botão de calcular
    document.getElementById('calculateBtn').addEventListener('click', calculateProbabilities);
    
    // Inicializa opções das cartas
    updateCardOptions();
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

// Atualiza opções das cartas removendo cartas já selecionadas
function updateCardOptions() {
    // Obtém cartas já selecionadas
    const card1Suit = document.getElementById('card1Suit').value;
    const card1Rank = document.getElementById('card1Rank').value;
    const card2Suit = document.getElementById('card2Suit').value;
    const card2Rank = document.getElementById('card2Rank').value;
    
    // Atualiza opções da segunda carta baseado na primeira
    updateCardSelectOptions('card2', card1Suit, card1Rank);
    
    // Atualiza opções da primeira carta baseado na segunda
    updateCardSelectOptions('card1', card2Suit, card2Rank);
    
    // Atualiza opções das cartas comunitárias
    updateCommunityCardOptions();
}

// Atualiza opções de um select de carta do jogador
function updateCardSelectOptions(cardId, excludeSuit, excludeRank) {
    const suitSelect = document.getElementById(`${cardId}Suit`);
    const rankSelect = document.getElementById(`${cardId}Rank`);
    
    // Se não há carta excluída, todas as opções estão disponíveis
    if (!excludeSuit || !excludeRank) {
        return;
    }
    
    // Salva valores atuais
    const currentSuit = suitSelect.value;
    const currentRank = rankSelect.value;
    
    // Se a carta atual é a excluída, limpa a seleção
    if (currentSuit === excludeSuit && currentRank === excludeRank) {
        rankSelect.value = '';
        updateCardDisplay(cardId);
    }
    
    // Atualiza opções do rank quando um suit é selecionado
    if (suitSelect.value) {
        const selectedSuit = suitSelect.value;
        const currentRankValue = rankSelect.value;
        
        // Limpa e recria opções de rank
        rankSelect.innerHTML = '<option value="">Valor</option>';
        
        pokerEngine.ranks.forEach(rank => {
            // Se esta combinação é a carta excluída, não adiciona
            if (selectedSuit === excludeSuit && rank === excludeRank) {
                return;
            }
            
            const option = document.createElement('option');
            option.value = rank;
            option.textContent = rank;
            rankSelect.appendChild(option);
        });
        
        // Restaura valor se ainda for válido
        if (currentRankValue && !(selectedSuit === excludeSuit && currentRankValue === excludeRank)) {
            rankSelect.value = currentRankValue;
        } else if (currentRankValue === excludeRank && selectedSuit === excludeSuit) {
            rankSelect.value = '';
        }
    }
}

// Atualiza opções das cartas comunitárias
function updateCommunityCardOptions() {
    const playerCards = getPlayerCards();
    const communityCards = getCommunityCards();
    const allUsedCards = [...playerCards, ...communityCards];
    
    document.querySelectorAll('.card-select').forEach(select => {
        const currentValue = select.value;
        
        // Limpa opções
        select.innerHTML = '<option value="">Nenhuma</option>';
        
        // Adiciona cartas disponíveis
        pokerEngine.suits.forEach(suit => {
            pokerEngine.ranks.forEach(rank => {
                // Verifica se a carta já foi usada
                const isUsed = allUsedCards.some(card => 
                    card.rank === rank && card.suit === suit
                );
                
                if (!isUsed) {
                    const option = document.createElement('option');
                    option.value = `${rank}${suit}`;
                    option.textContent = `${rank}${suit}`;
                    select.appendChild(option);
                }
            });
        });
        
        // Restaura valor se ainda for válido
        if (currentValue) {
            const match = currentValue.match(/^([2-9]|10|J|Q|K|A)([♠♥♦♣])$/);
            if (match) {
                const rank = match[1];
                const suit = match[2];
                const isStillValid = !allUsedCards.some(card => 
                    card.rank === rank && card.suit === suit
                );
                if (isStillValid) {
                    select.value = currentValue;
                } else {
                    select.value = '';
                }
            }
        }
    });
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

// ============ HEAD-TO-HEAD COMPARISON ============

// Inicializa os selects de cartas do head-to-head
function initializeHeadToHeadSelects() {
    const rankSelects = document.querySelectorAll('.head-to-head-panel .card-rank');
    const suitSelects = document.querySelectorAll('.head-to-head-panel .card-suit');
    
    // Inicializa selects de rank
    rankSelects.forEach(select => {
        const currentValue = select.value; // Preserva valor atual se houver
        select.innerHTML = '<option value="">Valor</option>';
        pokerEngine.ranks.forEach(rank => {
            const option = document.createElement('option');
            option.value = rank;
            option.textContent = rank;
            select.appendChild(option);
        });
        if (currentValue) select.value = currentValue;
    });
    
    // Inicializa selects de suit
    suitSelects.forEach(select => {
        const currentValue = select.value; // Preserva valor atual se houver
        select.innerHTML = '<option value="">Naipe</option>';
        pokerEngine.suits.forEach(suit => {
            const option = document.createElement('option');
            option.value = suit;
            option.textContent = suit;
            select.appendChild(option);
        });
        if (currentValue) select.value = currentValue;
    });
}

// Variável para debounce do cálculo automático
let headToHeadCalculationTimeout = null;

// Configura os event listeners do head-to-head
function setupHeadToHeadListeners() {
    const cardSelects = [
        { rank: 'playerCard1Rank', suit: 'playerCard1Suit' },
        { rank: 'playerCard2Rank', suit: 'playerCard2Suit' },
        { rank: 'opponentCard1Rank', suit: 'opponentCard1Suit' },
        { rank: 'opponentCard2Rank', suit: 'opponentCard2Suit' }
    ];
    
    // Event listeners para as cartas do jogador e adversário
    cardSelects.forEach(({ rank, suit }) => {
        document.getElementById(rank).addEventListener('change', () => {
            updateHeadToHeadCardOptions();
            autoCalculateHeadToHead();
        });
        document.getElementById(suit).addEventListener('change', () => {
            updateHeadToHeadCardOptions();
            autoCalculateHeadToHead();
        });
    });
    
    // Event listeners para cartas comunitárias
    for (let i = 1; i <= 5; i++) {
        document.getElementById(`communityCard${i}Rank`).addEventListener('change', () => {
            updateHeadToHeadCardOptions();
            autoCalculateHeadToHead();
        });
        document.getElementById(`communityCard${i}Suit`).addEventListener('change', () => {
            updateHeadToHeadCardOptions();
            autoCalculateHeadToHead();
        });
    }
}

// Atualiza opções de cartas no head-to-head para evitar duplicatas
function updateHeadToHeadCardOptions() {
    // Obtém todas as cartas selecionadas
    const getCardString = (rankId, suitId) => {
        const rankEl = document.getElementById(rankId);
        const suitEl = document.getElementById(suitId);
        if (!rankEl || !suitEl) return null;
        const rank = rankEl.value;
        const suit = suitEl.value;
        return (rank && suit) ? `${rank}${suit}` : null;
    };
    
    const playerCard1Str = getCardString('playerCard1Rank', 'playerCard1Suit');
    const playerCard2Str = getCardString('playerCard2Rank', 'playerCard2Suit');
    const opponentCard1Str = getCardString('opponentCard1Rank', 'opponentCard1Suit');
    const opponentCard2Str = getCardString('opponentCard2Rank', 'opponentCard2Suit');
    
    // Obtém cartas comunitárias
    const communityCards = [];
    for (let i = 1; i <= 5; i++) {
        const cardStr = getCardString(`communityCard${i}Rank`, `communityCard${i}Suit`);
        if (cardStr) communityCards.push(cardStr);
    }
    
    const allCards = [playerCard1Str, playerCard2Str, opponentCard1Str, opponentCard2Str, ...communityCards].filter(c => c !== null);
    
    // Verifica duplicatas e limpa seleções duplicadas
    const cardCounts = {};
    allCards.forEach(card => {
        cardCounts[card] = (cardCounts[card] || 0) + 1;
    });
    
    // Se houver duplicatas, limpa a última selecionada
    Object.keys(cardCounts).forEach(card => {
        if (cardCounts[card] > 1) {
            // Encontra qual select tem esta carta e limpa
            const clearCard = (rankId, suitId, cardStr) => {
                const rankSelect = document.getElementById(rankId);
                const suitSelect = document.getElementById(suitId);
                if (!rankSelect || !suitSelect) return;
                const currentValue = `${rankSelect.value}${suitSelect.value}`;
                if (currentValue === cardStr) {
                    rankSelect.value = '';
                    suitSelect.value = '';
                }
            };
            
            // Limpa em ordem de prioridade (cartas comunitárias primeiro, depois adversário)
            for (let i = 5; i >= 1; i--) {
                const cardStr = getCardString(`communityCard${i}Rank`, `communityCard${i}Suit`);
                if (cardStr === card && cardCounts[card] > 1) {
                    clearCard(`communityCard${i}Rank`, `communityCard${i}Suit`, card);
                    break;
                }
            }
            
            if (playerCard2Str === card && cardCounts[card] > 1) clearCard('playerCard2Rank', 'playerCard2Suit', card);
            if (opponentCard2Str === card && cardCounts[card] > 1) clearCard('opponentCard2Rank', 'opponentCard2Suit', card);
            if (opponentCard1Str === card && cardCounts[card] > 1) clearCard('opponentCard1Rank', 'opponentCard1Suit', card);
        }
    });
}

// Calcula automaticamente head-to-head com debounce
function autoCalculateHeadToHead() {
    // Limpa timeout anterior
    if (headToHeadCalculationTimeout) {
        clearTimeout(headToHeadCalculationTimeout);
    }
    
    // Aguarda 500ms após a última mudança antes de calcular
    headToHeadCalculationTimeout = setTimeout(() => {
        calculateHeadToHead(true);
    }, 500);
}

// Atualiza opções de um select específico para evitar duplicatas
function updateSelectOptions(rankId, suitId, allSelectedCards, ...excludeCards) {
    const rankSelect = document.getElementById(rankId);
    const suitSelect = document.getElementById(suitId);
    const currentValue = `${rankSelect.value}${suitSelect.value}`;
    
    // Se a carta atual está na lista de excluídas (duplicata), limpa a seleção
    if (currentValue && excludeCards.includes(currentValue)) {
        rankSelect.value = '';
        suitSelect.value = '';
        return;
    }
    
    // Verifica se há duplicatas entre todas as cartas selecionadas
    const cardStrings = allSelectedCards.filter(c => c && c !== currentValue);
    const duplicates = cardStrings.filter((item, index) => cardStrings.indexOf(item) !== index);
    
    // Se a carta atual é uma duplicata, limpa
    if (duplicates.includes(currentValue)) {
        rankSelect.value = '';
        suitSelect.value = '';
    }
}

// Calcula probabilidades head-to-head
function calculateHeadToHead(isAuto = false) {
    const resultsDiv = document.getElementById('headToHeadResults');
    
    // Obtém as cartas selecionadas
    const playerCard1Rank = document.getElementById('playerCard1Rank').value;
    const playerCard1Suit = document.getElementById('playerCard1Suit').value;
    const playerCard2Rank = document.getElementById('playerCard2Rank').value;
    const playerCard2Suit = document.getElementById('playerCard2Suit').value;
    
    const opponentCard1Rank = document.getElementById('opponentCard1Rank').value;
    const opponentCard1Suit = document.getElementById('opponentCard1Suit').value;
    const opponentCard2Rank = document.getElementById('opponentCard2Rank').value;
    const opponentCard2Suit = document.getElementById('opponentCard2Suit').value;
    
    // Valida se todas as cartas foram selecionadas
    if (!playerCard1Rank || !playerCard1Suit || !playerCard2Rank || !playerCard2Suit ||
        !opponentCard1Rank || !opponentCard1Suit || !opponentCard2Rank || !opponentCard2Suit) {
        // Se for cálculo automático, apenas esconde os resultados
        if (isAuto) {
            resultsDiv.style.display = 'none';
            return;
        }
        alert('Por favor, selecione todas as 4 cartas (2 suas + 2 do adversário)');
        return;
    }
    
    // Obtém cartas comunitárias
    const communityCards = [];
    for (let i = 1; i <= 5; i++) {
        const rank = document.getElementById(`communityCard${i}Rank`)?.value;
        const suit = document.getElementById(`communityCard${i}Suit`)?.value;
        if (rank && suit) {
            communityCards.push({ rank, suit });
        }
    }
    
    // Verifica duplicatas
    const playerCard1Str = `${playerCard1Rank}${playerCard1Suit}`;
    const playerCard2Str = `${playerCard2Rank}${playerCard2Suit}`;
    const opponentCard1Str = `${opponentCard1Rank}${opponentCard1Suit}`;
    const opponentCard2Str = `${opponentCard2Rank}${opponentCard2Suit}`;
    
    const allCards = [playerCard1Str, playerCard2Str, opponentCard1Str, opponentCard2Str];
    communityCards.forEach(card => {
        allCards.push(`${card.rank}${card.suit}`);
    });
    
    const uniqueCards = new Set(allCards);
    if (uniqueCards.size !== allCards.length) {
        // Se for cálculo automático, apenas esconde os resultados
        if (isAuto) {
            resultsDiv.style.display = 'none';
            return;
        }
        alert('Erro: Cartas duplicadas detectadas. Por favor, selecione cartas diferentes.');
        return;
    }
    
    // Converte para objetos de carta
    const playerCards = [
        { rank: playerCard1Rank, suit: playerCard1Suit },
        { rank: playerCard2Rank, suit: playerCard2Suit }
    ];
    const opponentCards = [
        { rank: opponentCard1Rank, suit: opponentCard1Suit },
        { rank: opponentCard2Rank, suit: opponentCard2Suit }
    ];
    
    // Cálculo automático, não precisa de botão
    
    // Mostra indicador de loading
    let loadingEl = document.getElementById('headToHeadLoading');
    if (!loadingEl) {
        loadingEl = document.createElement('div');
        loadingEl.id = 'headToHeadLoading';
        loadingEl.style.cssText = 'text-align: center; padding: 20px; color: var(--text-secondary); font-size: 1.1em;';
        loadingEl.innerHTML = '🔄 Calculando probabilidades...';
    }
    loadingEl.style.display = 'block';
    
    resultsDiv.style.display = 'block';
    
    // Garante que o loading aparece antes dos resultados
    const comparisonDiv = resultsDiv.querySelector('.results-comparison');
    if (comparisonDiv && comparisonDiv.previousSibling !== loadingEl) {
        resultsDiv.insertBefore(loadingEl, comparisonDiv);
    } else if (!comparisonDiv && !loadingEl.parentNode) {
        resultsDiv.appendChild(loadingEl);
    }
    
    // Calcula em um timeout para não travar a UI
    setTimeout(() => {
        // Ajusta número de simulações baseado no número de cartas comunitárias
        // Mais cartas comunitárias = menos simulações necessárias
        let simulations = 50000;
        if (communityCards.length >= 3) simulations = 30000;
        if (communityCards.length >= 4) simulations = 20000;
        if (communityCards.length === 5) simulations = 10000;
        
        const results = pokerEngine.calculateHeadToHead(playerCards, opponentCards, communityCards, simulations);
        
        // Remove loading indicator
        const loadingEl = document.getElementById('headToHeadLoading');
        if (loadingEl) loadingEl.remove();
        
        // Exibe os resultados
        displayHeadToHeadResults(results, playerCards, opponentCards, communityCards);
        
        // Cálculo automático, não precisa reabilitar botão
    }, 100);
}

// Exibe os resultados do head-to-head
function displayHeadToHeadResults(results, playerCards, opponentCards, communityCards = []) {
    // Atualiza cartas exibidas
    let playerCardsText = `${playerCards[0].rank}${playerCards[0].suit} ${playerCards[1].rank}${playerCards[1].suit}`;
    let opponentCardsText = `${opponentCards[0].rank}${opponentCards[0].suit} ${opponentCards[1].rank}${opponentCards[1].suit}`;
    
    // Adiciona informações sobre cartas comunitárias se existirem
    if (communityCards.length > 0) {
        const communityText = communityCards.map(c => `${c.rank}${c.suit}`).join(' ');
        playerCardsText += ` | ${communityText}`;
        opponentCardsText += ` | ${communityText}`;
    }
    
    document.getElementById('playerResultCards').textContent = playerCardsText;
    document.getElementById('opponentResultCards').textContent = opponentCardsText;
    
    // Atualiza probabilidades
    document.getElementById('playerWinProb').textContent = `${results.playerWinProb.toFixed(2)}%`;
    document.getElementById('opponentWinProb').textContent = `${results.opponentWinProb.toFixed(2)}%`;
    document.getElementById('tieHeadToHeadProb').textContent = `${results.tieProb.toFixed(2)}%`;
    
    // Atualiza barras de progresso
    document.getElementById('playerWinProgress').style.width = `${results.playerWinProb}%`;
    document.getElementById('opponentWinProgress').style.width = `${results.opponentWinProb}%`;
    document.getElementById('tieHeadToHeadProgress').style.width = `${results.tieProb}%`;
}

