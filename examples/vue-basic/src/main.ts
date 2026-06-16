import { createApp } from 'vue';
import { createIvpPlugin } from 'ivp-core';
import App from './App.vue';

createApp(App)
  .use(
    createIvpPlugin({
      appId: 'ivp-core-vue-basic',
      localConfidence: 0.82
    })
  )
  .mount('#app');
