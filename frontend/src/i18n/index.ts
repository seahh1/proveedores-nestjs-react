import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import esCommon from './locales/es/common.json';
import esAuth from './locales/es/auth.json';
import esProveedores from './locales/es/proveedores.json';
import enCommon from './locales/en/common.json';
import enAuth from './locales/en/auth.json';
import enProveedores from './locales/en/proveedores.json';

i18n.use(initReactI18next).init({
  lng: 'es',
  fallbackLng: 'es',
  interpolation: { escapeValue: false },
  resources: {
    es: { common: esCommon, auth: esAuth, proveedores: esProveedores },
    en: { common: enCommon, auth: enAuth, proveedores: enProveedores },
  },
});

export default i18n;
