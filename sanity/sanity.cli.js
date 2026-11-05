import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: '5phg156h',
    dataset: 'production',
  },
  studioHost: 'filosovis',
  deployment: {
    appId: 'v1pothfb5ye83gkgg6ehptpt',
    /**
     * Enable auto-updates for studios.
     * Learn more at https://www.sanity.io/docs/studio/latest-version-of-sanity#k47faf43faf56
     */
    autoUpdates: true,
  },
})
