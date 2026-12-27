declare global {
  namespace App {
    interface Locals {
      /** Set for signed-in requests to /admin. The email is null in local development. */
      owner?: { email: string | null };
    }
  }
}

export {};
