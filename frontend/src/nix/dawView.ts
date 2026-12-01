// Which of the DAW's three views is open: the timeline editor, the mixer or the Maestro (the AI arranger).
// The view lives in the address (?view=mixer), so the header's switch and the editor page agree without a store,
// a reload keeps it, and the browser's back button steps through views.
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export type DawView = 'editor' | 'mixer' | 'maestro'
export const DAW_VIEWS: DawView[] = ['editor', 'mixer', 'maestro']

export function useDawView() {
  const route = useRoute()
  const router = useRouter()
  const view = computed<DawView>(() => {
    const v = String(route.query.view ?? '')
    return (DAW_VIEWS as string[]).includes(v) ? (v as DawView) : 'editor'
  })
  /** Only a project has views; the project list does not. */
  const available = computed(() => route.name === 'editor')
  function linkTo(v: DawView) {
    const { view: _drop, ...rest } = route.query
    return { path: route.path, query: v === 'editor' ? rest : { ...rest, view: v } }
  }
  function setView(v: DawView) {
    void router.replace(linkTo(v))
  }
  return { view, available, linkTo, setView }
}
