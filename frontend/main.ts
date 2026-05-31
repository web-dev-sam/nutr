import './assets/main.css'
import 'cal-sans'
import { createApp } from 'vue'
import App from './src/App.vue/index.js'

createApp(App).mount('#app')

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js')
}
