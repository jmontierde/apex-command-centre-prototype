import { toast as sonnerToast } from 'sonner'

/** App toasts, rendered by the shadcn Sonner toaster. */
export const toast = {
  success: (message: string) => sonnerToast.success(message),
  error: (message: string) => sonnerToast.error(message),
  info: (message: string) => sonnerToast.info(message),
}
