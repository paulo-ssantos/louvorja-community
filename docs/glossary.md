# Glossary

Terms used in the product, the code and the Louvor JA apps. Use the English term in code and documents, and the Portuguese term where users see it.

| Term | Portuguese | Meaning |
| --- | --- | --- |
| Collection | Coletânea | An ordered, named set of songs |
| Custom collection | Coletânea personalizada | A collection made by a church or a person, not an official album or hymnal |
| Song | Música | Lyrics slides with images and optional audio. Can be shared alone or in collections |
| Version | Versão | One `.slja` file of a song, such as the sung or the playback one |
| Sung track | Cantado | Audio with vocals |
| Backing track | Playback | Instrumental audio to sing along with |
| Cover | Capa | The image shown for a song or collection. Also the name of the title slide inside a song file |
| Distro | Distro | An app in the Louvor JA family, such as Piano, Violin or Flute |
| Classic | Clássico | The original Louvor JA desktop app, which set the file conventions |
| Operator | Operador, sonoplasta | The person running projection and sound during a service |
| Report | Denúncia | A user's notice that a collection has a problem |

## Song files

### `.slja`

A ZIP archive containing **one song**. No file format for a whole collection was found in the distro code we have read.

| Inside the archive | Contents |
| --- | --- |
| `slides.lja` | Required. The song's settings and slides |
| `audio\` | Optional. Audio files |
| `imagens\` | Optional. Slide backgrounds |

### `.lja`

A text file in INI format. A `[Geral]` section holds the song settings, and numbered `[Slide:1]`, `[Slide:2]` sections hold each slide's text, colors, image and timing.

### Traps when reading these files

These come from sample files and from reading distro code. No cross-app import test has been run.

- **Paths use backslashes**, as in `audio\song.mp3`. Handle them safely on Linux.
- **Text encoding varies.** The classic format uses Windows-1252, but some apps write UTF-8. Reading with the wrong one breaks accents.
- **Accented file names inside the ZIP may use an old encoding** and look corrupted when extracted.
- **Backing tracks are stored in two ways.** Some apps make two files, one sung and one playback. Violin can also write both tracks into a single file, which other apps may not understand.
- **Names are not proof.** One sample labelled "PLAYBACK" contains no audio.
- **The cover may be a separate file.** In one sample, the `.bmp` covers sit next to the `.slja` files, not inside them.
