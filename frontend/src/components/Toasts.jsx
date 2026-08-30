import { CloseIcon } from './Icons'
import { useToast } from '../context/StoreProvider'
import { useI18n } from '../i18n'

/** Non-blocking messages. The site never uses browser alert dialogs. */
export function Toasts() {
  const { toasts, dismissToast } = useToast()
  const { t } = useI18n()

  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast--${toast.tone}`}>
          <span>{toast.message}</span>
          <button type="button" onClick={() => dismissToast(toast.id)} aria-label={t('common.dismiss')}>
            <CloseIcon width={13} height={13} />
          </button>
        </div>
      ))}
    </div>
  )
}
