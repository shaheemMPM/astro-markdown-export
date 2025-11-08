# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2025-11-08

### Added
- MDX file support - integration now processes both `.md` and `.mdx` files
- New `normalizeExtension` option (default: `true`) to control output file extensions
  - When `true`: all files are exported with `.md` extension
  - When `false`: original extensions are preserved (`.md` → `.md`, `.mdx` → `.mdx`)

### Changed
- Updated file processing to handle both `.md` and `.mdx` extensions
- Source URLs now reflect the actual output extension based on `normalizeExtension` setting
- Console messages updated to be more generic ("markdown files" instead of ".md files")

### Documentation
- Added comprehensive MDX support section to README
- Updated configuration options table with `normalizeExtension` option
- Added examples of extension normalization behavior
- Updated package description and keywords

## [0.1.0] - 2025-11-08

### Added
- Initial release
- Basic markdown export functionality for Astro content collections
- Frontmatter extraction and enhancement
- Source URL generation
- Customizable site URL, content directory, and output directory
- Support for additional frontmatter fields
- Optional source URL inclusion
