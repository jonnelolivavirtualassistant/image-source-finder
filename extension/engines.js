// Shared engine definitions. Loaded by the service worker (importScripts) and extension pages.
// `byUrl` builds a GET URL for a public image URL.
// `upload` describes a multipart form POST for a local image (field + how to encode it).
const ENGINES = {
  google: {
    label: 'Google Lens',
    byUrl: (u) => `https://lens.google.com/uploadbyurl?url=${encodeURIComponent(u)}`,
    upload: () => ({ action: `https://lens.google.com/v3/upload?ep=ccm&s=&st=${Date.now()}`, field: 'encoded_image', as: 'file' })
  },
  bing: {
    label: 'Bing Visual Search',
    byUrl: (u) => `https://www.bing.com/images/search?view=detailv2&iss=sbi&q=imgurl:${encodeURIComponent(u)}`,
    upload: () => ({ action: 'https://www.bing.com/images/search?view=detailv2&iss=sbiupload', field: 'imageBin', as: 'base64' })
  },
  tineye: {
    label: 'TinEye',
    byUrl: (u) => `https://tineye.com/search?url=${encodeURIComponent(u)}`,
    upload: () => ({ action: 'https://tineye.com/search', field: 'image', as: 'file' })
  },
  yandex: {
    label: 'Yandex Images',
    byUrl: (u) => `https://yandex.com/images/search?rpt=imageview&url=${encodeURIComponent(u)}`,
    upload: () => ({ action: 'https://yandex.com/images/search?rpt=imageview', field: 'upfile', as: 'file' })
  }
};
