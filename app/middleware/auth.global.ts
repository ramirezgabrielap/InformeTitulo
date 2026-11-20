export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn } = useUserSession()
  const isLoginPage = to.path === '/login'

  if (isLoginPage && loggedIn.value) return navigateTo('/')
  if (!isLoginPage && !loggedIn.value) return navigateTo('/login')
})
