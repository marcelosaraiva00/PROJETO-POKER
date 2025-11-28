<<<<<<< HEAD
# PROJETO-POKER
Sistema para calculo de possiveis mãos em uma mesa de poker
=======
# 🃏 Calculadora de Probabilidades - Poker

Sistema interativo para calcular probabilidades de vitória em uma mão de Texas Hold'em Poker.

## 🎯 Funcionalidades

- **Mesa de Poker Visual**: Interface com mesa circular mostrando até 9 lugares
- **Seleção de Posição**: Indique em qual lugar da mesa você está sentado
- **Entrada de Cartas**: Informe suas duas cartas (hole cards)
- **Cartas Comunitárias**: Adicione as cartas do flop, turn e river quando disponíveis
- **Cálculo de Probabilidades**: 
  - Probabilidade de vencer a mão
  - Probabilidade de empate
  - Melhor mão possível com suas cartas

## 🚀 Como Usar

1. **Abra o arquivo `index.html` no seu navegador**

2. **Configure a Mesa**:
   - Selecione sua posição na mesa (1-9)
   - Informe quantos jogadores estão na mesa (2-9)

3. **Informe Suas Cartas**:
   - Selecione o naipe e valor da primeira carta
   - Selecione o naipe e valor da segunda carta

4. **Adicione Cartas Comunitárias** (opcional):
   - Selecione as cartas do flop (3 cartas)
   - Adicione o turn (4ª carta) se já foi revelado
   - Adicione o river (5ª carta) se já foi revelado

5. **Calcule as Probabilidades**:
   - Clique no botão "Calcular Probabilidades"
   - O sistema realizará 10.000 simulações para calcular suas chances

## 📊 Como Funciona

O sistema utiliza **Simulação Monte Carlo** para calcular as probabilidades:

1. Remove suas cartas e as cartas comunitárias conhecidas do baralho
2. Distribui cartas aleatórias para os oponentes
3. Completa as cartas comunitárias faltantes aleatoriamente
4. Avalia todas as mãos e determina o vencedor
5. Repete o processo 10.000 vezes
6. Calcula a porcentagem de vitórias e empates

## 🎴 Avaliação de Mãos

O sistema reconhece todas as mãos padrão do poker:

- **Royal Flush**: A-K-Q-J-10 do mesmo naipe
- **Straight Flush**: Sequência do mesmo naipe
- **Four of a Kind**: Quatro cartas do mesmo valor
- **Full House**: Três de um tipo + um par
- **Flush**: Cinco cartas do mesmo naipe
- **Straight**: Sequência de valores diferentes
- **Three of a Kind**: Três cartas do mesmo valor
- **Two Pair**: Dois pares diferentes
- **One Pair**: Um par
- **High Card**: Carta mais alta

## 🛠️ Tecnologias Utilizadas

- HTML5
- CSS3 (com gradientes e animações)
- JavaScript (ES6+)
- Algoritmo de avaliação de mãos de poker
- Simulação Monte Carlo

## 📝 Notas

- As probabilidades são calculadas assumindo que os oponentes têm cartas aleatórias
- O cálculo não considera estratégia ou comportamento dos jogadores
- Para resultados mais precisos, adicione as cartas comunitárias quando disponíveis
- O sistema funciona melhor com pelo menos o flop revelado

## 🎮 Exemplo de Uso

1. Você está na posição 3 de uma mesa com 6 jogadores
2. Suas cartas: A♠ K♠
3. Flop: Q♠ J♠ 10♣
4. O sistema calculará suas chances considerando:
   - Você tem um Straight Flush possível
   - 5 oponentes com cartas aleatórias
   - Turn e River ainda não revelados

---

Desenvolvido para auxiliar jogadores de poker a tomar decisões mais informadas! 🎰


>>>>>>> 6bb0f0a (Primeira versão do sistema)

