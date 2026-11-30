import Swal from 'sweetalert2';

// Estilo visual unificado para todas las alertas (solo presentación).
const base = Swal.mixin({
  background: '#2b1d17',
  color: '#f7f3ed',
  confirmButtonColor: '#d8a264',
  cancelButtonColor: '#5a4a40',
  customClass: {
    popup: 'gb-swal-popup',
    title: 'gb-swal-title',
    confirmButton: 'gb-swal-confirm',
    cancelButton: 'gb-swal-cancel',
  },
});

export const alertSuccess = (title: string, text?: string) =>
  base.fire({ icon: 'success', title, text, confirmButtonText: 'Listo' });

export const alertError = (title: string, text?: string) =>
  base.fire({ icon: 'error', title, text, confirmButtonText: 'Entendido' });

export const alertWarning = (title: string, text?: string) =>
  base.fire({ icon: 'warning', title, text, confirmButtonText: 'Entendido' });

export const alertInfo = (title: string, text?: string) =>
  base.fire({ icon: 'info', title, text, confirmButtonText: 'Entendido' });

export const alertConfirm = async (title: string, text?: string): Promise<boolean> => {
  const res = await base.fire({
    icon: 'question',
    title,
    text,
    showCancelButton: true,
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar',
    reverseButtons: true,
    focusCancel: true,
  });
  return res.isConfirmed;
};
