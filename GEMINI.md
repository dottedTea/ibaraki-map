# GEMINI.md

このリポジトリでコードの作成・修正・レビューを行う AI エージェント向けの共通指針です。

## 1. プロジェクト概要・環境

- **技術スタック**: Next.js (App Router / React Compiler) + React + TypeScript + Tailwind CSS v4 + Biome + `@vis.gl/react-google-maps` + `@base-ui/react`
- **ツールバージョン管理**: Node.js と pnpm のバージョンは `mise.toml` で一元管理します。コマンド実行時は `mise` 管理の Node.js / pnpm（例: `mise exec -- pnpm ...`）を使用してください。
- **デプロイ制約**: GitHub Pages への静的エクスポート（`actions/configure-pages` が `output: "export"` を注入）で配信されます。SSR 専用機能や静的エクスポートと互換性のない設定（例: `next.config.ts` の `headers()` 等）は追加しないでください。

## 2. 厳密な型定義 (TypeScript)

- `any`、不要な型アサーション（`as`）、非 null アサーション（`!`）を使用しないでください。
- 型の絞り込みには型ガード関数（`isXxx`）や判別可能なユニオン型（discriminated union）を使用してください。
- JSON や外部データなど境界から入るデータは `unknown` として受け取り、実行時バリデーションを通してからドメイン型へ変換してください。
- ユニオン型の網羅性チェックには `Record<Union, ...>` または `never` を使った網羅的 `switch` を用いてください。
- 変更不要な配列・オブジェクトには `readonly` や `as const` を付与してください。
- 型のみをインポートする場合は `import type` を使用してください。

## 3. バレルインポートの禁止

- `src/` 配下に再エクスポート専用の `index.ts` / `index.tsx`（バレルファイル）を作成しないでください。
- インポート時は常に具体的なファイルパスを直接指定してください（例: `@/types/pin`、`@/components/GlobalModal`）。
- 外部ライブラリがサブパスエクスポートを提供している場合はサブパスからインポートしてください（例: `@base-ui/react/dialog`、`@base-ui/react/checkbox`）。
- Biome の `performance.noBarrelFile` および `performance.noReExportAll`（error）で機械的に検証されます。

## 4. セキュリティ（Public リポジトリ前提）

- **機密情報・個人情報の書き込み厳禁**: このリポジトリは Public です。個人情報（氏名・メールアドレス・電話番号・自宅住所等）、API キー、トークン、パスワード、シークレット、内部エンドポイントなどをソースコード・設定ファイル・JSON・コメント・コミット履歴に絶対に書き込まないでください。
- 秘密情報は `.env.local`（`.gitignore` 対象）または GitHub Secrets で管理し、`.env*` ファイルは絶対にコミットしないでください。
- `NEXT_PUBLIC_*` 環境変数はクライアントに公開される値として扱ってください（Google Maps API キー等は HTTP リファラー制限を前提とし、秘密鍵や管理者トークンを `NEXT_PUBLIC_*` に置かないでください）。
- 外部 URL をリンクに使う場合は `http:` / `https:` プロトコルのみを許可し、`javascript:` や `data:` などの危険なスキームを拒否してください。
- 外部埋め込みの識別子（YouTube 動画 ID など）は形式を検証してから使用してください。
- `target="_blank"` を持つリンクには必ず `rel="noopener noreferrer"` を付与してください。
- `dangerouslySetInnerHTML` は原則使用しないでください。JSON-LD 出力などやむを得ない場合は `<` を `\u003c` にエスケープして XSS を防いでください。
- サプライチェーン対策として、`pnpm-workspace.yaml` の `allowBuilds` は必要なパッケージ以外 `false` を維持し、未承認のビルドスクリプトを安易に許可しないでください。

## 5. パフォーマンス

- デフォルトは Server Component とし、`"use client"` は状態管理やブラウザ API が必要な最小範囲に限定してください。
- React Compiler が有効なため、不要な手動 `useMemo` / `useCallback` の乱用を避けてください。
- 不要なラッパー DOM 要素や `transition: all` を避け、アニメーション対象プロパティ（例: `opacity`）を明示してください。
- 画像には `next/image` を使用し、`width` / `height` / `sizes` を適切に設定してください。
- Web フォントは `next/font` で読み込み、`display: "swap"` を指定してください。
- バンドルサイズ肥大化を避け、不要な依存パッケージを追加しないでください。

## 6. アクセシビリティ (a11y)

- `<html lang="ja">` を設定し、セマンティック HTML（`<header>`, `<main>`, `<button type="button">` 等）を使用してください。
- アイコンのみの操作ボタンには `aria-label` を付与し、装飾アイコンには `aria-hidden="true"` を付与してください。
- `@base-ui/react` のセマンティック部品（`<Dialog.Title>`、ラベル付き `<CheckboxGroup>` 等）を正しく使用してください。
- キーボード操作時のフォーカス表示（`focus-visible`）を確保し、モーダルは画面サイズ・ズームに関わらずスクロール可能にしてください。
- テキストと背景のコントラスト比は WCAG AA 基準（通常テキスト 4.5:1 以上）を満たしてください。
- `window.alert` などのブロッキング UI は避け、`role="status"` / `aria-live="polite"` を使った非ブロッキング通知にしてください。
- `@media (prefers-reduced-motion: reduce)` を考慮してください。

## 7. SEO

- メタデータ（`title`、`description`、`keywords`、`openGraph`、`twitter`、`icons`、`robots` 等）は Next.js の Metadata API で管理し、`layout.tsx` に手動の `<head>` タグを書かないでください。
- 適切な見出し階層（`<h1>` → `<h2>`）とセマンティックマークアップを維持してください。
- `public/robots.txt` と構造化データ（JSON-LD）を適切に整備・維持してください。

## 8. その他の推奨規約（コード品質・保守性・検証）

- グローバル組み込みオブジェクト名（`Map`、`Set`、`Error` 等）をシャドウイングするコンポーネント名や変数名を使わないでください（例: `Map` ではなく `IbarakiMap`）。
- ドメイン共通のメタデータ（ピン種別のラベルや色など）は単一の情報源（Single Source of Truth）に集約し、複数箇所に重複定義しないでください。
- 変更を最小限かつ目的に沿った範囲に保ち、関係ない既存コードやファイルを不必要に変更しないでください。
- 作業完了前に必ず以下の検証を実行し、すべてエラー・警告 0 で通過することを確認してください。
  1. `mise exec -- pnpm run lint`（Biome チェック）
  2. `mise exec -- pnpm exec next typegen && mise exec -- pnpm exec tsc --noEmit`（型チェック）
  3. `mise exec -- pnpm run build`（本番ビルド）
