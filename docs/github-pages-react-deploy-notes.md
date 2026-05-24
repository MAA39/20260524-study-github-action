# React を GitHub Pages に公開したときの経緯と解説

このメモは、Vite + React の最小アプリを GitHub Pages に公開する途中で起きたことを、あとから読み返せるようにまとめたものです。

## まず何をしようとしていたか

目的は、React アプリを GitHub Pages で公開することでした。

GitHub Pages は、サーバー上で React を実行する場所ではありません。ビルド済みの静的ファイルを配信する場所です。

React/Vite の場合は、開発中のファイルをそのまま公開するのではなく、次の流れになります。

```text
src/App.tsx などの開発用ファイル
  ↓ npm run build
dist/ に HTML/CSS/JS が生成される
  ↓ GitHub Actions が dist/ を GitHub Pages に渡す
GitHub Pages が URL として公開する
```

今回の公開先は次の URL です。

```text
https://maa39.github.io/20260524-study-github-action/
```

## 用語を2歩手前から

### Git

Git は、ファイルの変更履歴を管理する道具です。

今回でいうと、React アプリのファイルや GitHub Actions の設定ファイルを「この時点の成果物」として記録するために使いました。

主に使った概念は次の3つです。

- `git init`: このフォルダを Git 管理下にする
- `git commit`: 現在の変更を履歴として保存する
- `git push`: ローカルPCの履歴を GitHub に送る

### GitHub

GitHub は、Git の履歴をインターネット上に置いて共有するサービスです。

今回作成したリポジトリは次です。

```text
https://github.com/MAA39/20260524-study-github-action
```

### リポジトリ

リポジトリは、プロジェクトの置き場です。

今回のリポジトリには、React アプリ本体、設定ファイル、GitHub Actions の workflow が入っています。

### GitHub Pages

GitHub Pages は、GitHub リポジトリから静的サイトを公開する機能です。

静的サイトとは、HTML、CSS、JavaScript、画像などのファイルだけで動くサイトです。

GitHub Pages では、PHP、Ruby、Python などのサーバー側処理は動きません。React アプリは、ビルドすると最終的に HTML/CSS/JS になるため公開できます。

### GitHub Actions

GitHub Actions は、GitHub 上で自動処理を実行する仕組みです。

今回の役割は次です。

```text
main ブランチに push される
  ↓
GitHub Actions が起動する
  ↓
npm ci で依存関係を入れる
  ↓
npm run build で dist/ を作る
  ↓
dist/ を GitHub Pages にデプロイする
```

### workflow

workflow は、GitHub Actions に「何を自動実行するか」を書いた設定ファイルです。

今回追加したファイルはこれです。

```text
.github/workflows/deploy.yml
```

このファイルに、React アプリをビルドして GitHub Pages に公開する手順を書きました。

### gh

`gh` は GitHub CLI のコマンドです。

ブラウザを開かなくても、ターミナルから GitHub の操作ができます。

今回使った例です。

```bash
gh auth status
gh run list --repo MAA39/20260524-study-github-action --limit 5
gh api repos/MAA39/20260524-study-github-action/pages -X POST -f build_type=workflow
```

### keyring / Keychain

`keyring` は、OS が持っている安全な秘密情報置き場です。

macOS の場合は、主に Keychain です。日本語UIでは「キーチェーンアクセス」として見えます。

GitHub CLI は、GitHub の認証トークンを普通のテキストファイルにそのまま保存するのではなく、可能なら macOS Keychain に保存します。

`gh auth status` で次のように出た場合:

```text
✓ Logged in to github.com as MAA39 (keyring)
```

これは、GitHub CLI が GitHub の認証情報を Keychain から読めているという意味です。

### token

token は、パスワードの代わりに使う認証用の文字列です。

GitHub CLI は、この token を使って GitHub API にアクセスします。

### sandbox

sandbox は、コマンドを安全な範囲に閉じ込めて実行する仕組みです。

Codex はデフォルトで、ファイル書き込み、ネットワーク、Keychain、SSH、GitHub 認証情報などへのアクセスを制限することがあります。

今回の重要なポイントは、あなたの通常ターミナルでは `gh` が Keychain を読めた一方で、Codex の通常実行では Keychain を読めなかったことです。

```text
あなたの通常ターミナル
  gh auth status
  → Keychain を読める
  → GitHub 認証に成功

Codex の通常 sandbox 実行
  gh auth status
  → Keychain を読めない
  → token がない、または無効に見える
  → GitHub 認証に失敗

Codex の承認付き実行
  gh auth status
  → sandbox 外で実行
  → Keychain を読める
  → GitHub 認証に成功
```

### escalated / 承認付き実行

Codex で sandbox の外側に出てコマンドを実行することです。

GitHub CLI、Keychain、SSH、Git push のように、ローカルPCの認証情報や外部サービスへのアクセスが必要な操作では、承認付き実行が必要になることがあります。

## 今回やったこと

### 1. Vite + React プロジェクトを作成した

空のフォルダに Vite + React + TypeScript のプロジェクトを作りました。

```bash
npm create vite@latest . -- --template react-ts
```

その後、依存関係をインストールし、開発サーバーの起動を確認しました。

### 2. ビルドを確認した

GitHub Pages に置ける形になるか確認するため、ビルドを実行しました。

```bash
npm run build
```

結果として `dist/` が生成されました。

```text
dist/index.html
dist/assets/index-xxxxx.js
dist/assets/index-xxxxx.css
```

ここで確認したかったことは、React アプリがビルド後には静的ファイルになる、という点です。

### 3. Vite の base を設定した

GitHub Pages のプロジェクトサイトは、URL がリポジトリ名つきになります。

```text
https://maa39.github.io/20260524-study-github-action/
```

そのため、Vite の設定に `base` を追加しました。

```ts
export default defineConfig({
  plugins: [react()],
  base: "/20260524-study-github-action/",
})
```

これを入れないと、公開後に JavaScript や CSS の読み込み先がずれて、画面が真っ白になることがあります。

### 4. GitHub Actions workflow を追加した

次のファイルを追加しました。

```text
.github/workflows/deploy.yml
```

この workflow は、`main` に push されたときに次を実行します。

```text
checkout
setup-node
npm ci
npm run build
dist/ を Pages artifact としてアップロード
GitHub Pages に deploy
```

### 5. Git リポジトリを初期化してコミットした

最初は `.git` がなかったため、Git 管理を開始しました。

```bash
git init
git add .
git commit -m "Create React GitHub Pages app"
```

作成されたコミットは次です。

```text
df74b39 Create React GitHub Pages app
```

### 6. GitHub リポジトリを作成した

GitHub 上に次のリポジトリを作成しました。

```text
https://github.com/MAA39/20260524-study-github-action
```

### 7. 最初の push が SSH で失敗した

最初の remote は SSH URL でした。

```text
git@github.com:MAA39/20260524-study-github-action.git
```

この状態で push すると、SSH 公開鍵の設定が必要です。

実際には次のように失敗しました。

```text
git@github.com: Permission denied (publickey).
fatal: Could not read from remote repository.
```

これは、GitHub 側にこのMacのSSH公開鍵が登録されていない、または Codex 実行環境から SSH 認証が使えないためです。

### 8. gh 認証が変に見えた

あなたのターミナルでは、`gh auth status` が成功していました。

```text
✓ Logged in to github.com as MAA39 (keyring)
✓ Git operations for github.com configured to use https protocol.
```

しかし Codex の通常実行では、同じような確認が失敗していました。

これは、Codex の通常 sandbox 実行が macOS Keychain にアクセスできなかったためです。

承認付き実行では、`gh auth status` が成功しました。

つまり、GitHub CLI の認証自体が壊れていたのではなく、Codex の実行環境が通常ターミナルとは違っていた、ということです。

### 9. remote を HTTPS に変更して push した

SSH ではなく、GitHub CLI の HTTPS 認証を使えるように、remote を HTTPS に変更しました。

```bash
git remote set-url origin https://github.com/MAA39/20260524-study-github-action.git
```

その後、push しました。

```bash
git push -u origin main
```

push は成功しました。

```text
main -> main
branch 'main' set up to track 'origin/main'
```

### 10. GitHub Actions は動いたが、GitHub Pages 未有効化で失敗した

push 後、GitHub Actions は起動しました。

しかし deploy job で次のエラーが出ました。

```text
Error: Failed to create deployment (status: 404)
Ensure GitHub Pages has been enabled
```

これは、workflow ファイルは存在していても、リポジトリの GitHub Pages 機能がまだ有効化されていなかったためです。

### 11. GitHub Pages を workflow モードで有効化した

GitHub API を使って、GitHub Pages を Actions workflow 公開モードで有効化しました。

```bash
gh api repos/MAA39/20260524-study-github-action/pages -X POST -f build_type=workflow
```

返ってきた設定では、次のようになりました。

```text
build_type: workflow
html_url: https://maa39.github.io/20260524-study-github-action/
https_enforced: true
```

### 12. GitHub Actions を再実行して成功を確認した

GitHub Pages を有効化したあと、失敗していた workflow を再実行しました。

再実行後の状態は成功でした。

```text
completed  success  Deploy React to GitHub Pages
```

これにより、`main` ブランチの内容をビルドし、`dist/` を GitHub Pages にデプロイする流れが通ったことを確認できました。

## なぜ混乱したか

今回の混乱ポイントは、問題が1つではなく複数重なっていたことです。

```text
1. React を GitHub Pages に出すには build が必要
2. GitHub Pages のプロジェクトURLには base 設定が必要
3. GitHub Actions workflow が必要
4. ローカルフォルダは最初 Git リポジトリではなかった
5. GitHub リポジトリもまだ存在していなかった
6. push 先の remote が SSH だった
7. SSH 認証が使えなかった
8. gh は通常ターミナルでは認証成功していた
9. しかし Codex sandbox では Keychain を読めず認証失敗に見えた
10. push 後も GitHub Pages 自体が未有効化で deploy が失敗した
```

それぞれ別の層の問題です。

```text
React/Vite の問題
  → base と build

Git/GitHub の問題
  → repo 作成、remote、push

認証の問題
  → SSH、HTTPS、gh、Keychain

Codex 実行環境の問題
  → sandbox と承認付き実行

GitHub Pages 設定の問題
  → Pages を workflow モードで有効化
```

## 解決したこと

現時点で解決したことは次です。

- Vite + React アプリを作成した
- `npm run build` が成功することを確認した
- GitHub Pages 用に `base` を設定した
- GitHub Actions workflow を追加した
- ローカル Git リポジトリを初期化した
- 初期コミットを作成した
- GitHub リポジトリを作成した
- SSH push 失敗の原因を切り分けた
- `gh` 認証が sandbox と Keychain の問題で違って見えていたことを確認した
- remote を HTTPS に変更した
- `main` ブランチを GitHub に push した
- GitHub Pages を `workflow` モードで有効化した
- GitHub Actions を再実行し、Pages deploy の成功を確認した

## 今後同じことをやるときの最短手順

最短では、次の流れです。

```bash
npm create vite@latest . -- --template react-ts
npm install
npm run build
```

`vite.config.ts` に `base` を設定します。

```ts
base: "/リポジトリ名/",
```

GitHub Actions workflow を追加します。

```text
.github/workflows/deploy.yml
```

GitHub リポジトリを作って push します。

```bash
git init
git add .
git commit -m "Create React GitHub Pages app"
gh repo create リポジトリ名 --public --source=. --remote=origin --push
```

もし GitHub Pages が未有効化で deploy が 404 になったら、Pages を workflow モードで有効化します。

```bash
gh api repos/OWNER/REPO/pages -X POST -f build_type=workflow
```

## 今後の判断基準

React を GitHub Pages に出すときは、次の考え方で見ると整理しやすいです。

```text
React のコードを書いた
  ↓
GitHub Pages に直接置くのではない
  ↓
npm run build で静的ファイルにする
  ↓
GitHub Actions で dist/ を Pages に渡す
  ↓
GitHub Pages がURLとして公開する
```

認証で迷ったときは、次のように分けます。

```text
自分の通常ターミナルで gh auth status が成功するか
  ↓
成功するなら gh の認証自体はOK

Codex の通常実行で失敗するか
  ↓
失敗するなら sandbox / Keychain アクセスの問題の可能性が高い

Codex の承認付き実行で成功するか
  ↓
成功するなら、通常ターミナルとの差分は実行権限
```

## 参考リンク

- GitHub Pages: https://docs.github.com/pages
- GitHub Pages REST API: https://docs.github.com/rest/pages/pages
- GitHub CLI manual: https://cli.github.com/manual/
- Vite static deploy guide: https://vite.dev/guide/static-deploy.html
