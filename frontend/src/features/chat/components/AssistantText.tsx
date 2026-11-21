const linkPattern = /(https?:\/\/[^\s<>()\]]+|(?:mailto:)?[\w.+-]+@[\w.-]+\.[a-z]{2,})/gi

export function AssistantText({ content }: { content: string }) {
  const plainText = content.replace(/\*\*(?=\S)([^\n]+?)(?<=\S)\*\*/g, '$1')
  return plainText.split(linkPattern).map((part, index) => {
    if (index % 2 === 0) return part
    const value = part.replace(/[.,;:!?]+$/, '')
    const href = /^(https?:\/\/|mailto:)/i.test(value) ? value : 'mailto:' + value
    return (
      <span key={index}>
        <a href={href} className="underline underline-offset-2" target="_blank" rel="noopener noreferrer">
          {value.replace(/^mailto:/i, '')}
        </a>
        {part.slice(value.length)}
      </span>
    )
  })
}
