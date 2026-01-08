export * from './warehouse';
export * from './call';
export * from './order';

// App-wide constants
export const APP_NAME = 'AnyCaller';
export const APP_VERSION = '1.0.0';

export const PHONE_REGEX = /^0\d{1,2}-?\d{3,4}-?\d{4}$/;
export const ORDER_NUMBER_REGEX = /^MONO-\d{4}$/;

export const DATE_FORMAT = 'DD/MM/YYYY';
export const TIME_FORMAT = 'HH:mm';
export const DATETIME_FORMAT = 'DD/MM/YYYY HH:mm';