import { type CSSProperties, useEffect, useMemo, useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'

type PageId = 'home' | 'lab' | 'postcards' | 'signal'

type Page = {
  id: PageId
  label: string
  kicker: string
  title: string
  note: string
}

const pages: Page[] = [
  {
    id: 'home',
    label: 'Home',
    kicker: 'GitHub Pages playground',
    title: 'Hash航路の小さな旅',
    note: 'React Routerなしで、URLのhashだけを使ってページ遷移を体験します。',
  },
  {
    id: 'lab',
    label: 'Lab',
    kicker: 'Tiny experiment room',
    title: '押すたびに実験ログが増える部屋',
    note: '状態が変わるページ。GitHub Pages上でも普通のReactアプリとして動きます。',
  },
  {
    id: 'postcards',
    label: 'Postcards',
    kicker: 'Mini gallery',
    title: '架空の旅先から届いたカード',
    note: 'ページが変わると、見える情報とレイアウトも変わることを確認できます。',
  },
  {
    id: 'signal',
    label: 'Signal',
    kicker: 'Status console',
    title: '公開サイトからの信号を読む',
    note: 'ビルドされた静的ファイルだけでも、こうしたUI表現は問題なく配信できます。',
  },
]

const experiments = [
  'Viteがdistを作る',
  'Actionsがbuildを走らせる',
  'Pagesが静的ファイルを配る',
  'hashで画面だけ切り替える',
]

const postcards = [
  ['Moon Market', '月面の屋台街。湯気だけが低重力でゆっくり逃げる。'],
  ['Neon Harbor', '看板の光が波にほどける、夜更かし用の港。'],
  ['Paper Forest', '紙でできた森。歩くたびに小さな栞が落ちる。'],
  ['Clock Cafe', '注文したコーヒーだけ、三分前から届いている。'],
]

const getPageFromHash = (): PageId => {
  const hash = window.location.hash.replace(/^#\/?/, '') as PageId
  return pages.some((page) => page.id === hash) ? hash : 'home'
}

function App() {
  const [activePage, setActivePage] = useState<PageId>(getPageFromHash)
  const [count, setCount] = useState(0)

  useEffect(() => {
    const syncPage = () => setActivePage(getPageFromHash())

    window.addEventListener('hashchange', syncPage)
    syncPage()

    return () => window.removeEventListener('hashchange', syncPage)
  }, [])

  const page = useMemo(
    () => pages.find((item) => item.id === activePage) ?? pages[0],
    [activePage],
  )

  return (
    <main className={`app-shell page-${page.id}`}>
      <nav className="top-nav" aria-label="ページ">
        <a className="brand" href="#/home" aria-label="Home">
          <img src={viteLogo} alt="" />
          <span>Pages Lab</span>
        </a>
        <div className="nav-links">
          {pages.map((item) => (
            <a
              key={item.id}
              className={item.id === page.id ? 'active' : ''}
              href={`#/${item.id}`}
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      <section className="stage" aria-labelledby="page-title">
        <div className="stage-copy">
          <p className="kicker">{page.kicker}</p>
          <h1 id="page-title">{page.title}</h1>
          <p className="lead">{page.note}</p>
        </div>

        <div className="stage-visual" aria-hidden="true">
          <img src={heroImg} className="portal-base" alt="" />
          <img src={reactLogo} className="portal-react" alt="" />
          <span className="spark spark-one"></span>
          <span className="spark spark-two"></span>
          <span className="spark spark-three"></span>
        </div>
      </section>

      {page.id === 'home' && (
        <section className="panel-grid" aria-label="遷移の説明">
          <article>
            <span>01</span>
            <h2>URLが変わる</h2>
            <p>`#/lab` のようにhashが変わるので、ページ移動を目で追えます。</p>
          </article>
          <article>
            <span>02</span>
            <h2>再読み込みに強い</h2>
            <p>GitHub Pagesでも同じHTMLを開くため、まず学習用に扱いやすい方式です。</p>
          </article>
          <article>
            <span>03</span>
            <h2>依存を増やさない</h2>
            <p>React Routerを入れず、今のReactだけで遷移の感覚を確認します。</p>
          </article>
        </section>
      )}

      {page.id === 'lab' && (
        <section className="lab-page" aria-label="実験室">
          <button className="big-button" type="button" onClick={() => setCount(count + 1)}>
            Run experiment {count + 1}
          </button>
          <div className="logbook">
            {experiments.map((item, index) => (
              <p key={item} className={index < count % 5 ? 'lit' : ''}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                {item}
              </p>
            ))}
          </div>
        </section>
      )}

      {page.id === 'postcards' && (
        <section className="postcards-page" aria-label="ポストカード">
          {postcards.map(([place, message], index) => (
            <article
              key={place}
              className="postcard"
              style={{ '--tilt': `${index % 2 ? 2 : -2}deg` } as CSSProperties}
            >
              <span>{place}</span>
              <p>{message}</p>
            </article>
          ))}
        </section>
      )}

      {page.id === 'signal' && (
        <section className="signal-page" aria-label="信号">
          <div className="meter">
            <span></span>
          </div>
          <div className="readout">
            <p>DEPLOYMENT</p>
            <strong>ONLINE</strong>
            <small>Static files are answering from GitHub Pages.</small>
          </div>
          <div className="signal-lines" aria-hidden="true">
            <i></i>
            <i></i>
            <i></i>
            <i></i>
          </div>
        </section>
      )}
    </main>
  )
}

export default App
