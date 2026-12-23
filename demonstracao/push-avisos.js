// EXC-321 (L9): avisos dos pedidos internos por push. Importado pelo service worker gerado
// (vite.config.ts, workbox.importScripts). A mensagem vem da função de borda
// enviar-avisos-pedidos-internos: { titulo, corpo, caminho, urgente, tag }.
self.addEventListener('push', (evento) => {
  let m;
  try {
    m = evento.data ? evento.data.json() : {};
  } catch {
    m = {
      titulo: 'Novo aviso',
      corpo: evento.data ? evento.data.text() : '',
    };
  }
  const escopo = self.registration.scope;
  evento.waitUntil(
    self.registration.showNotification(m.titulo || 'Novo aviso', {
      body: m.corpo || '',
      tag: m.tag || undefined,
      // Mesma tag (mesmo pedido): troca a notificação; urgente toca de novo e fica na tela.
      renotify: Boolean(m.tag && m.urgente),
      requireInteraction: Boolean(m.urgente),
      icon: escopo + 'icons/icon-192.png',
      badge: escopo + 'icons/icon-192-maskable.png',
      data: { url: escopo + (m.caminho || '') },
    }),
  );
});

self.addEventListener('notificationclick', (evento) => {
  evento.notification.close();
  const url =
    (evento.notification.data && evento.notification.data.url) ||
    self.registration.scope;
  evento.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((janelas) => {
        for (const j of janelas) {
          if (j.url.startsWith(self.registration.scope) && 'focus' in j) {
            j.navigate(url).catch(() => undefined);
            return j.focus();
          }
        }
        return self.clients.openWindow(url);
      }),
  );
});
