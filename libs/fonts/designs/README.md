# Fonts of the home page designs

All of them are open source under the SIL Open Font License 1.1 (https://openfontlicense.org), downloaded from Google Fonts
with the letters for English and Russian. Korean falls back to the system font.

| Design | Headlines                          | Text                |
| ------ | ---------------------------------- | ------------------- |
| 1      | Tenor Sans                         | Alegreya Sans       |
| 2      | Wix Madefor Display                | Wix Madefor Display |
| 3      | Unbounded                          | Onest               |
| 4      | Noto Serif Display                 | Literata            |
| 5      | Sofia Sans Extra Condensed         | Sofia Sans          |

Once one design is chosen, delete the files of the others.

Every font needs its own constant name (`editorialText`, not `text`): Next.js uses that name as the font family, so two
files with the same name would overwrite each other when you go from one page to another.
