import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// 1つのHTMLにまとめる(ファイルを開くだけで遊べるようにするため)
export default defineConfig({ plugins: [viteSingleFile()] });
