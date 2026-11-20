import { Hash } from '@adonisjs/hash'
import { Scrypt } from '@adonisjs/hash/drivers/scrypt'

// Misma librería y configuración que usa nuxt-auth-utils, pero también funciona fuera de Nuxt (semilla y pruebas).
export const passwordHasher = new Hash(new Scrypt({}))
