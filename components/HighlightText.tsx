type Props = {
  text: string
  search: string
}

export default function HighlightText({ text, search }: Props) {
  if (!search.trim()) return <>{text}</>

  // Escape regex special characters
  const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

  const regex = new RegExp(`(${escapedSearch})`, 'gi')

  const parts = text.split(regex)

  return (
    <>
      {parts.map((part, index) =>
        part.toLowerCase() === search.toLowerCase() ? (
          <mark
            key={index}
            className="
              bg-yellow-200
              text-black
              px-0.5
              rounded
              transition-colors
              duration-200
            "
          >
            {part}
          </mark>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  )
}
