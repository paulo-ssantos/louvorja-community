# Song files

Format and terms: `docs/glossary.md#song-files`. Handling rules: `docs/agents/patterns.md#checking-song-files`. No import into a real distro has been tested.

## Reading the ZIP

- Entry names without the UTF-8 flag are decoded as CP437 by `yauzl`: `canção` becomes `canτo`. Decode the raw name as Windows-1252 to match names inside `slides.lja`.
- `yauzl` turns backslashes into slashes before checking paths.
- Node's `TextDecoder('windows-1252')` is enough. No encoding package is needed.
- Two files can match inside and differ as ZIP files, so compare contents, not the archive's hash.

## Covers (`.bmp`)

- Some 32-bit BMPs have a zero fourth byte. Converted, they become an invisible WebP or a white JPEG, with a successful response. Detect it at upload.
- Sample covers are 137×137, too small for chat previews.

## Sizes seen in samples

- Largest file: 17.4 MB. In one song, a 12.5 MB background image is most of the file, and both the sung and playback versions contain it. Storing identical songs once does not save that space.

## Distros

- Piano's API returns a collection's songs sorted by name, so an author's order needs explicit support in the integration.
