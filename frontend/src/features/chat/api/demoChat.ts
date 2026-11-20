export function requestDemoReply(signal: AbortSignal): Promise<string> {
  return new Promise((resolve, reject) => {
    function cancel() {
      window.clearTimeout(timer)
      reject(signal.reason)
    }

    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', cancel)

      if (!navigator.onLine) {
        reject(new Error('Çevrimdışısınız. Bağlantınızı kontrol edip yeniden deneyin.'))
        return
      }

      resolve('Bu bir örnek asistan yanıtı. Gerçek sohbet bağlantısı hazır olduğunda Yusuf’un onaylı portfolyo bilgilerinden yanıt vereceğim.')
    }, 650)

    signal.addEventListener('abort', cancel, { once: true })
  })
}
