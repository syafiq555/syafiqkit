export interface Options {
  linkPreview: boolean
  screenshots: boolean
}

export function optionsFrom(env: Record<string, string | undefined>): Options {
  return { linkPreview: env.WEBREAD_LINK_PREVIEW === '1', screenshots: env.WEBREAD_SCREENSHOTS === '1' }
}

export const ALL_ON: Options = { linkPreview: true, screenshots: true }
