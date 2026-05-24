# UI 方針メモ

このメモは、この React / GitHub Pages サンプルの UI をどういう考え方で作っているかをまとめたものです。

## 目指した方向

今回は、単なる Vite の初期画面ではなく「GitHub Pages 上でも React の画面遷移や動きが見える小さな遊び場」を目指しました。

キーワードは次です。

- 学習用だけど、触って少し楽しい
- 1画面アプリでも、ページが変わった感じがある
- GitHub Pages の制約に引っかかりにくい
- 依存ライブラリを増やさず、React と CSS だけで作る

そのため、見た目は少し紙っぽい背景、太い線、ズレた影、動くロゴ、ページごとに変わるアクセントカラーを使っています。

## 画面構成

画面は大きく4つです。

- `Home`: 入口ページ。hash 遷移の説明を見せる
- `Lab`: ボタンを押すと実験ログが光るページ
- `Postcards`: 架空の旅先カードが並ぶページ
- `Signal`: デプロイ状態っぽいメーターと信号線のページ

ページごとに完全に別ファイルへ分けているわけではなく、今は `src/App.tsx` の中で `page.id` に応じて表示を切り替えています。

## なぜこの UI にしたか

GitHub Pages の学習では、どうしても `build`、`dist`、`base`、`Actions`、`Pages` という抽象的な話が増えます。

そこで UI 側では、次のように「見れば変化が分かる」作りにしています。

- 上部ナビを押すと URL の `#/lab` などが変わる
- 見出し、本文、背景のアクセントカラーが変わる
- ページごとにカード、ログ、メーターなど違うパーツが出る
- 動きは CSS アニメーションだけで作る

つまり、この UI は「React が GitHub Pages 上でただの静的ファイルとして配信されても、ブラウザ上では普通に状態管理や画面切り替えができる」ことを体感するためのものです。

## 使っている技術

UI の主な材料は次です。

- React
- TypeScript
- Vite
- CSS
- CSS Variables
- CSS Grid
- CSS Animation
- hash URL

外部の UI ライブラリやルーティングライブラリは使っていません。

React Router を使わなかった理由は、今回の目的が「GitHub Pages でページ遷移の雰囲気を見る最小サンプル」だからです。

GitHub Pages では、`/about` のようなパスへ直接アクセスすると 404 になることがあります。hash URL なら、サーバーに送られる実際のパスは同じ `index.html` のままで、ブラウザ内だけで `#/about` を解釈できます。

## デザインの作り方

今回の UI は、次の順番で考えています。

1. まず制約を決める

   GitHub Pages で壊れにくくするため、外部API、サーバー処理、追加ルーターを使わない方針にしました。

2. 次に体験を決める

   「ナビを押すと別ページに移動した感じがする」ことを主目的にしました。

3. ページごとの役割を決める

   Home は説明、Lab は操作、Postcards は一覧、Signal は状態表示にしています。

4. CSS の共通ルールを作る

   `--accent` と `--accent-soft` をページごとに変えて、同じ部品でもページごとに印象が変わるようにしています。

5. 最後に小さな動きを足す

   ロゴの回転、浮遊、hover 時の移動、メーターの伸縮などを CSS animation / transition で足しています。

## CSS の方針

CSS は `src/index.css` と `src/App.css` に分かれています。

`src/index.css` は全体の土台です。

- 背景色
- 文字色
- CSS Variables
- body / root / h1 / h2 などの基本スタイル

`src/App.css` はアプリ固有の見た目です。

- レイアウト
- ナビ
- ページごとのアクセントカラー
- カード
- 実験ログ
- ポストカード
- メーター
- アニメーション
- レスポンシブ対応

ページごとの色はこのように切り替えています。

```css
.page-home {
  --accent: #e94d2e;
  --accent-soft: #ffe0d6;
}

.page-lab {
  --accent: #008c72;
  --accent-soft: #c9f4e8;
}
```

React 側では、現在のページに応じて `main` にクラスを付けています。

```tsx
<main className={`app-shell page-${page.id}`}>
```

これにより、React の状態と CSS の見た目が連動します。

## 画像とアイコンの扱い

React / Vite では、画像を `import` するとビルド時に正しい `assets/` パスへ変換されます。

```tsx
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
```

GitHub Pages ではリポジトリ名付きのURLになるため、`/icons.svg` のようなドメイン直下指定は壊れやすいです。

そのため、public 配下のファイルを参照するときは `import.meta.env.BASE_URL` を使います。

```tsx
const iconSprite = `${import.meta.env.BASE_URL}icons.svg`
```

今回の4ページUIでは、主に `import` した画像を使っています。

## これから発展させるなら

次に足すなら、次の順番が良いです。

1. ページ定義を `src/pages.ts` に分ける
2. 各ページを `src/pages/Home.tsx` のように分ける
3. hash ではなく React Router に移行する
4. GitHub Pages 向けの 404 fallback を用意する
5. アニメーションやテーマをもう少し整理する

今は学習用なので、まずは1ファイルで見通せる構成を優先しています。
