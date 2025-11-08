import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";

/**
 * Configuration options for the markdown export integration
 */
export interface MarkdownExportOptions {
  /**
   * Custom site URL to use in frontmatter (defaults to env.SITE_URL or site config)
   */
  siteUrl?: string;

  /**
   * Custom fields to add to frontmatter
   */
  additionalFrontmatter?: Record<string, unknown>;

  /**
   * Whether to include source URLs in frontmatter
   * @default true
   */
  includeSourceUrls?: boolean;

  /**
   * Content directory path relative to project root
   * @default 'src/content/blog'
   */
  contentDir?: string;

  /**
   * Output directory path for markdown files relative to build output
   * @default 'posts'
   */
  outputDir?: string;

  /**
   * Whether to normalize all outputs to .md extension (including .mdx files)
   * @default true
   */
  normalizeExtension?: boolean;
}

/**
 * Astro integration that generates .md files for each blog post
 * @param options - Configuration options for the integration
 * @returns An Astro integration object
 */
const markdownExport = (
  options: MarkdownExportOptions = {}
): AstroIntegration => {
  return {
    name: "markdown-export",
    hooks: {
      "astro:build:done": async ({ dir }) => {
        const outputDir = fileURLToPath(dir);

        // Apply default options
        const {
          contentDir: contentDirOption = "src/content/blog",
          outputDir: outputDirOption = "posts",
          siteUrl: siteUrlOption,
          includeSourceUrls = true,
          additionalFrontmatter = {},
          normalizeExtension = true,
        } = options;

        // Get content from source files
        const contentDir = path.join(process.cwd(), contentDirOption);
        const contentFiles = fs.readdirSync(contentDir);

        console.log(
          `\n[markdown-export] Generating markdown files for ${contentFiles.length} items...`
        );

        // Get the site URL from options, environment, or Astro config
        const siteUrl =
          siteUrlOption || process.env.SITE_URL || "https://example.com";

        // Process each content file
        for (const contentFile of contentFiles) {
          try {
            // Skip non-markdown/mdx files
            const sourceExt = path.extname(contentFile);
            if (sourceExt !== ".md" && sourceExt !== ".mdx") continue;

            // Determine output extension
            const outputExt = normalizeExtension ? ".md" : sourceExt;

            // Get the slug from the filename
            const fileSlug = path
              .basename(contentFile, sourceExt)
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, "");

            console.log(
              `[markdown-export] Processing: ${contentFile} with slug: ${fileSlug}`
            );

            // Read the raw markdown content
            const rawContent = fs.readFileSync(
              path.join(contentDir, contentFile),
              "utf-8"
            );

            // Extract frontmatter and content
            const frontmatterMatch = rawContent.match(
              /^---\n([\s\S]*?)\n---\n/
            );
            if (!frontmatterMatch) {
              console.log(
                `[markdown-export] ⚠️ Could not extract frontmatter for ${fileSlug}`
              );
              continue;
            }

            const frontmatter = frontmatterMatch[1];

            // Prepare enhanced frontmatter
            let enhancedFrontmatter = frontmatter;

            // Add source_url to frontmatter if enabled
            if (includeSourceUrls) {
              enhancedFrontmatter += `\nsource_url:\n  html: ${siteUrl}/posts/${fileSlug}\n  md: ${siteUrl}/posts/${fileSlug}${outputExt}`;
            }

            // Add any additional frontmatter fields
            if (Object.keys(additionalFrontmatter).length > 0) {
              Object.entries(additionalFrontmatter).forEach(([key, value]) => {
                if (typeof value === "string") {
                  enhancedFrontmatter += `\n${key}: ${value}`;
                } else if (Array.isArray(value)) {
                  enhancedFrontmatter += `\n${key}:\n  - ${value.join(
                    "\n  - "
                  )}`;
                } else if (typeof value === "object" && value !== null) {
                  enhancedFrontmatter += `\n${key}:\n`;
                  Object.entries(value as Record<string, unknown>).forEach(
                    ([subKey, subValue]) => {
                      enhancedFrontmatter += `  ${subKey}: ${subValue}\n`;
                    }
                  );
                } else {
                  enhancedFrontmatter += `\n${key}: ${value}`;
                }
              });
            }

            // Reconstruct the markdown file
            const enhancedMarkdown = `---\n${enhancedFrontmatter}\n---\n\n${rawContent.replace(
              frontmatterMatch[0],
              ""
            )}`;

            // Write the markdown file to the output directory
            const outputPath = path.join(
              outputDir,
              outputDirOption,
              `${fileSlug}${outputExt}`
            );
            fs.mkdirSync(path.dirname(outputPath), { recursive: true });
            fs.writeFileSync(outputPath, enhancedMarkdown);

            console.log(`[markdown-export] ✓ Generated ${outputPath}`);
          } catch (error) {
            console.error(
              `[markdown-export] ❌ Error processing ${contentFile}:`,
              error
            );
          }
        }

        console.log(`[markdown-export] ✓ Completed generating markdown files`);
      },
    },
  };
};

export default markdownExport;
