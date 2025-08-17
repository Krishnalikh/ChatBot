import { NhostClient } from '@nhost/nhost-js'

export const nhost = new NhostClient({
  subdomain: process.env.VITE_NHOST_SUBDOMAIN || 'your-subdomain-here',
  region: process.env.VITE_NHOST_REGION || 'eu-west-1'
})