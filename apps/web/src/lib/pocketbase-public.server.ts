import { recordStore } from './database.server';
import { authenticatedUser } from './identity.server';
export const pocketbasePublic = (_request: Request) => recordStore(true);
export type PocketbaseRulesClient = ReturnType<typeof pocketbasePublic>;
export async function pocketbaseAsUser(request: Request, token: string | null | undefined) {
  const user = await authenticatedUser(request, token);
  return user ? { user, pocketbase: recordStore(true) } : null;
}
export default pocketbasePublic;
