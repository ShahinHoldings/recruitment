export const siteUrl = 'https://recruitment.bd';

export const siteImage = {
  url: '/icon-512.png',
  width: 512,
  height: 512,
  alt: 'recruitment.bd',
};

export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
