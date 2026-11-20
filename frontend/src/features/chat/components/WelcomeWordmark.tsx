export function WelcomeWordmark() {
  return (
    <h1 id="welcome-title" className="welcome-wordmark">
      <span className="welcome-wordmark__track">
        <span className="welcome-wordmark__text">
          Yusuf <span className="welcome-wordmark__accent">AI Assistant</span>
        </span>
        <span aria-hidden="true" className="welcome-wordmark__caret" />
      </span>
    </h1>
  )
}
