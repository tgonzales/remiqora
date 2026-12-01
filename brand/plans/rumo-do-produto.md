# Rumo do produto: três camadas

**Estado:** direção definida em 01/12/2026, em conversa. Ainda sem PRDs por camada nem datas.

## A decisão

O NiX Studio deixa de ser "o mesmo app em todo lugar" e passa a ter três camadas, cada uma com um público e
um papel:

| Camada | O que é | Para quem |
|---|---|---|
| **DAW independente** (software instalado, gratuito) | Editor, Mixer e Maestro: arranjo e mixagem de música feita com IA, do começo ao fim, sem outro programa. | Quem produz 100% com IA. |
| **Maestro no Reaper** (plugin ou script) | O Maestro chamado de dentro do Reaper, para gerar ou trocar uma parte de instrumento sobre o que está na sessão. | O músico que grava instrumentos reais e usa plugins. Público menor. |
| **Web cloud** (plataforma por assinatura) | Geração de música, playlists, download, humanização, masterização e treino de LoRA. Minimalista, sem DAW. | Quem não tem GPU, quem usa o celular, e quem quer finalizar faixas. |

O modelo de negócio segue o do CultoOS: o software instalado é gratuito, e quem quiser assina a plataforma web
com recursos integrados a ele.

## Por que essa divisão

- **O valor da nuvem é a GPU.** Gerar, treinar e finalizar pedem placa e modelos grandes; a DAW não.
- **Geração cabe no celular; DAW não.** Linha do tempo e mesa não funcionam em tela pequena.
- **O software instalado não é nativo.** É o mesmo código web em uma janela Electron, com as mesmas limitações
  de latência, conexão com instrumentos e plugins. Por isso gravação e mixagem fina ficam com o Reaper, e não
  com a DAW do NiX.
- **Sem sincronização entre ferramentas.** O fluxo com o Reaper é de mão única: termina o arranjo com IA no NiX
  Studio, exporta, grava no Reaper, e chama o Maestro de lá quando quiser mudar um instrumento de IA.

## O que entra em cada camada

### DAW independente

- Fica: Editor, Mixer, Maestro, Samples, separação de stems, exportação para outros DAWs.
- Edição e equalização em nível básico. Não compete com DAWs profissionais.
- Gera com a GPU local, ou com a nuvem para quem não tem placa.
- Pode usar o YuE2, por ser uso individual (ver a nota de licença abaixo).

### Maestro no Reaper

- Um script ou extensão no Reaper renderiza o trecho selecionado, pede a geração ao NiX Studio e insere o
  resultado como pista.
- A ida do NiX Studio para o Reaper é a exportação que já existe (stems e projeto do Reaper).
- Mixagem, efeitos e gravação ficam com o Reaper e os plugins do músico.

### Web cloud

- Geração de música a partir de descrição ou letra, lista de faixas, playlists e download.
- **Humanizar e masterizar**, tratados como um recurso só: finalizar a faixa. Humanizar é melhorar a qualidade
  (menos artefatos, mais dinâmica), não esconder que a faixa foi gerada. As faixas tratadas levam marcação de
  que passaram por humanização e masterização com IA.
- **Treino de LoRA** do ACE-Step, com a inferência na mesma infraestrutura.
- Fora: DAW, Maestro e separação de stems.
- Sem YuE2: um serviço pago é uso comercial dos pesos por empresa.

## Limitação aceita na primeira versão

Os motores geram instrumentos já com efeitos embutidos (reverb, compressão). Em música 100% IA isso não
aparece; misturado com gravações reais, soa inconsistente. É uma limitação dos modelos atuais, que deve
melhorar com as próximas gerações. A primeira versão convive com ela.

## O que muda no que já foi feito

| Trabalho | Situação |
|---|---|
| Camada de marca e sync com o upstream | Continua. |
| Redesign da DAW (Editor, Mixer, Maestro) | Continua, só no software instalado. O Mixer fica como está: mixagem fina é com o Reaper. |
| Login com Adaflow | Continua, para a web cloud. |
| Scripts da RunPod | Viram a base da geração na nuvem e do treino de LoRA. |
| Plano de dados por usuário | Fica menor: na nuvem só há faixas, playlists, datasets e adaptadores, sem projetos de DAW. Precisa ser reescrito. |
| PRD de gravação de áudio e MIDI | Suspenso. Gravação é com o Reaper. |
| Modo cloud atual (o app inteiro atrás do login) | Deixa de ser o alvo. A web cloud é uma interface própria e menor. |

## O que validar antes dos PRDs

1. **Maestro no Reaper:** o que um script do Reaper consegue fazer (renderizar a seleção, chamar um servidor,
   inserir a pista) e quanto atrito tem a instalação.
2. **Finalização:** uma cadeia simples de masterização sobre faixas geradas, comparada de ouvido com um serviço
   comercial; e o que "humanizar" faz de concreto no áudio.
3. **LoRA na nuvem:** custo e duração de um treino típico, e como carregar o adaptador de cada usuário na
   inferência.

## Riscos e pontos de atenção

| Tema | Ponto |
|---|---|
| Treino de LoRA | O usuário envia áudio para treinar. Precisa de termos de uso e de uma regra clara sobre treinar com voz ou obra de terceiros. |
| Marcação de IA | Etiqueta nos metadados do arquivo é simples e o app já grava algo parecido, mas sai com facilidade. Marca d'água no próprio áudio, resistente, é um problema técnico à parte. |
| Bibliotecas GPL | O código é MIT e evita dependências GPL. Algumas ferramentas conhecidas de masterização por referência são GPL. |
| Licença dos modelos | ACE-Step é MIT e serve a nuvem. YuE2 só no uso individual. Stable Audio 3 tem teto de receita. |
| Divergência do upstream | A web cloud como interface própria e o plugin do Reaper são código novo, fora do upstream. A DAW continua sendo a parte que conflita nos syncs. |
| Dependência do Reaper | A segunda camada depende de um produto de terceiros, pago, que o usuário precisa ter. |

## Decisões em aberto

1. A ordem de construção das camadas.
2. Como a faixa gerada na web chega à DAW instalada: download ou biblioteca sincronizada.
3. O que é gratuito e o que é pago na web cloud.
4. Se a separação de stems entra na web cloud mais tarde.
