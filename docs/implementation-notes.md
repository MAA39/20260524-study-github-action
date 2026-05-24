# 実装メモ

このメモは、このプロジェクトがどう実装されているかをまとめたものです。

## 全体像

このプロジェクトは、Vite + React + TypeScript の静的フロントエンドです。

GitHub Pages に置いているのは、React のソースコードそのものではありません。`npm run build` によって生成される `dist/` の中身です。

流れは次です。

```text
src/ の React コード
  ↓ npm run build
dist/ の静的ファイル
  ↓ GitHub Actions
GitHub Pages
```

## 主要ファイル

主に触っているファイルは次です。

```text
src/App.tsx
src/App.css
src/index.css
vite.config.ts
.github/workflows/deploy.yml
```

### src/App.tsx

React の画面本体です。

現在は1つのファイル内で、4ページ分の表示を切り替えています。

重要な型はこれです。

```tsx
type PageId = 'home' | 'lab' | 'postcards' | 'signal'
```

ページ情報は配列で持っています。

```tsx
const pages: Page[] = [
  {
    id: 'home',
    label: 'Home',
    kicker: 'GitHub Pages playground',
    title: 'Hash航路の小さな旅',
    note: 'React Routerなしで、URLのhashだけを使ってページ遷移を体験します。',
  },
]
```

ページの追加は、基本的にはこの `pages` 配列に定義を足し、下の表示分岐を追加する形です。

### src/App.css

アプリ固有の見た目を管理しています。

例えば、アプリ全体の枠は `.app-shell`、上部ナビは `.top-nav`、メインビジュアルは `.stage` です。

ページごとの色は `.page-home`、`.page-lab` などで CSS Variables を上書きしています。

### src/index.css

全体の土台です。

body、root、文字色、背景、共通のCSS変数などを定義しています。

### vite.config.ts

GitHub Pages で重要なのは `base` です。

```ts
base: "/20260524-study-github-action/",
```

GitHub Pages のプロジェクトサイトは、URL が次のようになります。

```text
https://maa39.github.io/20260524-study-github-action/
```

そのため、JS、CSS、画像などの参照パスにも `/20260524-study-github-action/` が必要です。

### .github/workflows/deploy.yml

GitHub Actions の設定です。

`main` に push されたとき、次の処理をします。

```text
1. リポジトリを checkout
2. Node.js を準備
3. npm ci
4. npm run build
5. dist/ を artifact としてアップロード
6. GitHub Pages に deploy
```

## 画面遷移の仕組み

React Router は使っていません。

代わりに、URL の hash を使っています。

```text
https://maa39.github.io/20260524-study-github-action/#/home
https://maa39.github.io/20260524-study-github-action/#/lab
https://maa39.github.io/20260524-study-github-action/#/postcards
https://maa39.github.io/20260524-study-github-action/#/signal
```

hash は `#` 以降の部分です。

ブラウザは `#` 以降をサーバーへ送らないため、GitHub Pages から見ると常に同じ `index.html` を返せばよい状態になります。

これにより、GitHub Pages でよくある「直接 `/about` を開くと 404 になる」問題を避けています。

実装はこの関数です。

```tsx
const getPageFromHash = (): PageId => {
  const hash = window.location.hash.replace(/^#\/?/, '') as PageId
  return pages.some((page) => page.id === hash) ? hash : 'home'
}
```

hash が変わったら state を更新します。

```tsx
useEffect(() => {
  const syncPage = () => setActivePage(getPageFromHash())

  window.addEventListener('hashchange', syncPage)
  syncPage()

  return () => window.removeEventListener('hashchange', syncPage)
}, [])
```

現在のページは `activePage` として持ちます。

```tsx
const [activePage, setActivePage] = useState<PageId>(getPageFromHash)
```

表示は `page.id` で分岐しています。

```tsx
{page.id === 'lab' && (
  <section className="lab-page" aria-label="実験室">
    ...
  </section>
)}
```

## 状態管理

状態管理ライブラリは使っていません。

今ある状態は主に2つです。

```tsx
const [activePage, setActivePage] = useState<PageId>(getPageFromHash)
const [count, setCount] = useState(0)
```

`activePage` は現在のページを表します。

`count` は Lab ページのボタンを押した回数です。

## GitHub Pages 向けに気をつけていること

### 1. base を設定する

GitHub Pages のプロジェクトサイトでは、`vite.config.ts` の `base` が重要です。

これを入れないと、ビルド後の JS や CSS がドメイン直下を見に行き、画面が真っ白になることがあります。

### 2. public ファイルをドメイン直下で参照しない

次のような指定は GitHub Pages では壊れやすいです。

```tsx
<use href="/icons.svg#github-icon" />
```

この場合、ブラウザは次を見に行きます。

```text
https://maa39.github.io/icons.svg
```

正しくはリポジトリ名付きのパスです。

```text
https://maa39.github.io/20260524-study-github-action/icons.svg
```

そのため、public のファイルを参照する場合は `import.meta.env.BASE_URL` を使います。

```tsx
const iconSprite = `${import.meta.env.BASE_URL}icons.svg`
```

### 3. SPA の通常パス遷移を避ける

GitHub Pages では、`/about` のようなパスへ直接アクセスすると 404 になることがあります。

今回は hash URL を使っているため、この問題を避けています。

## ローカルで確認するコマンド

開発サーバーを起動します。

```bash
npm run dev
```

ビルドできるか確認します。

```bash
npm run build
```

lint を確認します。

```bash
npm run lint
```

## デプロイの流れ

変更したら commit して push します。

```bash
git add .
git commit -m "変更内容"
git push
```

push すると GitHub Actions が自動で走ります。

確認は次です。

```bash
gh run list --repo MAA39/20260524-study-github-action --limit 3
```

最新の workflow を追う場合は次です。

```bash
gh run watch <run-id> --repo MAA39/20260524-study-github-action --exit-status
```

## 今の実装の意図

今は、学習しやすさを優先して大きく分割していません。

理由は、最初の段階でファイル数を増やすと、GitHub Pages、Vite、React、Actions のどこで何が起きているか追いにくくなるためです。

ただし、ページが増えるなら次のように分けると良いです。

```text
src/pages/Home.tsx
src/pages/Lab.tsx
src/pages/Postcards.tsx
src/pages/Signal.tsx
src/pages.ts
```

今の構成は、学習用の最小サンプルとしては十分ですが、本格的なアプリにするなら分割した方が保守しやすくなります。

## 次に学ぶとよいこと

このプロジェクトの次に学ぶなら、順番は次が自然です。

1. hash routing と normal routing の違い
2. React Router の導入
3. GitHub Pages の 404 fallback
4. Vite の `base` と asset path
5. GitHub Actions の job / step / artifact
6. Pages 以外のホスティング、たとえば Cloudflare Pages や Vercel
