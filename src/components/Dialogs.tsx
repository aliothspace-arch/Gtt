import { BellRing } from 'lucide-react';
import { AccessibilityIcon } from './GestureIcon';

interface AccessibilityDialogProps {
  open: boolean;
  onDismiss: () => void;
  onConfirm: () => void;
}

export function AccessibilityDialog({ open, onDismiss, onConfirm }: AccessibilityDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="accessibility-dialog-title"
    >
      <div className="w-full max-w-[380px] rounded-[28px] bg-[#182330] border border-[#2A3B4F] p-6 shadow-2xl">
        <div className="flex justify-center mb-3">
          <AccessibilityIcon className="w-7 h-7 text-[#00E5FF]" aria-hidden="true" />
        </div>
        <h2
          id="accessibility-dialog-title"
          className="font-display text-[20px] leading-[26px] font-semibold text-[#F0F6FC] text-center"
        >
          Modo de control en navegador
        </h2>
        <p className="mt-3 text-[13px] leading-[19px] text-[#9FB0C3] whitespace-pre-line">
          {
            'En la versión web, GestoCam controla directamente esta pestaña (panel interactivo, desplazamiento, vídeo y cursor varita) sin acceso al sistema operativo.\n\nPara controlar otras apps del móvil mediante el Servicio de Accesibilidad de Android, utiliza la aplicación nativa de GestoCam.'
          }
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onDismiss}
            className="px-4 py-2.5 rounded-full text-[14px] font-semibold text-[#00E5FF] hover:bg-[#00E5FF]/10 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            data-testid="open_accessibility_settings_button"
            onClick={onConfirm}
            className="px-5 py-2.5 rounded-full bg-[#00E5FF] text-[#002026] text-[14px] font-semibold hover:brightness-110 transition-all cursor-pointer"
          >
            Activar en web
          </button>
        </div>
      </div>
    </div>
  );
}

interface NotificationDeniedDialogProps {
  open: boolean;
  permissionState: NotificationPermission | 'unsupported';
  onCancel: () => void;
  onContinueAnyway: () => void;
  onRequestPermission: () => void;
}

export function NotificationDeniedDialog({
  open,
  permissionState,
  onCancel,
  onContinueAnyway,
  onRequestPermission,
}: NotificationDeniedDialogProps) {
  if (!open) return null;

  const isBlockedInBrowser = permissionState === 'denied';
  const isUnsupported = permissionState === 'unsupported';
  const canPromptPermission = permissionState === 'default';

  const title = isBlockedInBrowser
    ? 'Notificaciones bloqueadas'
    : isUnsupported
      ? 'Avisos no disponibles'
      : 'Notificación oculta';

  const description = isBlockedInBrowser
    ? 'El navegador bloqueó las notificaciones para este sitio.\n\nSi quieres ver el aviso flotante, actívalo desde el icono del candado o permisos en la barra de direcciones, o continúa sin aviso.'
    : isUnsupported
      ? 'Este navegador o contexto no admite notificaciones de sistema.\n\nPuedes seguir usando la ventana flotante sin aviso de barra superior.'
      : 'Sin permiso de notificaciones no verás el aviso ni el botón rápido al cambiar de pestaña.\n\nPuedes permitir avisos ahora o continuar sin aviso.';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notification-dialog-title"
    >
      <div className="w-full max-w-[400px] rounded-[28px] bg-[#182330] border border-[#2A3B4F] p-6 shadow-2xl">
        <div className="flex justify-center mb-3">
          <BellRing className="w-7 h-7 text-[#FFB300]" aria-hidden="true" />
        </div>
        <h2
          id="notification-dialog-title"
          className="font-display text-[20px] leading-[26px] font-semibold text-[#F0F6FC] text-center"
        >
          {title}
        </h2>
        <p className="mt-3 text-[13px] leading-[19px] text-[#9FB0C3] whitespace-pre-line">
          {description}
        </p>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            data-testid="cancel_background_notif_button"
            onClick={onCancel}
            className="px-3.5 py-2 rounded-full text-[13px] font-semibold text-[#9FB0C3] hover:bg-white/5 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            data-testid="continue_background_without_notif_button"
            onClick={onContinueAnyway}
            className="px-3.5 py-2 rounded-full text-[13px] font-semibold text-[#00E5FF] hover:bg-[#00E5FF]/10 transition-colors cursor-pointer"
          >
            Continuar sin aviso
          </button>
          {canPromptPermission && (
            <button
              type="button"
              data-testid="open_notification_settings_button"
              onClick={onRequestPermission}
              className="px-4 py-2 rounded-full bg-[#00E5FF] text-[#002026] text-[13px] font-semibold hover:brightness-110 transition-all cursor-pointer"
            >
              Permitir avisos
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
