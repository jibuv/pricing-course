# Cram sheet generator

Builds `Motor_Pricing_Cram_Sheet.docx` (10 pages) from the course's figures, so its numbers always
match the course. Needs Python 3 with Pillow and Node with the `docx` package.

```
cd tools/cram
python3 charts.py ../../design/bible-figures.json .
node build.js ../../design/bible-figures.json ../../Motor_Pricing_Cram_Sheet.docx
```
