const fs = require('fs');
const path = require('path');
const webpack = require('webpack');
const { ModuleFederationPlugin } = require('@module-federation/enhanced/webpack');

function loadEnvLocal() {
  const result = {};
  for (const fname of ['.env', '.env.local']) {
    const fpath = path.join(__dirname, fname);
    if (fs.existsSync(fpath)) {
      for (const raw of fs.readFileSync(fpath, 'utf8').split(/\r?\n/)) {
        const line = raw.trim();
        if (!line || line.startsWith('#')) continue;
        const idx = line.indexOf('=');
        if (idx > 0) {
          result[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
        }
      }
    }
  }
  return result;
}

const localEnv = loadEnvLocal();

module.exports = {
  mode: process.env.NODE_ENV === 'production' ? 'production' : 'development',
  entry: path.resolve(__dirname, 'components/UtlButton.tsx'),
  output: {
    path: path.resolve(__dirname, 'public/mf'),
    publicPath: 'auto',
    clean: true,
    uniqueName: 'utl',
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.jsx', '.js', '.mjs', '.json'],
    alias: {
      '@': __dirname,
    },
    fallback: {
      fs: false,
      stream: false,
      zlib: false,
      path: false,
      crypto: false,
    },
  },
  module: {
    rules: [
      {
        test: /\.[jt]sx?$/,
        exclude: /node_modules/,
        use: {
          loader: 'ts-loader',
          options: {
            transpileOnly: true,
            compilerOptions: {
              jsx: 'react-jsx',
              module: 'esnext',
              moduleResolution: 'bundler',
              noEmit: false,
            },
          },
        },
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader', 'postcss-loader'],
      },
    ],
  },
  plugins: [
    new webpack.DefinePlugin({
      'process.env.BASE_URL': JSON.stringify(process.env.BASE_URL || localEnv.BASE_URL || 'http://localhost:3003/'),
    }),
    new ModuleFederationPlugin({
      name: 'utl',
      filename: 'remoteEntry.js',
      dts: false,
      exposes: {
        './UtlSearch': './components/UtlSearch.tsx',
        './UtlMinHeader': './components/UtlMinHeader.tsx',
        './UtlDrawer': './components/UtlDrawer.tsx',
        './UtlModal': './components/UtlModal.tsx',
        './UtlButton': './components/UtlButton.tsx',
        './UtlLoading': './components/UtlLoading.tsx',
        './UtlImageUpload': './components/UtlImageUpload.tsx',
        './UtlShimmer': './components/UtlShimmer.tsx',
        './UtlTableShimmer': './components/UtlTableShimmer.tsx',
        './UtlTableInstant': './components/UtlTableInstant.tsx',
        './UtlThumbnail': './components/UtlThumbnail.tsx',
        './UtlGoBack': './components/UtlGoBack.tsx',
        './UtlCustomTabPanel': './components/UtlCustomTabPanel.tsx',
        './UltFileShimmer': './components/UltFileShimmer.tsx',
        './UtlExcelUpload': './components/UtlExcelUpload.tsx',
        './UtlNoDataNonList': './components/UtlNoDataNonList.tsx',
      },
      shared: {
        react: { singleton: true, requiredVersion: false },
        'react/jsx-runtime': { singleton: true, requiredVersion: false },
        'react-dom': { singleton: true, requiredVersion: false },
        'next/router': { singleton: true, requiredVersion: false, import: false },
        'next/link': { singleton: true, requiredVersion: false, import: false },
        'next/head': { singleton: true, requiredVersion: false, import: false },
        'next/navigation': { singleton: true, requiredVersion: false, import: false },
        'next-auth': { singleton: true, requiredVersion: false, import: false },
        'next-auth/react': { singleton: true, requiredVersion: false, import: false },
        '@mui/material': { singleton: true, requiredVersion: false },
        '@emotion/react': { singleton: true, requiredVersion: false },
        '@emotion/styled': { singleton: true, requiredVersion: false },
        'react-toastify': { singleton: true, requiredVersion: false },
        axios: { singleton: true, requiredVersion: false },
      },
    }),
  ],
};
