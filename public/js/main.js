// Remove toast notifications from the DOM after their animation finishes,
// so they don't sit invisibly on the page or get re-shown on back/forward nav.
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('[data-toast]').forEach((toast) => {
    setTimeout(() => toast.remove(), 3500);
  });
});
