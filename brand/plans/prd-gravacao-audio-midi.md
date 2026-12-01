# PRD: gravação de áudio e MIDI na DAW

**Estado:** suspenso em 01/12/2026, no mesmo dia em que foi escrito. Pela direção em
[rumo-do-produto.md](rumo-do-produto.md), gravação de instrumentos fica com o Reaper, e o NiX Studio entra lá
pelo Maestro. O documento fica como registro do que seria preciso, caso a decisão mude.

## 1. Resumo

Hoje a DAW do NiX Studio só trabalha com áudio que já existe: faixas geradas pelos motores, arquivos enviados e
stems. Não dá para gravar uma voz, um violão ou um teclado. Este PRD propõe gravação de áudio pelo microfone ou
interface de áudio e gravação de MIDI por um teclado controlador, direto em uma pista da linha do tempo, em
sincronia com o que já está tocando.

O ganho principal é fechar o ciclo dentro do app: gerar uma base com IA, gravar por cima, pedir ao Maestro uma
parte que acompanhe a gravação, mixar e exportar.

## 2. Situação atual

Levantado no código da versão 0.7 com o redesign:

| Assunto | Hoje |
|---|---|
| Captura de microfone | Não existe. Nenhuma chamada de captura de áudio no app. |
| Entrada de teclado MIDI | Existe só no editor de Notas do YuE2 (Web MIDI), para escrever a melodia. |
| Clipes MIDI na linha do tempo | O motor já sabe tocar: o clipe guarda notas (altura, início, duração, intensidade) e toca com um sintetizador simples de quatro formas de onda. Nada na DAW cria esses clipes. |
| Entrada de áudio no app desktop | A janela não trata permissões. No macOS falta a declaração de uso do microfone no pacote. |
| Guardar áudio novo | Existe o envio de arquivo para a biblioteca, com limite de 300 MB por arquivo. |
| Metrônomo | Existe no editor de Notas. Não existe na DAW. |
| Relógio de reprodução | A DAW agenda tudo pelo relógio do motor de áudio do navegador, o mesmo que a gravação precisa usar. |

## 3. Objetivos

1. Gravar áudio em uma pista, alinhado com a reprodução, com resultado utilizável sem ajuste manual.
2. Gravar MIDI em uma pista, com quantização opcional.
3. Manter o que foi gravado como qualquer outra faixa: aparece na biblioteca, entra em stems, serve de contexto
   para o Maestro, exporta com o projeto.
4. Funcionar no desktop (Windows e macOS) e no navegador em `localhost`.

### Não são objetivos

- Instrumentos virtuais, samplers ou plugins (VST/AU). O MIDI toca com o sintetizador simples que já existe.
- Gravar várias pistas ao mesmo tempo.
- Monitoração com efeitos em tempo real e latência baixa de estúdio.
- Edição de comping (montar a melhor tomada a partir de pedaços de várias).
- Gravar no modo cloud multiusuário. Fica para quando esse modo for definido.

## 4. Quem usa e para quê

- **Produtor independente em casa**, que gera uma base e quer gravar a própria voz ou um instrumento por cima.
- **Compositor com teclado controlador**, que quer tocar uma ideia e ver as notas na pista, em vez de desenhar.
- **Quem usa o Maestro**, que quer cantarolar ou tocar um guia e pedir que a IA escreva o resto em volta.

Cenário de referência para a fase 1: abrir um projeto com uma base instrumental, armar uma pista nova, ouvir
dois compassos de contagem, cantar o refrão, parar, ouvir a tomada no lugar certo e refazer se não gostou.

## 5. Requisitos funcionais

### 5.1 Comuns

| Id | Requisito |
|---|---|
| C1 | Um botão de gravar no transporte, ao lado do play. Só fica ativo com uma pista armada. |
| C2 | Cada pista tem um botão de armar. Uma pista armada por vez. |
| C3 | Contagem antes de gravar: 0, 1 ou 2 compassos, no andamento do projeto. |
| C4 | Metrônomo na DAW, ligável durante a gravação e a reprodução, com volume próprio e fora da exportação. |
| C5 | Gravar começa no cursor. Com a região de loop ligada, grava só dentro dela (entrada e saída automáticas). |
| C6 | Parar encerra a tomada e cria o clipe. Desfazer remove o clipe; a tomada continua na biblioteca. |
| C7 | Gravar de novo sobre o mesmo trecho cria outra tomada e silencia a anterior, sem apagar. |
| C8 | Indicação clara de gravação em curso: transporte em vermelho, tempo correndo, forma de onda ou notas aparecendo. |
| C9 | Sair da página ou trocar de projeto durante a gravação pede confirmação. |

### 5.2 Áudio

| Id | Requisito |
|---|---|
| A1 | Escolher o dispositivo de entrada e, em interfaces com mais de um canal, o canal. Mono por padrão. |
| A2 | Medidor de nível da entrada antes e durante a gravação, com aviso de saturação. |
| A3 | Gravar sem compressão, na taxa do motor de áudio, sem os tratamentos de chamada de voz (cancelamento de eco, redução de ruído, ganho automático). |
| A4 | Compensar a latência: o clipe é posicionado descontando o atraso de entrada e de saída. |
| A5 | Calibração de latência em um passo (tocar um clique, gravar de volta, medir), com ajuste manual em milissegundos. |
| A6 | Monitoração simples: ligar ou desligar o retorno da entrada, com aviso para usar fone. |
| A7 | A tomada é salva na biblioteca com origem "Gravação" e nome do projeto e da pista. |
| A8 | Se a gravação passar do limite de tamanho, o app avisa antes e encerra a tomada sem perder o que foi gravado. |

### 5.3 MIDI

| Id | Requisito |
|---|---|
| M1 | Listar os teclados conectados e escolher um; reconhecer conexão e desconexão sem recarregar. |
| M2 | Gravar notas com altura, início, duração e intensidade em um clipe MIDI da pista armada. |
| M3 | Ouvir o que se toca enquanto grava, pelo sintetizador da pista. |
| M4 | Quantização ao parar: nenhuma, 1/4, 1/8 ou 1/16, reversível por desfazer. |
| M5 | Escolher o timbre da pista entre as quatro formas de onda existentes. |
| M6 | Exportar o clipe como arquivo `.mid` e incluí-lo na exportação para outro DAW. |
| M7 | Sem teclado, tocar pelo teclado do computador em uma oitava, com as mesmas regras. |

## 6. Onde aparece nas três views

- **Editor:** botão de armar no cabeçalho da pista; gravar, contagem e metrônomo no transporte; o clipe cresce na
  pista enquanto grava.
- **Mixer:** no canal armado, a escolha da entrada, o medidor de entrada e o retorno.
- **Maestro:** nada novo na fase 1. Na fase 4, um atalho "gravar um guia" que arma uma pista, grava e já deixa
  essa pista marcada como referência do pedido.

## 7. Requisitos técnicos

**Captura de áudio.** Captura pelo navegador com os tratamentos de voz desligados, lida por um processador de
áudio em thread própria e acumulada em amostras sem compressão. O gravador de mídia pronto do navegador não
serve: grava comprimido e não dá posição exata em amostras.

**Sincronia.** O instante da primeira amostra é registrado no mesmo relógio que agenda a reprodução. A posição
do clipe é esse instante menos a latência configurada. É o ponto mais delicado do projeto: um erro de dezenas
de milissegundos torna a gravação inutilizável.

**Latência.** O navegador informa uma estimativa de saída, mas não a de entrada, e as duas variam por máquina e
por driver. Por isso a calibração (A5) é requisito, não opcional. O valor fica guardado por dispositivo.

**Armazenamento.** A tomada é codificada em WAV no navegador e enviada pela rota de envio que já existe. Áudio
mono em 48 kHz e 16 bits ocupa cerca de 5,8 MB por minuto, e estéreo o dobro, então o limite de 300 MB cobre
perto de 50 minutos em mono. A origem "Gravação" exige um valor novo na lista de origens do backend.

**MIDI.** Entrada pela mesma interface que o editor de Notas já usa. As notas entram no formato de clipe MIDI
que o motor já toca, então reprodução, corte e exportação da mixagem funcionam sem mudança no motor.

**Desktop.** Declarar o uso do microfone no pacote do macOS e tratar as permissões de mídia e MIDI na janela.
Sem a declaração, o macOS nega o acesso ou encerra o app.

**Navegador.** Microfone exige contexto seguro; `localhost` atende. Entrada MIDI funciona nos navegadores
baseados em Chromium, que inclui o app desktop; fora deles o app mostra que não há suporte.

## 8. Custo para o sync com o upstream

O código novo fica em `frontend/src/nix/`, como o Mixer e o Maestro. As edições em arquivos do upstream são
poucas, mas em pontos sensíveis:

| Arquivo | Mudança |
|---|---|
| `EditorPage.vue` | Botão de gravar e metrônomo no transporte; estado de gravação. Já é o arquivo com mais divergência. |
| `TimelineLane.vue` | Botão de armar no cabeçalho da pista. |
| Motor da linha do tempo | Um gancho para tocar o metrônomo e para desenhar o clipe em gravação. |
| Backend, rota de faixas | A origem "Gravação". |
| Empacotamento desktop | Declaração do microfone no macOS e permissões da janela. |

Os campos novos no projeto (pista armada, timbre, tomadas) são opcionais, então um projeto do NiX Studio
continua abrindo em um app sem o recurso.

## 9. Fases

| Fase | Entrega | Depende de |
|---|---|---|
| 1 | Gravar áudio em uma pista: C1, C2, C3, C5, C6, C8, C9, A1 a A5, A7, A8. Metrônomo básico (C4). | |
| 2 | Tomadas e regravação no loop (C7), monitoração simples (A6), ajustes no Mixer. | Fase 1 |
| 3 | MIDI: M1 a M7. | Fase 1, pelo transporte e pela contagem |
| 4 | Atalho "gravar um guia" no Maestro. | Fases 1 e 3 |

Fora deste PRD, como possíveis passos seguintes: editar notas MIDI em um piano roll na DAW, instrumentos
melhores que as quatro formas de onda, gravação de várias pistas, comping.

## 10. Critérios de aceite

**Fase 1**

- Gravar palmas junto com o metrônomo em 100 BPM e, depois de calibrar, o pico de cada palma cai a menos de
  10 ms do tempo, em três máquinas diferentes (uma delas macOS).
- Uma tomada de 10 minutos termina sem falhas audíveis e sem travar a interface.
- Desligar o microfone no meio da gravação encerra a tomada com o que foi gravado e mostra o motivo.
- Negar a permissão mostra como liberar, em vez de um erro genérico.
- A tomada aparece na biblioteca, separa em stems e pode ser escolhida como referência no Maestro.

**Fase 3**

- Tocar uma escala no teclado e as notas aparecem na pista com as alturas e a ordem certas.
- Quantizar em 1/8 alinha as notas à grade e desfazer devolve a posição original.
- Desconectar o teclado durante a gravação encerra as notas presas e mantém o clipe.

## 11. Riscos e perguntas em aberto

| Tema | Risco ou pergunta |
|---|---|
| Latência | A compensação pode variar entre sessões na mesma máquina (troca de dispositivo, modo de energia). Recalibrar automaticamente ou só avisar? |
| Bluetooth | Fones e microfones Bluetooth têm atraso alto e instável. Avisar e desaconselhar, ou bloquear? |
| Windows | Sem acesso a drivers de baixa latência (ASIO) pelo navegador. O atraso de monitoração pode incomodar; por isso a monitoração com efeitos ficou fora. |
| Sintetizador | Quatro formas de onda podem frustrar quem espera um piano. O MIDI vale a pena antes de haver timbres melhores? |
| Upstream | O autor pode lançar gravação por conta própria. Vale perguntar na discussão de propostas do projeto antes de começar. |
| Modo cloud | Gravar em um servidor remoto envia o áudio pela rede e ocupa disco do servidor. Fica fora até o modo cloud ser definido. |
| Licença | Áudio gravado pelo usuário não carrega licença de modelo. Uma faixa que mistura gravação com partes do YuE2 continua sujeita às regras do YuE2. |

## 12. O que este PRD não verificou

- Nenhuma medição de latência foi feita; os números de aceite são metas, não resultados.
- O comportamento do microfone no app desktop empacotado não foi testado em nenhuma plataforma.
- Não foi conferido se o upstream tem planos para gravação.
