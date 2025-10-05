// src/utils/toast.js
import { toast as t } from 'react-toastify';

export const success = (msg) => t.success(msg);
export const error = (msg) => t.error(msg);
export const info = (msg) => t.info(msg);
export const warn = (msg) => t.warn(msg);