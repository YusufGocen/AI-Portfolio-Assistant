export function WelcomeWordmark() {
  return (
    <h1 id="welcome-title" className="welcome-wordmark">
      <span className="welcome-wordmark__track">
        <span className="welcome-wordmark__text">Yusuf AI Assistant</span>
        <span aria-hidden="true" className="welcome-wordmark__front">
          <span className="welcome-wordmark__beam" />
        </span>
      </span>
    </h1>
  )
}
