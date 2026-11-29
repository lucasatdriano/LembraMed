type Params = {
    contactId?: string;
    medicationId?: string;
    deviceId?: string;
    notificationId?: string;
};

const API_ROUTES = {
    AUTH: {
        REFRESH_TOKEN: '/auth/refresh-token',
        TOKEN_STATUS: '/auth/token-status',
        FORGOT_PASSWORD: '/auth/forgot-password',
        RESET_PASSWORD: '/auth/reset-password',
    },
    USERS: {
        REGISTER: '/users/register',
        LOGIN_MULTI: '/users/login',
        PROFILE: `/users`,
        LOGOUT: '/users/logout',
    },
    CONTACTS: {
        SEARCH_CONTACTS: `/contacts/search`,
        CONTACT: ({ contactId }: Params) => `/contacts/${contactId}`,
        CREATE_CONTACT: `/contacts/`,
        UPDATE_CONTACT: ({ contactId }: Params) => `/contacts/${contactId}`,
        DELETE_CONTACT: ({ contactId }: Params) => `/contacts/${contactId}`,
    },
    MEDICATIONS: {
        SEARCH_MEDICATIONS: `/medications/search`,
        MEDICATION: ({ medicationId }: Params) =>
            `/medications/${medicationId}`,
        MEDICATIONS_ACTIVE: `/medications/medicationsActive`,
        MEDICATION_HISTORY: ({ medicationId }: Params) =>
            `/medications/${medicationId}/history`,
        CREATE_MEDICATION: `/medications/`,
        REGISTER_PENDING_CONFIRMATION: ({ medicationId }: Params) =>
            `/medications/${medicationId}/pending`,
        CANCEL_PENDING_DOSE: ({ medicationId }: Params) =>
            `/medications/${medicationId}/cancel`,
        UPDATE_MEDICATION: ({ medicationId }: Params) =>
            `/medications/${medicationId}`,
        DELETE_MEDICATION: ({ medicationId }: Params) =>
            `/medications/${medicationId}`,
    },
    DEVICES: {
        GET_ACCOUNTS: ({ deviceId }: Params) => `/devices/${deviceId}/accounts`,
        REGISTER_PUSH_SUBSCRIPTION: '/devices/subscription',
        REMOVE_DEVICE: ({ deviceId }: Params) => `/devices/${deviceId}`,
    },
    NOTIFICATIONS: {
        SEND_NOTIFICATION: '/notifications/send',
        GET_USER_NOTIFICATIONS: '/notifications/',
        MARK_AS_READ: ({ notificationId }: Params) =>
            `/notifications/${notificationId}/read`,
        VAPID_PUBLIC_KEY: '/notifications/vapid-public-key',
        SUBSCRIBE: '/notifications/subscribe',
        UNSUBSCRIBE: '/notifications/unsubscribe',
    },
};

export default API_ROUTES;
