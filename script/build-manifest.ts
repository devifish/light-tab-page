import fs from "fs/promises"
import { resolve } from "path"
import type { Plugin } from "vite"
import type { Browser } from "@wxt-dev/browser"

const FILE_NAME = "manifest.json"
const BUILD_PATH = "dist"

type Manifest = Browser.runtime.Manifest
type ManifestV2 = Browser.runtime.ManifestV2
type ManifestV3 = Browser.runtime.ManifestV3

export function defineManifestV2(manifest: ManifestV2): Manifest {
  return manifest
}

export function defineManifestV3(manifest: ManifestV3): Manifest {
  return manifest
}

export async function buildManifest(manifest: Manifest) {
  const file = resolve(import.meta.dirname, "..", BUILD_PATH, FILE_NAME)

  await fs.writeFile(file, JSON.stringify(manifest, undefined, 2))
  console.info("build-manifest:", "write manifest.json")
}

export function viteBuildManifest(manifest: Manifest): Plugin {
  return {
    name: "vite-build-manifest",
    apply: "build",
    enforce: "pre",
    writeBundle() {
      return buildManifest(manifest)
    }
  }
}
