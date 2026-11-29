import type { CapacitorConfig } from '@capacitor/cli';

const isDevelopment = process.env.CAPACITOR_DEV === 'true';

const config: CapacitorConfig = {
    appId: 'com.lucasadriano.lembramed',
    appName: 'LembraMed',
    webDir: 'out',

    ...(isDevelopment && {
        server: {
            cleartext: true,
        },
        android: {
            allowMixedContent: true,
        },
    }),
};

export default config;
