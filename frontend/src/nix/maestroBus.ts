// A one-way line from the Maestro page to the AI arranger's form: a suggestion picked on the page becomes the
// description in the form. The form (AiPartPanel) watches `suggestedCaption` and clears it once taken.
import { ref } from 'vue'

export const suggestedCaption = ref<string | null>(null)
