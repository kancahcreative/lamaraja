import { route } from '../worker.js';
export const onRequest = ({ request, env }) => route(request, env);
