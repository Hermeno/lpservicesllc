declare namespace App {
  interface Locals {
    content: import('./data/content').Content
    /** Who is signed in, on the pages of the panel. */
    user?: string
  }
}
