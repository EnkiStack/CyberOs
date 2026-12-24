import { useState, type ReactNode } from 'react'

type SearchType = 'web' | 'video' | 'image' | 'chat' | 'media'

const YouTubeIcon = () => (
  <svg viewBox="0 0 28 20" aria-hidden="true" className="youtube-svg">
    <path
      fill="#FF0000"
      d="M27.4 3.1A3.5 3.5 0 0 0 24.9.6C22.7 0 14 0 14 0S5.3 0 3.1.6A3.5 3.5 0 0 0 .6 3.1C0 5.3 0 10 0 10s0 4.7.6 6.9a3.5 3.5 0 0 0 2.5 2.5C5.3 20 14 20 14 20s8.7 0 10.9-.6a3.5 3.5 0 0 0 2.5-2.5C28 14.7 28 10 28 10s0-4.7-.6-6.9Z"
    />
    <path fill="#FFFFFF" d="M11.2 14.3V5.7L18.6 10l-7.4 4.3Z" />
  </svg>
)

const VkVideoIcon = () => (
  <svg viewBox="0 0 28 28" aria-hidden="true">
    <rect width="28" height="28" rx="8" fill="#0077FF" />
    <path fill="#FFFFFF" d="M10.5 8v12l9.5-6-9.5-6Z" />
  </svg>
)

const GlobeIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" fill="none" stroke="#00e5ff" strokeWidth="1.8" />
    <path
      d="M2.5 12h19M12 2.5c2.8 2.8 2.8 16.2 0 19M12 2.5c-2.8 2.8-2.8 16.2 0 19"
      fill="none"
      stroke="#00e5ff"
      strokeWidth="1.5"
    />
  </svg>
)

const MagnifierIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="currentColor"
      d="M10 2a8 8 0 1 0 4.9 14.32l5.39 5.39 1.42-1.42-5.39-5.39A8 8 0 0 0 10 2Zm0 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12Z"
    />
  </svg>
)

const engineHomepages: Record<string, string> = {
  google: 'https://www.google.com',
  duckduck: 'https://duckduckgo.com',
  yandex: 'https://yandex.com',
}

type SearchRowProps = {
  placeholder: string
  label: string
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  icon: ReactNode
  iconHref: string
  iconLabel: string
  inputClassName?: string
  trailing?: ReactNode
}

function SearchRow({
  placeholder,
  label,
  value,
  onChange,
  onSubmit,
  icon,
  iconHref,
  iconLabel,
  inputClassName,
  trailing,
}: SearchRowProps) {
  return (
    <section className="search-box">
      <div className="search-box-items">
        <a
          className="search-icon"
          href={iconHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={iconLabel}
          title={iconLabel}
        >
          {icon}
        </a>
        <input
          type="search"
          enterKeyHint="search"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder={placeholder}
          aria-label={label}
          className={inputClassName}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              onSubmit()
            }
          }}
        />
        {trailing}
        <button
          type="button"
          className="search-submit"
          onClick={onSubmit}
          aria-label={`Искать: ${label}`}
          title="Искать"
        >
          <MagnifierIcon />
        </button>
      </div>
    </section>
  )
}

export function Search() {
  const [searchQuery, setSearchQuery] = useState('')
  const [videoQuery, setVideoQuery] = useState('')
  const [imageQuery, setImageQuery] = useState('')
  const [chatQuery, setChatQuery] = useState('')
  const [mediaQuery, setMediaQuery] = useState('')
  const [engine, setEngine] = useState('google')
  const [showMore, setShowMore] = useState(false)

  const openExternalSearch = (value: string, type: SearchType) => {
    const query = value.trim()
    if (!query) {
      return
    }

    const encoded = encodeURIComponent(query)
    let url = 'https://www.google.com/search?q=' + encoded

    if (type === 'video') {
      url = 'https://www.youtube.com/results?search_query=' + encoded
    } else if (type === 'image') {
      url = 'https://yandex.com/images/search?text=' + encoded
    } else if (type === 'chat') {
      url = 'https://chat.openai.com/?q=' + encoded
    } else if (type === 'media') {
      url = 'https://m.vkvideo.ru/?q=' + encoded + '&action=search'
    } else if (engine === 'duckduck') {
      url = 'https://duckduckgo.com/?q=' + encoded
    } else if (engine === 'yandex') {
      url = 'https://yandex.com/search/?text=' + encoded
    }

    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="search-container">
      <SearchRow
        placeholder="Поиск в интернете..."
        label="Веб-поиск"
        value={searchQuery}
        onChange={setSearchQuery}
        onSubmit={() => openExternalSearch(searchQuery, 'web')}
        icon={<GlobeIcon />}
        iconHref={engineHomepages[engine] ?? engineHomepages.google}
        iconLabel="Открыть поисковик"
        trailing={
          <select
            aria-label="Search engine"
            className="search-engine"
            value={engine}
            onChange={(event) => setEngine(event.target.value)}
          >
            <option value="google">Google</option>
            <option value="duckduck">DuckDuck</option>
            <option value="yandex">Yandex</option>
          </select>
        }
      />

      <SearchRow
        placeholder="Поиск фильма, аниме, сериала..."
        label="Поиск фильма аниме сериалы"
        value={mediaQuery}
        onChange={setMediaQuery}
        onSubmit={() => openExternalSearch(mediaQuery, 'media')}
        icon={<VkVideoIcon />}
        iconHref="https://m.vkvideo.ru"
        iconLabel="Открыть VK Видео"
      />

      <button
        type="button"
        className={`search-more-toggle ${showMore ? 'is-open' : ''}`}
        onClick={() => setShowMore((value) => !value)}
        aria-expanded={showMore}
        aria-controls="more-searches"
      >
        <span>Ещё поиск</span>
        <span className="search-more-caret" aria-hidden="true">▾</span>
      </button>

      <div className={`search-more ${showMore ? 'is-open' : ''}`} id="more-searches">
        <SearchRow
          placeholder="YouTube"
          label="YouTube"
          value={videoQuery}
          onChange={setVideoQuery}
          onSubmit={() => openExternalSearch(videoQuery, 'video')}
          icon={<YouTubeIcon />}
          iconHref="https://www.youtube.com"
          iconLabel="Открыть YouTube"
        />

        <SearchRow
          placeholder="Поиск изображений..."
          label="Search images"
          inputClassName="yandex-input"
          value={imageQuery}
          onChange={setImageQuery}
          onSubmit={() => openExternalSearch(imageQuery, 'image')}
          icon={
            <img
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTEaD8dCtJfUONN7JGwxsMfb0GQ1ArXYiSfKxJAMzH2ew&s=10"
              alt=""
              className="yandex-icon"
            />
          }
          iconHref="https://yandex.com/images"
          iconLabel="Открыть Яндекс Картинки"
        />

        <SearchRow
          placeholder="Спросить ChatGPT..."
          label="ChatGPT"
          value={chatQuery}
          onChange={setChatQuery}
          onSubmit={() => openExternalSearch(chatQuery, 'chat')}
          icon={
            <img
              src="data:image/png;base64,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"
              alt=""
            />
          }
          iconHref="https://chat.openai.com"
          iconLabel="Открыть ChatGPT"
        />
      </div>
    </div>
  )
}
