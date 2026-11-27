import { AssistantWidget } from '../features/widget/AssistantWidget'

export function WidgetDemoPage() {
  return (
    <div className="widget-demo">
      <header><a href="/">Yusuf Göçen</a><span>Asistan Widget’ı</span></header>
      <main>
        <p className="widget-demo-eyebrow">PORTFÖY ÖNİZLEMESİ</p>
        <h1>Bir sohbetle<br />başlayalım.</h1>
        <p>Sağ alttaki asistanı açarak projelerim, deneyimlerim ve teknik becerilerim hakkında soru sorabilirsin.</p>
        <div className="widget-demo-cards">
          <article><span>Web & mobil</span><h2>Kullanıcı deneyimi</h2><p>React, Next.js ve React Native</p></article>
          <article><span>Backend & AI</span><h2>Uçtan uca geliştirme</h2><p>Java, Spring Boot, Python ve FastAPI</p></article>
        </div>
      </main>
      <AssistantWidget />
    </div>
  )
}
