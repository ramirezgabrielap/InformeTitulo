import { createInterface } from 'node:readline'
import { Writable } from 'node:stream'
import { createUserSchema } from '../shared/schemas/userSchema'
import { createFirstAdmin } from '../server/services/users/userService'
import { getPrisma } from '../server/utils/database'

let isHidden = false
const output = new Writable({
  write(chunk, _encoding, callback) {
    if (!isHidden) process.stdout.write(chunk)
    callback()
  }
})
const terminal = createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY })
const lines = terminal[Symbol.asyncIterator]()

async function ask(question: string, hidden = false) {
  terminal.setPrompt(question)
  terminal.prompt()
  isHidden = hidden
  const { value = '' } = await lines.next()
  isHidden = false
  if (hidden) process.stdout.write('\n')
  return value as string
}

async function main() {
  console.log('Crear la primera administradora de CENCOmpliance')
  const input = {
    name: await ask('Nombre: '),
    email: await ask('Correo: '),
    password: await ask('Contraseña: ', true),
    passwordConfirmation: await ask('Repite la contraseña: ', true)
  }
  const result = createUserSchema.safeParse(input)
  if (!result.success) throw new Error(result.error.issues[0]!.message)
  const admin = await createFirstAdmin(result.data)
  console.log(`Listo: ${admin.name} (${admin.email}) ya puede iniciar sesión.`)
}

main()
  .catch((error: Error) => {
    console.error(`No se creó la administradora: ${error.message}`)
    process.exitCode = 1
  })
  .finally(async () => {
    terminal.close()
    await (await getPrisma()).$disconnect()
  })
