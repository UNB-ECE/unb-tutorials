#!/usr/bin/env node
// Builds (or checks) the collection index the editor reads from
// /unb-tutorials/index.json.
//
// A collection is a top-level folder with a catalog.md. Its title comes from
// the catalog H1; its kind is "course" for a course-code slug and "guide"
// otherwise. The index is deterministic: no timestamps and a content hash over
// the catalog, pxt.json and lesson Markdown. `--check` is used by CI so a
// content PR cannot publish a stale index.

import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const CONTENT_PREFIX = "/unb-tutorials";
const COURSE_SLUG = /^[a-z]{2,4}\d{4}$/i;
const PACKAGE_REF = /^([A-Za-z0-9_.-]+)\s*=\s*github:([^#\s]+)#(\S+)/gm;
const INDEX_PATH = "index.json";

function read(path) {
    return readFileSync(path, "utf8");
}

function catalogTitle(text, fallback) {
    const match = /^#\s+(.+)$/m.exec(text);
    return match ? match[1].trim() : fallback;
}

function collectionDirs(root) {
    return readdirSync(root, { withFileTypes: true })
        .filter(entry => entry.isDirectory()
            && !entry.name.startsWith(".")
            && existsSync(join(root, entry.name, "catalog.md")))
        .map(entry => entry.name)
        .sort();
}

function contentFiles(collectionDir) {
    const files = ["catalog.md", "pxt.json"];
    const lessonsDir = join(collectionDir, "lessons");
    if (existsSync(lessonsDir) && statSync(lessonsDir).isDirectory()) {
        readdirSync(lessonsDir)
            .filter(name => name.endsWith(".md") || name.endsWith(".ts") || name.endsWith(".blocks"))
            .sort()
            .forEach(name => files.push(`lessons/${name}`));
    }
    return files.filter(name => existsSync(join(collectionDir, name)));
}

function contentHash(collectionDir) {
    const hash = createHash("sha256");
    contentFiles(collectionDir).forEach(name => {
        hash.update(name);
        hash.update("\0");
        hash.update(read(join(collectionDir, name)));
        hash.update("\0");
    });
    return hash.digest("hex");
}

function packageRefs(text) {
    const refs = [];
    let match;
    PACKAGE_REF.lastIndex = 0;
    while ((match = PACKAGE_REF.exec(text))) {
        refs.push({
            package: match[1],
            repo: match[2].replace(/^\/+|\/+$/g, ""),
            ref: match[3]
        });
    }
    return refs;
}

function collectionExtensions(collectionDir) {
    const refs = [];
    const manifest = join(collectionDir, "pxt.json");
    if (existsSync(manifest)) {
        const config = JSON.parse(read(manifest));
        Object.keys(config.dependencies || {}).forEach(name => {
            const value = config.dependencies[name];
            const match = /^github:([^#\s]+)#(\S+)$/.exec(value || "");
            if (match) refs.push({ package: name, repo: match[1], ref: match[2] });
        });
    }
    const lessonsDir = join(collectionDir, "lessons");
    if (existsSync(lessonsDir)) {
        readdirSync(lessonsDir)
            .filter(name => name.endsWith(".md"))
            .sort()
            .forEach(name => refs.push(...packageRefs(read(join(lessonsDir, name)))));
    }
    const unique = new Map();
    refs.forEach(ref => unique.set(`${ref.repo}#${ref.package}#${ref.ref}`, ref));
    return [...unique.values()].sort((a, b) =>
        (a.repo + a.package + a.ref).localeCompare(b.repo + b.package + b.ref));
}

function buildIndex(root) {
    const collections = collectionDirs(root).map(id => {
        const dir = join(root, id);
        const catalog = read(join(dir, "catalog.md"));
        const kind = COURSE_SLUG.test(id) ? "course" : "guide";
        return {
            id,
            title: catalogTitle(catalog, id),
            catalog: `${CONTENT_PREFIX}/${id}/catalog`,
            kind,
            courseCategory: kind === "course" ? id.toUpperCase() : undefined,
            contentHash: contentHash(dir),
            extensions: collectionExtensions(dir)
        };
    });
    const body = { version: 1, collections };
    body.contentHash = createHash("sha256").update(JSON.stringify(collections)).digest("hex");
    return body;
}

function serialize(index) {
    return JSON.stringify(index, null, 2) + "\n";
}

const invokedDirectly = process.argv[1]
    && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));

if (invokedDirectly) {
    const args = new Set(process.argv.slice(2));
    const root = resolve(process.argv.slice(2)
        .find(arg => arg !== "--check" && arg !== "--write" && !arg.startsWith("-")) || ".");
    const desired = serialize(buildIndex(root));
    const target = join(root, INDEX_PATH);
    if (args.has("--check")) {
        const current = existsSync(target) ? read(target) : "";
        if (current !== desired) {
            console.error(`index.json is stale; run: node scripts/build-index.mjs --write ${relative(process.cwd(), root) || "."}`);
            process.exit(1);
        }
        console.log("index.json is current");
    } else {
        writeFileSync(target, desired);
        console.log(`wrote ${relative(process.cwd(), target)}`);
    }
}
