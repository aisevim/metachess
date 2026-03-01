const { getDefaultConfig } = require('expo/metro-config')
const path = require('path')

const workspaceRoot = path.resolve(__dirname, '../..')
const projectRoot = __dirname

const config = getDefaultConfig(projectRoot)

// Allow Metro to watch files from the workspace root (engine source)
config.watchFolders = [workspaceRoot]

// Resolve node_modules from both the app and workspace root
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
]

module.exports = config
