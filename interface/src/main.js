import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import './assets/css/global.css';

import { library } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';

import { 
  faShieldHalved, faServer, faUserSecret, 
  faBoxOpen, faTowerBroadcast, faHandFist, faGear, 
  faTags, faWeightHanging, faSignOutAlt, faCaretDown
} from '@fortawesome/free-solid-svg-icons';

library.add(
  faShieldHalved, faServer, faUserSecret, 
  faBoxOpen, faTowerBroadcast, faHandFist, faGear,
  faTags, faWeightHanging, faSignOutAlt, faCaretDown
);

const app = createApp(App);
const pinia = createPinia();

app.component('font-awesome-icon', FontAwesomeIcon);
app.use(pinia);
app.use(router);
app.mount('#app');