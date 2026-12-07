import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Le frontend vise la gateway sur http://localhost:8088 (VITE_API_URL).
// Le port 3000 correspond à l'origine CORS autorisée par la gateway.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    strictPort: true,
    // Les photos sont statiques. Les ignorer évite un crash du watcher Windows
    // lorsqu'un antivirus ou un navigateur verrouille brièvement un fichier.
    watch: {
      ignored: ['**/public/images/**'],
    },
  },
  preview: {
    port: 3000,
  },
})
