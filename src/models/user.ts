/** The signed-in user as the app sees it (independent of Firebase) */
export interface AppUser {
  uid: string
  email: string | null
  displayName: string | null
}
