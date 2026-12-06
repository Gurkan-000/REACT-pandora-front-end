export const API_URL: string = (
    import.meta.env.VITE_API_URL ?? 'https://spring-pandora-back-end.onrender.com'
).replace(/\/$/, '');