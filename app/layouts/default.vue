<template>
  <div class="flex min-h-screen">
    <SideMenu />
    <main class="m-2 ml-(--sidebar-width) min-h-[calc(100vh-16px)] min-w-0 flex-1 overflow-hidden rounded-lg border border-line bg-surface shadow-[0_1px_2px_rgba(16,24,40,.04)]">
      <slot />
    </main>
    <AppToast />
  </div>
</template>
