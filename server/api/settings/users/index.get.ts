import { getUsers } from '../../../services/users/userService'

export default defineEventHandler(() => getUsers())
