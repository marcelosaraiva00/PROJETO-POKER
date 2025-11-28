# 📊 Documentação dos Ranges de Abertura

## Base Teórica

Os ranges de abertura implementados neste sistema são baseados em **princípios gerais de GTO (Game Theory Optimal)** para Texas Hold'em Poker.

### Referências Utilizadas

1. **GTO Solvers**: Ranges calculados por ferramentas como:
   - GTO Wizard
   - PioSolver
   - Solver Poker

2. **Literatura de Poker**:
   - Estratégias padrão para 6-max e 9-max
   - Princípios de posicionamento no poker
   - Ranges de abertura pré-flop

### Percentuais por Posição

| Posição | Range % | Descrição |
|---------|---------|-----------|
| UTG | ~15% | Muito conservador - apenas mãos premium |
| UTG+1 | ~18% | Conservador - adiciona algumas mãos suited |
| UTG+2 | ~20% | Conservador - expande um pouco mais |
| MP | ~22% | Moderado - inclui mais mãos suited |
| MP+1 | ~25% | Moderado-agressivo |
| HJ | ~28% | Agressivo - muitas mãos suited |
| CO | ~30% | Muito agressivo - adiciona offsuit |
| BTN | ~43% | Mais agressivo - melhor posição |
| SB | ~40% | Similar ao BTN mas mais restrito |
| BB | 0% | Não abre, apenas defende |

### Princípios Aplicados

1. **Posição Inicial (UTG)**: Apenas mãos muito fortes
   - Todos os pares
   - Mãos suited premium (AKs, AQs, etc.)
   - Algumas offsuit premium (AKo, AQo, etc.)

2. **Posições Médias**: Progressivamente mais agressivas
   - Adiciona mãos suited conectadas
   - Adiciona mais combinações suited
   - Adiciona algumas offsuit

3. **Posições Tardias (CO/BTN)**: Muito agressivas
   - Muitas mãos suited (incluindo baixas)
   - Muitas offsuit
   - Mãos especulativas (pares baixos, suited conectadas)

### Estrutura dos Ranges

#### UTG (15%)
- **Pares**: Todos (22-AA)
- **Suited**: AKs até A2s, KQs até K9s, QJs até Q9s, JTs, J9s, T9s, 98s
- **Offsuit**: AKo, AQo, AJo, ATo, KQo, KJo

#### BTN (43%)
- **Pares**: Todos (22-AA)
- **Suited**: Quase todas as combinações suited
- **Offsuit**: Muitas combinações offsuit (exceto as muito fracas)

### Limitações Importantes

⚠️ **ATENÇÃO**: Estes ranges são **aproximações** baseadas em princípios gerais de GTO. 

**Ranges GTO exatos variam com:**
- Stack depth (profundidade de stack)
- Blind structure (estrutura de blinds)
- Número de jogadores (6-max vs 9-max)
- Antes (antes apostados)
- ICM em torneios

**Para ranges 100% precisos**, seria necessário:
- Usar um solver GTO real (GTO Wizard, PioSolver)
- Calcular ranges específicos para cada situação
- Ajustar dinamicamente baseado nas condições do jogo

### Melhorias Futuras

1. ✅ Integração com ranges de um solver GTO real
2. ✅ Ajuste dinâmico baseado em stack depth
3. ✅ Ranges específicos para 6-max vs 9-max
4. ✅ Ranges de 3-bet por posição
5. ✅ Ranges de defesa do BB

---

**Nota**: Este sistema foi desenvolvido para fins educacionais e de treinamento. Os ranges fornecidos são aproximações úteis, mas não substituem o estudo aprofundado com solvers GTO profissionais.


