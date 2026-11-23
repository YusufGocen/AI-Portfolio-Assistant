import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

const plugins = [remarkGfm]

export function AssistantText({ content }: { content: string }) {
  return (
    <div className="space-y-2 whitespace-normal [&_p]:whitespace-pre-line [&_ol]:list-decimal [&_ul]:list-disc [&_ol]:pl-5 [&_ul]:pl-5 [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-slate-50 [&_pre]:p-3 [&_pre]:whitespace-pre">
      <Markdown remarkPlugins={plugins} skipHtml components={{
        a: props => <a href={props.href} className="underline underline-offset-2" target="_blank" rel="noopener noreferrer">{props.children}</a>,
        img: props => <span>{props.alt}</span>,
      }}>{content}</Markdown>
    </div>
  )
}
