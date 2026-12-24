import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: 'export',
  typedRoutes: true,
  // AGENTS.md is written by hand. Without these, `next dev` edits it.
  agentRules: false,
  experimental: { agentUpgrade: false },
}

export default nextConfig
