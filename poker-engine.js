// Engine de avaliação de mãos de poker

class PokerEngine {
    constructor() {
        this.ranks = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
        this.suits = ['♠', '♥', '♦', '♣'];
        this.handRankings = {
            'Royal Flush': 10,
            'Straight Flush': 9,
            'Four of a Kind': 8,
            'Full House': 7,
            'Flush': 6,
            'Straight': 5,
            'Three of a Kind': 4,
            'Two Pair': 3,
            'One Pair': 2,
            'High Card': 1
        };
    }

    // Converte uma carta para formato numérico
    cardToValue(card) {
        const rank = card.rank;
        if (rank === 'A') return 14;
        if (rank === 'K') return 13;
        if (rank === 'Q') return 12;
        if (rank === 'J') return 11;
        return parseInt(rank);
    }

    // Cria um baralho completo
    createDeck() {
        const deck = [];
        for (const suit of this.suits) {
            for (const rank of this.ranks) {
                deck.push({ rank, suit });
            }
        }
        return this.shuffleDeck(deck);
    }

    // Embaralha o baralho
    shuffleDeck(deck) {
        const shuffled = [...deck];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    // Remove cartas conhecidas do baralho
    removeKnownCards(deck, knownCards) {
        return deck.filter(card => {
            return !knownCards.some(known => 
                known.rank === card.rank && known.suit === card.suit
            );
        });
    }

    // Avalia a melhor mão de 5 cartas
    evaluateHand(cards) {
        if (cards.length < 5) return null;

        // Gera todas as combinações de 5 cartas
        const combinations = this.getCombinations(cards, 5);
        let bestHand = null;
        let bestRank = 0;
        let bestCombo = null;

        for (const combo of combinations) {
            const evaluation = this.evaluateFiveCards(combo);
            if (evaluation.rank > bestRank) {
                bestRank = evaluation.rank;
                bestHand = evaluation;
                bestCombo = combo;
            } else if (evaluation.rank === bestRank) {
                // Compara kickers se o rank for igual
                if (this.compareHands(evaluation, bestHand) > 0) {
                    bestHand = evaluation;
                    bestCombo = combo;
                }
            }
        }

        if (bestHand && bestCombo) {
            bestHand.cards = bestCombo;
        }

        return bestHand;
    }

    // Gera combinações de n elementos de um array
    getCombinations(arr, n) {
        if (n === 1) return arr.map(x => [x]);
        if (n === arr.length) return [arr];
        
        const combinations = [];
        for (let i = 0; i <= arr.length - n; i++) {
            const head = arr[i];
            const tailCombos = this.getCombinations(arr.slice(i + 1), n - 1);
            for (const combo of tailCombos) {
                combinations.push([head, ...combo]);
            }
        }
        return combinations;
    }

    // Avalia exatamente 5 cartas
    evaluateFiveCards(cards) {
        const sorted = [...cards].sort((a, b) => this.cardToValue(a) - this.cardToValue(b));
        const values = sorted.map(c => this.cardToValue(c));
        const suits = sorted.map(c => c.suit);

        const isFlush = suits.every(s => s === suits[0]);
        const isStraight = this.isStraight(values);

        // Royal Flush
        if (isFlush && isStraight && values[0] === 10) {
            return { rank: this.handRankings['Royal Flush'], name: 'Royal Flush', kickers: values };
        }

        // Straight Flush
        if (isFlush && isStraight) {
            return { rank: this.handRankings['Straight Flush'], name: 'Straight Flush', kickers: values };
        }

        // Four of a Kind
        const fourKind = this.getNOfAKind(values, 4);
        if (fourKind) {
            return { rank: this.handRankings['Four of a Kind'], name: 'Four of a Kind', kickers: [fourKind, ...values.filter(v => v !== fourKind)] };
        }

        // Full House
        const threeKind = this.getNOfAKind(values, 3);
        const pair = this.getNOfAKind(values.filter(v => v !== threeKind), 2);
        if (threeKind && pair) {
            return { rank: this.handRankings['Full House'], name: 'Full House', kickers: [threeKind, pair] };
        }

        // Flush
        if (isFlush) {
            return { rank: this.handRankings['Flush'], name: 'Flush', kickers: values.reverse() };
        }

        // Straight
        if (isStraight) {
            return { rank: this.handRankings['Straight'], name: 'Straight', kickers: values };
        }

        // Three of a Kind
        if (threeKind) {
            return { rank: this.handRankings['Three of a Kind'], name: 'Three of a Kind', kickers: [threeKind, ...values.filter(v => v !== threeKind).reverse()] };
        }

        // Two Pair
        const pairs = this.getPairs(values);
        if (pairs.length === 2) {
            const kickers = values.filter(v => !pairs.includes(v));
            return { rank: this.handRankings['Two Pair'], name: 'Two Pair', kickers: [...pairs.sort((a, b) => b - a), ...kickers] };
        }

        // One Pair
        if (pairs.length === 1) {
            const kickers = values.filter(v => v !== pairs[0]).reverse();
            return { rank: this.handRankings['One Pair'], name: 'One Pair', kickers: [pairs[0], ...kickers] };
        }

        // High Card
        return { rank: this.handRankings['High Card'], name: 'High Card', kickers: values.reverse() };
    }

    // Verifica se é uma sequência
    isStraight(values) {
        // Verifica sequência normal
        for (let i = 1; i < values.length; i++) {
            if (values[i] !== values[i - 1] + 1) {
                // Verifica sequência com Ás baixo (A-2-3-4-5)
                if (values[0] === 2 && values[1] === 3 && values[2] === 4 && 
                    values[3] === 5 && values[4] === 14) {
                    return true;
                }
                return false;
            }
        }
        return true;
    }

    // Encontra N cartas do mesmo valor
    getNOfAKind(values, n) {
        const counts = {};
        for (const val of values) {
            counts[val] = (counts[val] || 0) + 1;
            if (counts[val] === n) return val;
        }
        return null;
    }

    // Encontra todos os pares
    getPairs(values) {
        const counts = {};
        const pairs = [];
        for (const val of values) {
            counts[val] = (counts[val] || 0) + 1;
            if (counts[val] === 2 && !pairs.includes(val)) {
                pairs.push(val);
            }
        }
        return pairs;
    }

    // Compara duas mãos
    compareHands(hand1, hand2) {
        if (hand1.rank !== hand2.rank) {
            return hand1.rank - hand2.rank;
        }

        for (let i = 0; i < Math.max(hand1.kickers.length, hand2.kickers.length); i++) {
            const k1 = hand1.kickers[i] || 0;
            const k2 = hand2.kickers[i] || 0;
            if (k1 !== k2) {
                return k1 - k2;
            }
        }
        return 0;
    }

    // Simula uma mão completa
    simulateHand(playerCards, communityCards, remainingDeck, numOpponents) {
        // Distribui cartas para os oponentes
        const opponentHands = [];
        let deck = [...remainingDeck];

        for (let i = 0; i < numOpponents; i++) {
            if (deck.length < 2) break;
            const card1 = deck.shift();
            const card2 = deck.shift();
            opponentHands.push([card1, card2]);
        }

        // Completa as cartas comunitárias se necessário
        let finalCommunity = [...communityCards];
        while (finalCommunity.length < 5 && deck.length > 0) {
            finalCommunity.push(deck.shift());
        }

        // Avalia a mão do jogador
        const playerHand = this.evaluateHand([...playerCards, ...finalCommunity]);

        // Avalia as mãos dos oponentes
        const opponentEvaluations = opponentHands.map(oppCards => 
            this.evaluateHand([...oppCards, ...finalCommunity])
        ).filter(h => h !== null);

        // Determina o vencedor
        let isWinner = true;
        let isTie = false;

        for (const oppHand of opponentEvaluations) {
            const comparison = this.compareHands(playerHand, oppHand);
            if (comparison < 0) {
                isWinner = false;
                break;
            } else if (comparison === 0) {
                isTie = true;
            }
        }

        return {
            win: isWinner && !isTie,
            tie: isTie && isWinner,
            playerHand: playerHand
        };
    }

    // Calcula probabilidades usando simulação Monte Carlo
    calculateProbabilities(playerCards, communityCards, numOpponents, simulations = 10000) {
        if (playerCards.length < 2) {
            return { winProb: 0, tieProb: 0, bestHand: null };
        }

        // Cria baralho e remove cartas conhecidas
        const fullDeck = this.createDeck();
        const knownCards = [...playerCards, ...communityCards];
        const remainingDeck = this.removeKnownCards(fullDeck, knownCards);

        let wins = 0;
        let ties = 0;
        let bestHandName = null;

        for (let i = 0; i < simulations; i++) {
            const shuffledDeck = this.shuffleDeck(remainingDeck);
            const result = this.simulateHand(playerCards, communityCards, shuffledDeck, numOpponents);
            
            if (result.win) wins++;
            if (result.tie) ties++;
            
            if (result.playerHand && (!bestHandName || result.playerHand.rank > this.handRankings[bestHandName])) {
                bestHandName = result.playerHand.name;
            }
        }

        // Avalia a melhor mão atual se houver cartas comunitárias suficientes
        if (communityCards.length >= 3) {
            const currentHand = this.evaluateHand([...playerCards, ...communityCards]);
            if (currentHand && (!bestHandName || currentHand.rank >= this.handRankings[bestHandName])) {
                bestHandName = currentHand.name;
            }
        }

        return {
            winProb: (wins / simulations) * 100,
            tieProb: (ties / simulations) * 100,
            bestHand: bestHandName || 'Aguardando cartas...'
        };
    }

    // Calcula probabilidades head-to-head entre duas mãos específicas
    calculateHeadToHead(playerCards, opponentCards, communityCards = [], simulations = 50000) {
        if (playerCards.length !== 2 || opponentCards.length !== 2) {
            return { 
                playerWinProb: 0, 
                opponentWinProb: 0, 
                tieProb: 0,
                playerBestHand: null,
                opponentBestHand: null
            };
        }

        // Verifica se há cartas duplicadas
        const allKnownCards = [...playerCards, ...opponentCards, ...communityCards];
        const cardStrings = allKnownCards.map(c => `${c.rank}${c.suit}`);
        const uniqueCards = new Set(cardStrings);
        if (cardStrings.length !== uniqueCards.size) {
            return { 
                playerWinProb: 0, 
                opponentWinProb: 0, 
                tieProb: 0,
                playerBestHand: null,
                opponentBestHand: null,
                error: 'Cartas duplicadas detectadas'
            };
        }

        // Cria baralho e remove cartas conhecidas
        const fullDeck = this.createDeck();
        const knownCards = [...playerCards, ...opponentCards, ...communityCards];
        const remainingDeck = this.removeKnownCards(fullDeck, knownCards);

        let playerWins = 0;
        let opponentWins = 0;
        let ties = 0;
        let playerBestHandName = null;
        let opponentBestHandName = null;

        // Simula diferentes distribuições de cartas comunitárias
        for (let i = 0; i < simulations; i++) {
            // Embaralha o baralho restante
            const shuffledDeck = this.shuffleDeck(remainingDeck);
            
            // Completa as cartas comunitárias até 5
            let finalCommunity = [...communityCards];
            let deckIndex = 0;
            while (finalCommunity.length < 5 && deckIndex < shuffledDeck.length) {
                finalCommunity.push(shuffledDeck[deckIndex]);
                deckIndex++;
            }

            // Avalia a mão do jogador
            const playerHand = this.evaluateHand([...playerCards, ...finalCommunity]);
            
            // Avalia a mão do adversário
            const opponentHand = this.evaluateHand([...opponentCards, ...finalCommunity]);

            if (!playerHand || !opponentHand) continue;

            // Compara as mãos
            const comparison = this.compareHands(playerHand, opponentHand);

            if (comparison > 0) {
                // Jogador vence
                playerWins++;
            } else if (comparison < 0) {
                // Adversário vence
                opponentWins++;
            } else {
                // Empate
                ties++;
            }

            // Mantém registro da melhor mão de cada um
            if (!playerBestHandName || playerHand.rank > this.handRankings[playerBestHandName]) {
                playerBestHandName = playerHand.name;
            }
            if (!opponentBestHandName || opponentHand.rank > this.handRankings[opponentBestHandName]) {
                opponentBestHandName = opponentHand.name;
            }
        }

        return {
            playerWinProb: (playerWins / simulations) * 100,
            opponentWinProb: (opponentWins / simulations) * 100,
            tieProb: (ties / simulations) * 100,
            playerBestHand: playerBestHandName || 'Aguardando...',
            opponentBestHand: opponentBestHandName || 'Aguardando...'
        };
    }
}

