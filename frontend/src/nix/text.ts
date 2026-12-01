// Words for NiX Studio's own screens (the DAW views). Brazilian Portuguese and English; every other interface
// language gets the English ones. Kept apart from upstream's locale files, which stay as upstream ships them.
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const en = {
  views: { label: 'DAW view', editor: 'Timeline', mixer: 'Mixer', maestro: 'Maestro' },
  theme: { toLight: 'Switch to the light theme', toDark: 'Switch to the dark theme' },
  mixer: {
    title: 'Mixer', master: 'Master', effects: 'Effects', pan: 'Pan', center: 'C', volume: 'Volume', mute: 'Mute', solo: 'Solo',
    inspector: 'Channel settings', empty: 'Add a track in the Timeline view to mix it here.',
    hint: 'Click a channel to open its effects on the right.',
    fx: { eq: 'EQ', comp: 'Dynamics', filter: 'Filter', chorus: 'Chorus', delay: 'Delay', reverb: 'Reverb', distortion: 'Distortion', bitcrusher: 'Bitcrusher' },
  },
  maestro: {
    context: 'Song context', tracks: '{n} tracks', variants: 'Generated variants', noVariants: 'Nothing generated yet. Describe a part on the left and press Generate: the variants show up here to listen to and choose from.',
    suggestions: 'Suggestions', history: 'History', noHistory: 'What you generate in this project is listed here.',
    suggestionHint: 'A suggestion fills in the description on the left; adjust it and generate.',
    newPart: 'new part', kept: 'kept', pending: 'to choose', failed: 'failed', running: 'generating',
    items: [
      { title: 'Riff variations', text: 'a variation of the main riff, same key and groove, tighter and more rhythmic' },
      { title: 'Alternative harmonies', text: 'a supporting harmony part with alternative chord voicings, staying in key' },
      { title: 'Fills', text: 'short fills at the end of each phrase, leaving space for the vocal' },
      { title: 'New progression', text: 'a new chord progression in the same key and tempo, with a lift into the chorus' },
      { title: 'Change the mood', text: 'the same part with a darker, more atmospheric mood, softer attack and longer notes' },
    ],
  },
}

const ptBR: typeof en = {
  views: { label: 'View da DAW', editor: 'Editor', mixer: 'Mixer', maestro: 'Maestro' },
  theme: { toLight: 'Mudar para o tema claro', toDark: 'Mudar para o tema escuro' },
  mixer: {
    title: 'Mixer', master: 'Master', effects: 'Efeitos', pan: 'Pan', center: 'C', volume: 'Volume', mute: 'Mudo', solo: 'Solo',
    inspector: 'Ajustes do canal', empty: 'Adicione uma faixa na view Editor para mixar aqui.',
    hint: 'Clique em um canal para abrir os efeitos dele à direita.',
    fx: { eq: 'EQ', comp: 'Dinâmica', filter: 'Filtro', chorus: 'Chorus', delay: 'Delay', reverb: 'Reverb', distortion: 'Distorção', bitcrusher: 'Bitcrusher' },
  },
  maestro: {
    context: 'Contexto da música', tracks: '{n} pistas', variants: 'Variantes geradas', noVariants: 'Nada gerado ainda. Descreva uma parte à esquerda e clique em Gerar: as variantes aparecem aqui para ouvir e escolher.',
    suggestions: 'Sugestões', history: 'Histórico', noHistory: 'O que você gerar neste projeto fica listado aqui.',
    suggestionHint: 'Uma sugestão preenche a descrição à esquerda; ajuste e gere.',
    newPart: 'parte nova', kept: 'mantida', pending: 'a escolher', failed: 'falhou', running: 'gerando',
    items: [
      { title: 'Variações de riff', text: 'a variation of the main riff, same key and groove, tighter and more rhythmic' },
      { title: 'Harmonias alternativas', text: 'a supporting harmony part with alternative chord voicings, staying in key' },
      { title: 'Preenchimentos (fills)', text: 'short fills at the end of each phrase, leaving space for the vocal' },
      { title: 'Nova progressão', text: 'a new chord progression in the same key and tempo, with a lift into the chorus' },
      { title: 'Variação de atmosfera', text: 'the same part with a darker, more atmospheric mood, softer attack and longer notes' },
    ],
  },
}

export function useNixText() {
  const { locale } = useI18n()
  return computed(() => (String(locale.value).toLowerCase().startsWith('pt') ? ptBR : en))
}
