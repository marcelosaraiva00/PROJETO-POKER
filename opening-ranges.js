// Sistema de Ranges de Abertura por Posição (GTO-based)
// 
// BASE TEÓRICA:
// Os ranges foram baseados em princípios gerais de GTO (Game Theory Optimal) para Texas Hold'em 6-max/9-max
// Baseado em estudos e referências de:
// - GTO solvers (como GTO Wizard, PioSolver)
// - Ranges típicos de abertura para cada posição
// - Progressão lógica: posições iniciais mais conservadoras, posições tardias mais agressivas
//
// LIMITAÇÕES:
// - Estes são ranges aproximados baseados em princípios gerais
// - Ranges GTO exatos variam com stack depth, blind structure, e número de jogadores
// - Para ranges 100% precisos, seria necessário usar um solver GTO real
//
// PERCENTUAIS DE REFERÊNCIA:
// - UTG: ~15% (muito conservador - apenas mãos premium)
// - UTG+1: ~18%
// - UTG+2: ~20%
// - MP: ~22%
// - MP+1: ~25%
// - HJ: ~28%
// - CO: ~30%
// - BTN: ~43% (mais agressivo - melhor posição)
// - SB: ~40% (similar ao BTN mas um pouco mais restrito)
// - BB: 0% (não abre, apenas defende)

class OpeningRanges {
    constructor(mode = 'moderado') {
        this.mode = mode;
        this.updateRanges(mode);
    }

    // Percentuais base por modo
    getPercentagesByMode() {
        const modes = {
            'conservador': {
                'UTG': 12,
                'UTG+1': 14,
                'UTG+2': 16,
                'MP': 18,
                'MP+1': 20,
                'HJ': 22,
                'CO': 25,
                'BTN': 35,
                'SB': 32,
                'BB': 0
            },
            'moderado': {
                'UTG': 15,
                'UTG+1': 18,
                'UTG+2': 20,
                'MP': 22,
                'MP+1': 25,
                'HJ': 28,
                'CO': 30,
                'BTN': 43,
                'SB': 40,
                'BB': 0
            },
            'agressivo': {
                'UTG': 18,
                'UTG+1': 22,
                'UTG+2': 25,
                'MP': 28,
                'MP+1': 32,
                'HJ': 35,
                'CO': 40,
                'BTN': 52,
                'SB': 48,
                'BB': 0
            }
        };
        return modes[this.mode] || modes['moderado'];
    }

    // Atualiza ranges baseado no modo
    updateRanges(mode) {
        this.mode = mode;
        const percentages = this.getPercentagesByMode();
        
        this.ranges = {
            'UTG': {
                percentage: percentages['UTG'],
                hands: this.generateRangeByPercentage('UTG', percentages['UTG'])
            },
            'UTG+1': {
                percentage: percentages['UTG+1'],
                hands: this.generateRangeByPercentage('UTG+1', percentages['UTG+1'])
            },
            'UTG+2': {
                percentage: percentages['UTG+2'],
                hands: this.generateRangeByPercentage('UTG+2', percentages['UTG+2'])
            },
            'MP': {
                percentage: percentages['MP'],
                hands: this.generateRangeByPercentage('MP', percentages['MP'])
            },
            'MP+1': {
                percentage: percentages['MP+1'],
                hands: this.generateRangeByPercentage('MP+1', percentages['MP+1'])
            },
            'HJ': {
                percentage: percentages['HJ'],
                hands: this.generateRangeByPercentage('HJ', percentages['HJ'])
            },
            'CO': {
                percentage: percentages['CO'],
                hands: this.generateRangeByPercentage('CO', percentages['CO'])
            },
            'BTN': {
                percentage: percentages['BTN'],
                hands: this.generateRangeByPercentage('BTN', percentages['BTN'])
            },
            'SB': {
                percentage: percentages['SB'],
                hands: this.generateRangeByPercentage('SB', percentages['SB'])
            },
            'BB': {
                percentage: 0,
                hands: []
            }
        };
    }

    // Gera range baseado em porcentagem alvo
    generateRangeByPercentage(position, targetPercentage) {
        // Começa com range base moderado
        let baseRange = this.generateBaseRange(position);
        
        // Ajusta baseado no modo
        if (this.mode === 'conservador') {
            // Remove mãos mais fracas
            return this.filterRangeConservative(baseRange, position);
        } else if (this.mode === 'agressivo') {
            // Adiciona mãos mais fracas
            return this.expandRangeAggressive(baseRange, position);
        }
        
        return baseRange;
    }

    // Gera range base (moderado)
    generateBaseRange(position) {
        switch(position) {
            case 'UTG': return this.generateUTGRange();
            case 'UTG+1': return this.generateUTG1Range();
            case 'UTG+2': return this.generateUTG2Range();
            case 'MP': return this.generateMPRange();
            case 'MP+1': return this.generateMP1Range();
            case 'HJ': return this.generateHJRange();
            case 'CO': return this.generateCORange();
            case 'BTN': return this.generateBTNRange();
            case 'SB': return this.generateSBRange();
            default: return [];
        }
    }

    // Filtra range para modo conservador
    filterRangeConservative(baseRange, position) {
        // Remove mãos mais fracas do range base
        const ranks = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];
        
        return baseRange.filter(hand => {
            if (hand.isPair) {
                // Mantém apenas pares mais altos
                const pairValue = ranks.indexOf(hand.rank1);
                return pairValue <= 7; // Pares de 88 ou maiores
            }
            
            // Para suited, mantém apenas combinações mais fortes
            if (hand.suited) {
                const highRank = ranks.indexOf(hand.rank1);
                const lowRank = ranks.indexOf(hand.rank2);
                // Remove suited muito fracas
                if (highRank > 8 && lowRank > 8) return false; // Remove suited muito baixas
                return true;
            }
            
            // Para offsuit, mantém apenas premium
            if (hand.offsuit) {
                const highRank = ranks.indexOf(hand.rank1);
                const lowRank = ranks.indexOf(hand.rank2);
                // Mantém apenas offsuit premium (A e K altos)
                return highRank <= 1 || (highRank === 1 && lowRank <= 3);
            }
            
            return true;
        });
    }

    // Expande range para modo agressivo
    expandRangeAggressive(baseRange, position) {
        const ranks = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];
        const additional = [];
        
        // Adiciona mais mãos suited baixas
        for (let i = 0; i < ranks.length; i++) {
            for (let j = i + 1; j < ranks.length; j++) {
                // Adiciona suited conectadas baixas que não estão no range base
                if (j - i <= 3) { // Conectadas
                    const combo = { rank1: ranks[i], rank2: ranks[j], suited: true, offsuit: false, isPair: false };
                    if (!this.handInRange(baseRange, combo)) {
                        additional.push(combo);
                    }
                }
            }
        }
        
        // Adiciona mais offsuit
        const additionalOffsuit = [
            { rank1: 'A', rank2: '4', suited: false, offsuit: true, isPair: false },
            { rank1: 'A', rank2: '3', suited: false, offsuit: true, isPair: false },
            { rank1: 'A', rank2: '2', suited: false, offsuit: true, isPair: false },
            { rank1: 'K', rank2: '9', suited: false, offsuit: true, isPair: false },
            { rank1: 'K', rank2: '8', suited: false, offsuit: true, isPair: false },
            { rank1: 'K', rank2: '7', suited: false, offsuit: true, isPair: false },
            { rank1: 'K', rank2: '6', suited: false, offsuit: true, isPair: false },
            { rank1: 'K', rank2: '5', suited: false, offsuit: true, isPair: false },
            { rank1: 'Q', rank2: '9', suited: false, offsuit: true, isPair: false },
            { rank1: 'Q', rank2: '8', suited: false, offsuit: true, isPair: false },
            { rank1: 'J', rank2: '9', suited: false, offsuit: true, isPair: false },
            { rank1: 'T', rank2: '9', suited: false, offsuit: true, isPair: false },
            { rank1: '9', rank2: '8', suited: false, offsuit: true, isPair: false },
            { rank1: '8', rank2: '7', suited: false, offsuit: true, isPair: false },
            { rank1: '7', rank2: '6', suited: false, offsuit: true, isPair: false },
            { rank1: '6', rank2: '5', suited: false, offsuit: true, isPair: false },
            { rank1: '5', rank2: '4', suited: false, offsuit: true, isPair: false }
        ];
        
        additionalOffsuit.forEach(hand => {
            if (!this.handInRange(baseRange, hand)) {
                additional.push(hand);
            }
        });
        
        return [...baseRange, ...additional];
    }

    // Verifica se uma mão está no range
    handInRange(range, hand) {
        return range.some(h => 
            h.rank1 === hand.rank1 && 
            h.rank2 === hand.rank2 && 
            h.suited === hand.suited && 
            h.offsuit === hand.offsuit && 
            h.isPair === hand.isPair
        );
    }

    // Gera range para UTG (muito conservador - ~15%)
    generateUTGRange() {
        const hands = [];
        const ranks = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];
        
        // Pares premium (todos os pares de 22 até AA)
        for (let i = 0; i < 13; i++) {
            hands.push({ rank1: ranks[i], rank2: ranks[i], suited: false, offsuit: false, isPair: true });
        }
        
        // Mãos premium suited
        const premiumSuited = [
            'AK', 'AQ', 'AJ', 'AT', 'A9', 'A8', 'A7', 'A6', 'A5', 'A4', 'A3', 'A2',
            'KQ', 'KJ', 'KT', 'K9',
            'QJ', 'QT', 'Q9',
            'JT', 'J9',
            'T9', '98'
        ];
        
        premiumSuited.forEach(combo => {
            const rank1 = combo[0];
            const rank2 = combo[1];
            // Garante ordem correta (maior primeiro)
            const rank1Index = ranks.indexOf(rank1);
            const rank2Index = ranks.indexOf(rank2);
            if (rank1Index < rank2Index) {
                hands.push({ rank1: rank1, rank2: rank2, suited: true, offsuit: false, isPair: false });
            } else {
                hands.push({ rank1: rank2, rank2: rank1, suited: true, offsuit: false, isPair: false });
            }
        });
        
        // Mãos premium offsuit
        const premiumOffsuit = ['AK', 'AQ', 'AJ', 'AT', 'KQ', 'KJ'];
        premiumOffsuit.forEach(combo => {
            const rank1 = combo[0];
            const rank2 = combo[1];
            const rank1Index = ranks.indexOf(rank1);
            const rank2Index = ranks.indexOf(rank2);
            if (rank1Index < rank2Index) {
                hands.push({ rank1: rank1, rank2: rank2, suited: false, offsuit: true, isPair: false });
            } else {
                hands.push({ rank1: rank2, rank2: rank1, suited: false, offsuit: true, isPair: false });
            }
        });
        
        return hands;
    }

    // Gera range para UTG+1 (~18%)
    generateUTG1Range() {
        const utg = this.generateUTGRange();
        const additional = [
            { rank1: 'A', rank2: '6', suited: true, offsuit: false },
            { rank1: 'A', rank2: '5', suited: true, offsuit: false },
            { rank1: 'K', rank2: '8', suited: true, offsuit: false },
            { rank1: 'Q', rank2: '8', suited: true, offsuit: false },
            { rank1: 'J', rank2: '8', suited: true, offsuit: false },
            { rank1: 'T', rank2: '8', suited: true, offsuit: false },
            { rank1: '9', rank2: '7', suited: true, offsuit: false },
            { rank1: '8', rank2: '7', suited: true, offsuit: false },
            { rank1: 'A', rank2: 'J', suited: false, offsuit: true }
        ];
        return [...utg, ...additional];
    }

    // Gera range para UTG+2 (~20%)
    generateUTG2Range() {
        const utg1 = this.generateUTG1Range();
        const additional = [
            { rank1: 'A', rank2: '4', suited: true, offsuit: false },
            { rank1: 'A', rank2: '3', suited: true, offsuit: false },
            { rank1: 'K', rank2: '7', suited: true, offsuit: false },
            { rank1: 'Q', rank2: '7', suited: true, offsuit: false },
            { rank1: 'J', rank2: '7', suited: true, offsuit: false },
            { rank1: 'T', rank2: '7', suited: true, offsuit: false },
            { rank1: '9', rank2: '6', suited: true, offsuit: false },
            { rank1: '8', rank2: '6', suited: true, offsuit: false },
            { rank1: '7', rank2: '6', suited: true, offsuit: false },
            { rank1: 'A', rank2: 'T', suited: false, offsuit: true }
        ];
        return [...utg1, ...additional];
    }

    // Gera range para MP (~22%)
    generateMPRange() {
        const utg2 = this.generateUTG2Range();
        const additional = [
            { rank1: 'A', rank2: '2', suited: true, offsuit: false },
            { rank1: 'K', rank2: '6', suited: true, offsuit: false },
            { rank1: 'K', rank2: '5', suited: true, offsuit: false },
            { rank1: 'Q', rank2: '6', suited: true, offsuit: false },
            { rank1: 'J', rank2: '6', suited: true, offsuit: false },
            { rank1: 'T', rank2: '6', suited: true, offsuit: false },
            { rank1: '9', rank2: '5', suited: true, offsuit: false },
            { rank1: '8', rank2: '5', suited: true, offsuit: false },
            { rank1: '7', rank2: '5', suited: true, offsuit: false },
            { rank1: '6', rank2: '5', suited: true, offsuit: false },
            { rank1: '5', rank2: '4', suited: true, offsuit: false },
            { rank1: 'K', rank2: '9', suited: false, offsuit: true }
        ];
        return [...utg2, ...additional];
    }

    // Gera range para MP+1 (~25%)
    generateMP1Range() {
        const mp = this.generateMPRange();
        const additional = [
            { rank1: 'K', rank2: '4', suited: true, offsuit: false },
            { rank1: 'K', rank2: '3', suited: true, offsuit: false },
            { rank1: 'Q', rank2: '5', suited: true, offsuit: false },
            { rank1: 'J', rank2: '5', suited: true, offsuit: false },
            { rank1: 'T', rank2: '5', suited: true, offsuit: false },
            { rank1: '9', rank2: '4', suited: true, offsuit: false },
            { rank1: '8', rank2: '4', suited: true, offsuit: false },
            { rank1: '7', rank2: '4', suited: true, offsuit: false },
            { rank1: '6', rank2: '4', suited: true, offsuit: false },
            { rank1: '5', rank2: '3', suited: true, offsuit: false },
            { rank1: '4', rank2: '3', suited: true, offsuit: false },
            { rank1: 'Q', rank2: '9', suited: false, offsuit: true },
            { rank1: 'J', rank2: '9', suited: false, offsuit: true }
        ];
        return [...mp, ...additional];
    }

    // Gera range para HJ (~28%)
    generateHJRange() {
        const mp1 = this.generateMP1Range();
        const additional = [
            { rank1: 'K', rank2: '2', suited: true, offsuit: false },
            { rank1: 'Q', rank2: '4', suited: true, offsuit: false },
            { rank1: 'Q', rank2: '3', suited: true, offsuit: false },
            { rank1: 'J', rank2: '4', suited: true, offsuit: false },
            { rank1: 'T', rank2: '4', suited: true, offsuit: false },
            { rank1: '9', rank2: '3', suited: true, offsuit: false },
            { rank1: '8', rank2: '3', suited: true, offsuit: false },
            { rank1: '7', rank2: '3', suited: true, offsuit: false },
            { rank1: '6', rank2: '3', suited: true, offsuit: false },
            { rank1: '5', rank2: '2', suited: true, offsuit: false },
            { rank1: '4', rank2: '2', suited: true, offsuit: false },
            { rank1: '3', rank2: '2', suited: true, offsuit: false },
            { rank1: 'T', rank2: '9', suited: false, offsuit: true },
            { rank1: '9', rank2: '8', suited: false, offsuit: true }
        ];
        return [...mp1, ...additional];
    }

    // Gera range para CO (~30%)
    generateCORange() {
        const hj = this.generateHJRange();
        const additional = [
            { rank1: 'Q', rank2: '2', suited: true, offsuit: false },
            { rank1: 'J', rank2: '3', suited: true, offsuit: false },
            { rank1: 'J', rank2: '2', suited: true, offsuit: false },
            { rank1: 'T', rank2: '3', suited: true, offsuit: false },
            { rank1: 'T', rank2: '2', suited: true, offsuit: false },
            { rank1: '9', rank2: '2', suited: true, offsuit: false },
            { rank1: '8', rank2: '2', suited: true, offsuit: false },
            { rank1: '7', rank2: '2', suited: true, offsuit: false },
            { rank1: '6', rank2: '2', suited: true, offsuit: false },
            { rank1: 'A', rank2: '9', suited: false, offsuit: true },
            { rank1: 'A', rank2: '8', suited: false, offsuit: true },
            { rank1: 'A', rank2: '7', suited: false, offsuit: true },
            { rank1: 'A', rank2: '6', suited: false, offsuit: true },
            { rank1: 'A', rank2: '5', suited: false, offsuit: true },
            { rank1: 'K', rank2: 'T', suited: false, offsuit: true },
            { rank1: 'Q', rank2: 'T', suited: false, offsuit: true }
        ];
        return [...hj, ...additional];
    }

    // Gera range para BTN (~43% - mais agressivo)
    generateBTNRange() {
        const co = this.generateCORange();
        const additional = [
            { rank1: '5', rank2: '2', suited: true, offsuit: false },
            { rank1: '4', rank2: '2', suited: true, offsuit: false },
            { rank1: '3', rank2: '2', suited: true, offsuit: false },
            { rank1: 'A', rank2: '4', suited: false, offsuit: true },
            { rank1: 'A', rank2: '3', suited: false, offsuit: true },
            { rank1: 'A', rank2: '2', suited: false, offsuit: true },
            { rank1: 'K', rank2: '9', suited: false, offsuit: true },
            { rank1: 'K', rank2: '8', suited: false, offsuit: true },
            { rank1: 'K', rank2: '7', suited: false, offsuit: true },
            { rank1: 'K', rank2: '6', suited: false, offsuit: true },
            { rank1: 'K', rank2: '5', suited: false, offsuit: true },
            { rank1: 'Q', rank2: '8', suited: false, offsuit: true },
            { rank1: 'Q', rank2: '7', suited: false, offsuit: true },
            { rank1: 'Q', rank2: '6', suited: false, offsuit: true },
            { rank1: 'J', rank2: '8', suited: false, offsuit: true },
            { rank1: 'J', rank2: '7', suited: false, offsuit: true },
            { rank1: 'J', rank2: '6', suited: false, offsuit: true },
            { rank1: 'T', rank2: '8', suited: false, offsuit: true },
            { rank1: 'T', rank2: '7', suited: false, offsuit: true },
            { rank1: '9', rank2: '7', suited: false, offsuit: true },
            { rank1: '9', rank2: '6', suited: false, offsuit: true },
            { rank1: '8', rank2: '7', suited: false, offsuit: true },
            { rank1: '8', rank2: '6', suited: false, offsuit: true },
            { rank1: '7', rank2: '6', suited: false, offsuit: true },
            { rank1: '6', rank2: '5', suited: false, offsuit: true },
            { rank1: '5', rank2: '4', suited: false, offsuit: true }
        ];
        return [...co, ...additional];
    }

    // Gera range para SB (~40%)
    generateSBRange() {
        const btn = this.generateBTNRange();
        // SB tem range similar ao BTN mas um pouco mais restrito
        // Remove algumas mãos offsuit mais fracas
        return btn.filter(hand => {
            // Remove algumas mãos offsuit muito fracas
            if (hand.offsuit) {
                const weakOffsuit = ['A2o', 'A3o', 'A4o', 'K5o', 'K6o', 'Q6o', 'Q7o', 'J6o', 'J7o', 'T7o', '96o', '86o', '76o', '65o', '54o'];
                const handStr = `${hand.rank1}${hand.rank2}o`;
                return !weakOffsuit.includes(handStr);
            }
            return true;
        });
    }

    // Normaliza rank (T = 10)
    normalizeRank(rank) {
        if (rank === '10' || rank === 'T') return 'T';
        return rank;
    }

    // Verifica se uma mão está no range
    isInRange(card1, card2, position) {
        if (!position || position === 'BB') {
            return { inRange: false, reason: 'BB não abre, apenas defende' };
        }

        const range = this.ranges[position];
        if (!range) {
            return { inRange: false, reason: 'Posição não encontrada' };
        }

        const rank1 = this.normalizeRank(card1.rank);
        const rank2 = this.normalizeRank(card2.rank);
        const isPair = rank1 === rank2;
        const isSuited = !isPair && card1.suit === card2.suit;
        const isOffsuit = !isPair && !isSuited;

        // Ordena ranks (maior primeiro)
        const ranks = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];
        const rank1Index = ranks.indexOf(rank1);
        const rank2Index = ranks.indexOf(rank2);
        const highRank = rank1Index < rank2Index ? rank1 : rank2;
        const lowRank = rank1Index < rank2Index ? rank2 : rank1;

        // Verifica se está no range
        for (const hand of range.hands) {
            if (isPair) {
                if (hand.isPair && hand.rank1 === rank1 && hand.rank2 === rank2) {
                    return { inRange: true, reason: `Par de ${rank1}s está no range de ${position} (${range.percentage}%)` };
                }
            } else if (isSuited) {
                if (!hand.isPair && hand.suited && 
                    ((hand.rank1 === highRank && hand.rank2 === lowRank) ||
                     (hand.rank1 === lowRank && hand.rank2 === highRank))) {
                    return { inRange: true, reason: `${highRank}${lowRank}s está no range de ${position} (${range.percentage}%)` };
                }
            } else if (isOffsuit) {
                if (!hand.isPair && hand.offsuit &&
                    ((hand.rank1 === highRank && hand.rank2 === lowRank) ||
                     (hand.rank1 === lowRank && hand.rank2 === highRank))) {
                    return { inRange: true, reason: `${highRank}${lowRank}o está no range de ${position} (${range.percentage}%)` };
                }
            }
        }

        return { 
            inRange: false, 
            reason: `Mão não está no range de abertura de ${position} (${range.percentage}% das mãos)` 
        };
    }

    // Obtém informações do range para uma posição
    getRangeInfo(position) {
        const range = this.ranges[position];
        if (!range) return null;
        
        return {
            percentage: range.percentage,
            totalHands: range.hands.length,
            position: position
        };
    }
}

